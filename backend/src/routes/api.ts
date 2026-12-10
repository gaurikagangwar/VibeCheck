import { Router, Request, Response, NextFunction } from 'express';
import { getPool, requirePool } from '../db/pool.js';
import {
  ensureSchemaAndSeed,
  mapActivityRow,
  mapCampaignRow,
  mapCreatorRow,
} from '../db/init.js';
import {
  evaluateCreatorAnomalies,
  runRound1AIMatching,
  runRound2CollaborationFilter,
} from '../engine/matchingEngine.js';
import { AuthSession, CollaborationRuleFilters, ReviewerRating } from '../types.js';

export const apiRouter = Router();

async function logActivity(title: string, detail: string, type: string): Promise<void> {
  const pool = requirePool();
  const id = `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await pool.query(
    'INSERT INTO activity_events (id, title, detail, type) VALUES ($1, $2, $3, $4)',
    [id, title, detail, type]
  );
}

function asyncHandler(fn: (req: Request, res: Response) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };
}

apiRouter.get(
  '/health',
  asyncHandler(async (_req, res) => {
    const pool = getPool();
    if (!pool) {
      res.status(503).json({
        ok: false,
        database: 'not_configured',
        message: 'Set DATABASE_URL to connect PostgreSQL.',
      });
      return;
    }

    await pool.query('SELECT 1');
    const countRes = await pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM creators');
    res.json({
      ok: true,
      database: 'postgresql',
      creatorsCount: Number(countRes.rows[0]?.count ?? 0),
    });
  })
);

apiRouter.get(
  '/bootstrap',
  asyncHandler(async (req, res) => {
    const pool = requirePool();
    await ensureSchemaAndSeed(pool);

    const [creatorsRes, campaignsRes, activityRes] = await Promise.all([
      pool.query('SELECT * FROM creators ORDER BY id ASC'),
      pool.query('SELECT * FROM campaigns ORDER BY created_at DESC'),
      pool.query('SELECT * FROM activity_events ORDER BY created_at DESC LIMIT 12'),
    ]);

    const creators = creatorsRes.rows.map(mapCreatorRow);
    const campaigns = campaignsRes.rows.map(mapCampaignRow);
    const activeCampaignId =
      (typeof req.query.campaignId === 'string' && req.query.campaignId) ||
      campaigns[0]?.id;

    const [shortlistRes, baselineRes, ratingsRes] = activeCampaignId
      ? await Promise.all([
          pool.query<{ creator_id: string }>(
            'SELECT creator_id FROM shortlists WHERE campaign_id = $1',
            [activeCampaignId]
          ),
          pool.query<{ creator_id: string }>(
            'SELECT creator_id FROM reviewer_baselines WHERE campaign_id = $1',
            [activeCampaignId]
          ),
          pool.query<{ creator_id: string; rating: ReviewerRating }>(
            'SELECT creator_id, rating FROM reviewer_ratings WHERE campaign_id = $1',
            [activeCampaignId]
          ),
        ])
      : [{ rows: [] }, { rows: [] }, { rows: [] }];

    const reviewerRatings: Record<string, ReviewerRating> = {};
    for (const row of ratingsRes.rows) {
      reviewerRatings[row.creator_id] = row.rating;
    }

    res.json({
      creators,
      campaigns,
      activeCampaignId,
      shortlistedIds: shortlistRes.rows.map((r) => r.creator_id),
      manualBaselineIds: baselineRes.rows.map((r) => r.creator_id),
      reviewerRatings,
      activity: activityRes.rows.map(mapActivityRow),
    });
  })
);

apiRouter.post(
  '/auth/session',
  asyncHandler(async (req, res) => {
    const pool = requirePool();
    const session = req.body as AuthSession;
    const details =
      session.brandDetails ?? session.creatorDetails ?? session.reviewerDetails ?? {};

    await pool.query(
      `INSERT INTO auth_users (role, display_name, email, verification_status, verification_notes, details)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [
        session.role,
        session.displayName,
        session.email,
        session.verificationStatus,
        session.verificationNotes,
        JSON.stringify(details),
      ]
    );

    res.status(201).json({ ok: true, session });
  })
);

apiRouter.get(
  '/creators',
  asyncHandler(async (_req, res) => {
    const pool = requirePool();
    const { rows } = await pool.query('SELECT * FROM creators ORDER BY id ASC');
    res.json({ creators: rows.map(mapCreatorRow) });
  })
);

apiRouter.patch(
  '/creators/:id',
  asyncHandler(async (req, res) => {
    const pool = requirePool();
    const { id } = req.params;
    const existingRes = await pool.query('SELECT * FROM creators WHERE id = $1', [id]);
    if (existingRes.rowCount === 0) {
      res.status(404).json({ error: 'Creator not found' });
      return;
    }

    const current = mapCreatorRow(existingRes.rows[0]);
    const patch = req.body as Partial<typeof current>;
    const nextBio = patch.bio ?? current.bio;
    const nextNiche = patch.niche ?? current.niche;
    const nextTags = patch.contentTags ?? current.contentTags;
    const nextCost = patch.estimatedCost ?? current.estimatedCost;
    const nextFormats = patch.preferredFormats ?? current.preferredFormats;
    const nextFreedom = patch.creativeFreedom ?? current.creativeFreedom;
    const nextDelivery = patch.deliveryDays ?? current.deliveryDays;
    const nextEr = patch.engagementRate ?? current.engagementRate;
    const nextGrowth = patch.monthlyGrowthRate ?? current.monthlyGrowthRate;

    const anomaly = evaluateCreatorAnomalies(nextEr, nextGrowth, current.verificationStatus);
    const hasMissing = !nextBio.trim() || nextTags.length === 0;

    const updatedRes = await pool.query(
      `UPDATE creators
       SET bio = $1, niche = $2, content_tags = $3::jsonb, estimated_cost = $4,
           preferred_formats = $5::jsonb, creative_freedom = $6, delivery_days = $7,
           verification_status = $8, anomaly_flags = $9::jsonb, has_missing_fields = $10,
           updated_at = NOW()
       WHERE id = $11
       RETURNING *`,
      [
        nextBio, nextNiche, JSON.stringify(nextTags), nextCost,
        JSON.stringify(nextFormats), nextFreedom, nextDelivery,
        anomaly.status, JSON.stringify(anomaly.flags), hasMissing, id,
      ]
    );

    await logActivity('Creator Profile Updated', `Updated preferences for ${current.name} (${id}).`, 'match');
    res.json({ creator: mapCreatorRow(updatedRes.rows[0]) });
  })
);

apiRouter.post(
  '/campaigns',
  asyncHandler(async (req, res) => {
    const pool = requirePool();
    const id = `camp-${Date.now()}`;
    const b = req.body;

    const insertRes = await pool.query(
      `INSERT INTO campaigns (
        id, name, description, keywords, target_age_group, target_gender, target_location,
        max_budget, preferred_format, creative_freedom, delivery_timeline, status
      ) VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8, $9, $10, $11, 'Active')
      RETURNING *`,
      [
        id, b.name, b.description, JSON.stringify(b.keywords ?? []),
        b.targetAgeGroup, b.targetGender, b.targetLocation,
        Number(b.maxBudget) || 0, b.preferredFormat, b.creativeFreedom, Number(b.deliveryTimeline) || 14,
      ]
    );

    const campaign = mapCampaignRow(insertRes.rows[0]);
    const creatorsRes = await pool.query('SELECT * FROM creators ORDER BY id ASC');
    const creators = creatorsRes.rows.map(mapCreatorRow);
    const ranked = runRound1AIMatching(campaign, creators);

    await logActivity(
      `AI Matching Run: ${campaign.name}`,
      `Scored ${creators.length} PostgreSQL profiles → Ranked Top 50.`,
      'campaign'
    );

    res.status(201).json({
      campaign,
      top50: ranked.slice(0, 50),
      totalProcessed: creators.length,
    });
  })
);

apiRouter.delete(
  '/campaigns/:id',
  asyncHandler(async (req, res) => {
    const pool = requirePool();
    const countRes = await pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM campaigns');
    if (Number(countRes.rows[0]?.count ?? 0) <= 1) {
      res.status(400).json({ error: 'Cannot delete the last remaining campaign.' });
      return;
    }
    await pool.query('DELETE FROM campaigns WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  })
);

apiRouter.post(
  '/campaigns/:id/match',
  asyncHandler(async (req, res) => {
    const pool = requirePool();
    const campRes = await pool.query('SELECT * FROM campaigns WHERE id = $1', [req.params.id]);
    if (campRes.rowCount === 0) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }
    const campaign = mapCampaignRow(campRes.rows[0]);
    const creatorsRes = await pool.query('SELECT * FROM creators ORDER BY id ASC');
    const ranked = runRound1AIMatching(campaign, creatorsRes.rows.map(mapCreatorRow));
    res.json({ ranked, top50: ranked.slice(0, 50) });
  })
);

apiRouter.post(
  '/campaigns/:id/round2',
  asyncHandler(async (req, res) => {
    const pool = requirePool();
    const campRes = await pool.query('SELECT * FROM campaigns WHERE id = $1', [req.params.id]);
    if (campRes.rowCount === 0) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }

    const campaign = mapCampaignRow(campRes.rows[0]);
    const creatorsRes = await pool.query('SELECT * FROM creators ORDER BY id ASC');
    const top50 = runRound1AIMatching(campaign, creatorsRes.rows.map(mapCreatorRow)).slice(0, 50);
    const { rules, save } = req.body as { rules: CollaborationRuleFilters; save?: boolean };
    const result = runRound2CollaborationFilter(top50, rules);

    if (save) {
      const ids = result.finalRoster.map((r) => r.creator.id);
      await pool.query(
        'UPDATE campaigns SET saved_final_roster_ids = $1::jsonb WHERE id = $2',
        [JSON.stringify(ids), campaign.id]
      );
      await logActivity(
        `Saved Final Roster (${ids.length} Creators)`,
        `Locked roster for ${campaign.name}.`,
        'filter'
      );
    }

    res.json(result);
  })
);

apiRouter.post(
  '/shortlist/toggle',
  asyncHandler(async (req, res) => {
    const pool = requirePool();
    const { campaignId, creatorId } = req.body as { campaignId: string; creatorId: string };
    const existing = await pool.query(
      'SELECT 1 FROM shortlists WHERE campaign_id = $1 AND creator_id = $2',
      [campaignId, creatorId]
    );

    let shortlisted = false;
    if ((existing.rowCount ?? 0) > 0) {
      await pool.query('DELETE FROM shortlists WHERE campaign_id = $1 AND creator_id = $2', [
        campaignId,
        creatorId,
      ]);
    } else {
      await pool.query('INSERT INTO shortlists (campaign_id, creator_id) VALUES ($1, $2)', [
        campaignId,
        creatorId,
      ]);
      shortlisted = true;
    }

    res.json({ ok: true, shortlisted });
  })
);

apiRouter.post(
  '/reviewer/baseline/toggle',
  asyncHandler(async (req, res) => {
    const pool = requirePool();
    const { campaignId, creatorId } = req.body as { campaignId: string; creatorId: string };
    const existing = await pool.query(
      'SELECT 1 FROM reviewer_baselines WHERE campaign_id = $1 AND creator_id = $2',
      [campaignId, creatorId]
    );

    let selected = false;
    if ((existing.rowCount ?? 0) > 0) {
      await pool.query(
        'DELETE FROM reviewer_baselines WHERE campaign_id = $1 AND creator_id = $2',
        [campaignId, creatorId]
      );
    } else {
      await pool.query(
        'INSERT INTO reviewer_baselines (campaign_id, creator_id) VALUES ($1, $2)',
        [campaignId, creatorId]
      );
      selected = true;
    }

    res.json({ ok: true, selected });
  })
);

apiRouter.post(
  '/reviewer/rate',
  asyncHandler(async (req, res) => {
    const pool = requirePool();
    const { campaignId, creatorId, rating } = req.body as {
      campaignId: string;
      creatorId: string;
      rating: ReviewerRating;
    };

    await pool.query(
      `INSERT INTO reviewer_ratings (campaign_id, creator_id, rating, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (campaign_id, creator_id)
       DO UPDATE SET rating = EXCLUDED.rating, updated_at = NOW()`,
      [campaignId, creatorId, rating]
    );

    await logActivity(
      'Reviewer Evaluation Logged',
      `Rated ${creatorId} as ${rating.toUpperCase()} match.`,
      'review'
    );
    res.json({ ok: true });
  })
);

apiRouter.post(
  '/demo/reset',
  asyncHandler(async (_req, res) => {
    const pool = requirePool();
    await ensureSchemaAndSeed(pool, true);
    res.json({ ok: true });
  })
);
