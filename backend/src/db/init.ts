import pg from 'pg';
import { SEED_ACTIVITY, SEED_CAMPAIGNS, generateSeedCreators } from '../data/seedData.js';
import { runRound1AIMatching } from '../engine/matchingEngine.js';
import { ActivityEvent, CampaignBrief, CreatorProfile } from '../types.js';

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS auth_users (
  id SERIAL PRIMARY KEY,
  role TEXT NOT NULL,
  display_name TEXT NOT NULL,
  email TEXT NOT NULL,
  verification_status TEXT NOT NULL,
  verification_notes TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS creators (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL,
  platform TEXT NOT NULL,
  avatar_seed TEXT NOT NULL,
  avatar_bg TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  niche TEXT NOT NULL,
  content_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  followers INTEGER NOT NULL,
  engagement_rate DOUBLE PRECISION NOT NULL,
  monthly_growth_rate DOUBLE PRECISION NOT NULL,
  growth_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  demographics JSONB NOT NULL,
  estimated_cost INTEGER NOT NULL,
  preferred_formats JSONB NOT NULL DEFAULT '[]'::jsonb,
  creative_freedom TEXT NOT NULL,
  delivery_days INTEGER NOT NULL,
  verification_status TEXT NOT NULL,
  anomaly_flags JSONB NOT NULL DEFAULT '[]'::jsonb,
  past_collaborations JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_bot_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  has_missing_fields BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  keywords JSONB NOT NULL DEFAULT '[]'::jsonb,
  target_age_group TEXT NOT NULL,
  target_gender TEXT NOT NULL,
  target_location TEXT NOT NULL,
  max_budget INTEGER NOT NULL,
  preferred_format TEXT NOT NULL,
  creative_freedom TEXT NOT NULL,
  delivery_timeline INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Active',
  saved_final_roster_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shortlists (
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  creator_id TEXT NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (campaign_id, creator_id)
);

CREATE TABLE IF NOT EXISTS reviewer_baselines (
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  creator_id TEXT NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (campaign_id, creator_id)
);

CREATE TABLE IF NOT EXISTS reviewer_ratings (
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  creator_id TEXT NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  rating TEXT NOT NULL CHECK (rating IN ('good', 'poor')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (campaign_id, creator_id)
);

CREATE TABLE IF NOT EXISTS activity_events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  detail TEXT NOT NULL,
  type TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

export async function ensureSchemaAndSeed(pool: pg.Pool, forceReset = false): Promise<void> {
  await pool.query(SCHEMA_SQL);

  if (forceReset) {
    await pool.query(
      'TRUNCATE TABLE shortlists, reviewer_baselines, reviewer_ratings, activity_events, campaigns, creators RESTART IDENTITY CASCADE'
    );
  }

  const { rows } = await pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM creators');
  if (Number(rows[0]?.count ?? 0) > 0) return;

  const creators = generateSeedCreators();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    for (const c of creators) {
      await client.query(
        `INSERT INTO creators (
          id, name, handle, platform, avatar_seed, avatar_bg, bio, niche, content_tags,
          followers, engagement_rate, monthly_growth_rate, growth_history, demographics,
          estimated_cost, preferred_formats, creative_freedom, delivery_days,
          verification_status, anomaly_flags, past_collaborations, is_bot_flagged, has_missing_fields
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb,
          $10, $11, $12, $13::jsonb, $14::jsonb,
          $15, $16::jsonb, $17, $18,
          $19, $20::jsonb, $21::jsonb, $22, $23
        )`,
        [
          c.id, c.name, c.handle, c.platform, c.avatarSeed, c.avatarBg, c.bio, c.niche,
          JSON.stringify(c.contentTags), c.followers, c.engagementRate, c.monthlyGrowthRate,
          JSON.stringify(c.growthHistory), JSON.stringify(c.demographics), c.estimatedCost,
          JSON.stringify(c.preferredFormats), c.creativeFreedom, c.deliveryDays,
          c.verificationStatus, JSON.stringify(c.anomalyFlags), JSON.stringify(c.pastCollaborations),
          Boolean(c.isBotFlagged), Boolean(c.hasMissingFields),
        ]
      );
    }

    for (const camp of SEED_CAMPAIGNS) {
      await client.query(
        `INSERT INTO campaigns (
          id, name, description, keywords, target_age_group, target_gender, target_location,
          max_budget, preferred_format, creative_freedom, delivery_timeline, status, created_at
        ) VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [
          camp.id, camp.name, camp.description, JSON.stringify(camp.keywords),
          camp.targetAgeGroup, camp.targetGender, camp.targetLocation, camp.maxBudget,
          camp.preferredFormat, camp.creativeFreedom, camp.deliveryTimeline, camp.status, camp.createdAt,
        ]
      );
    }

    const defaultCamp = SEED_CAMPAIGNS[0];
    const ranked = runRound1AIMatching(defaultCamp, creators);
    const top50 = ranked.slice(0, 50);

    for (const cid of [top50[0].creator.id, top50[1].creator.id, top50[3].creator.id]) {
      await client.query(
        'INSERT INTO shortlists (campaign_id, creator_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [defaultCamp.id, cid]
      );
    }

    const baselineIds = [
      top50[0].creator.id, top50[1].creator.id, top50[3].creator.id,
      top50[4].creator.id, top50[6].creator.id, top50[9].creator.id,
      ranked[58].creator.id, ranked[64].creator.id,
    ];
    for (const cid of baselineIds) {
      await client.query(
        'INSERT INTO reviewer_baselines (campaign_id, creator_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [defaultCamp.id, cid]
      );
    }

    const defaultRatings: Array<[string, 'good' | 'poor']> = [
      [top50[0].creator.id, 'good'],
      [top50[1].creator.id, 'good'],
      [top50[2].creator.id, 'good'],
      [top50[3].creator.id, 'good'],
      [top50[4].creator.id, 'good'],
      [top50[5].creator.id, 'poor'],
    ];
    for (const [cid, rating] of defaultRatings) {
      await client.query(
        'INSERT INTO reviewer_ratings (campaign_id, creator_id, rating) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
        [defaultCamp.id, cid, rating]
      );
    }

    for (const act of SEED_ACTIVITY) {
      await client.query(
        'INSERT INTO activity_events (id, title, detail, type) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
        [act.id, act.title, act.detail, act.type]
      );
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export function mapCreatorRow(r: Record<string, unknown>): CreatorProfile {
  return {
    id: r.id as string,
    name: r.name as string,
    handle: r.handle as string,
    platform: r.platform as CreatorProfile['platform'],
    avatarSeed: r.avatar_seed as string,
    avatarBg: r.avatar_bg as string,
    bio: r.bio as string,
    niche: r.niche as string,
    contentTags: r.content_tags as CreatorProfile['contentTags'],
    followers: Number(r.followers),
    engagementRate: Number(r.engagement_rate),
    monthlyGrowthRate: Number(r.monthly_growth_rate),
    growthHistory: r.growth_history as CreatorProfile['growthHistory'],
    demographics: r.demographics as CreatorProfile['demographics'],
    estimatedCost: Number(r.estimated_cost),
    preferredFormats: r.preferred_formats as CreatorProfile['preferredFormats'],
    creativeFreedom: r.creative_freedom as CreatorProfile['creativeFreedom'],
    deliveryDays: Number(r.delivery_days) as CreatorProfile['deliveryDays'],
    verificationStatus: r.verification_status as CreatorProfile['verificationStatus'],
    anomalyFlags: r.anomaly_flags as string[],
    pastCollaborations: r.past_collaborations as CreatorProfile['pastCollaborations'],
    isBotFlagged: Boolean(r.is_bot_flagged),
    hasMissingFields: Boolean(r.has_missing_fields),
  };
}

export function mapCampaignRow(r: Record<string, unknown>): CampaignBrief {
  return {
    id: r.id as string,
    name: r.name as string,
    description: r.description as string,
    keywords: r.keywords as string[],
    targetAgeGroup: r.target_age_group as CampaignBrief['targetAgeGroup'],
    targetGender: r.target_gender as CampaignBrief['targetGender'],
    targetLocation: r.target_location as string,
    maxBudget: Number(r.max_budget),
    preferredFormat: r.preferred_format as CampaignBrief['preferredFormat'],
    creativeFreedom: r.creative_freedom as CampaignBrief['creativeFreedom'],
    deliveryTimeline: Number(r.delivery_timeline) as CampaignBrief['deliveryTimeline'],
    status: r.status as CampaignBrief['status'],
    savedFinalRosterIds: (r.saved_final_roster_ids as string[]) ?? [],
    createdAt: new Date(r.created_at as string).toISOString(),
  };
}

export function mapActivityRow(r: Record<string, unknown>): ActivityEvent {
  return {
    id: r.id as string,
    title: r.title as string,
    detail: r.detail as string,
    type: r.type as ActivityEvent['type'],
    timestamp: new Date(r.created_at as string).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}
