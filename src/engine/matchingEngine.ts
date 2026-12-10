import {
  CampaignBrief,
  CollaborationRuleFilters,
  CreatorMatchResult,
  CreatorProfile,
  Round2MatchResult,
} from '../types';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were',
  'will', 'your', 'our', 'who', 'can', 'into', 'about', 'all', 'more', 'not',
  'have', 'has', 'had', 'but', 'they', 'their', 'you', 'out', 'use', 'using',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function buildCreatorDocument(creator: CreatorProfile): string {
  const pastText = creator.pastCollaborations
    .map((p) => `${p.brandName} ${p.campaignTitle}`)
    .join(' ');
  // Weight niche & tags slightly higher in TF by repeating cleanly
  return [
    creator.niche,
    creator.niche,
    ...creator.contentTags,
    ...creator.contentTags,
    creator.bio,
    pastText,
  ].join(' ');
}

function buildCampaignDocument(campaign: CampaignBrief): string {
  return [
    campaign.name,
    campaign.description,
    ...campaign.keywords,
    ...campaign.keywords,
  ].join(' ');
}

/**
 * Genuine client-side TF-IDF + Cosine Similarity over the creator corpus + campaign brief.
 * Returns normalized 0..100 score + top matched vocabulary terms for explainability.
 */
function computeTfIdfSimilarities(
  campaign: CampaignBrief,
  creators: CreatorProfile[]
): Map<string, { score: number; matchedKeywords: string[] }> {
  const campaignTokens = tokenize(buildCampaignDocument(campaign));
  const creatorTokenDocs = creators.map((c) => ({
    id: c.id,
    tokens: tokenize(buildCreatorDocument(c)),
  }));

  const allDocs = [campaignTokens, ...creatorTokenDocs.map((d) => d.tokens)];
  const docCount = allDocs.length;

  // Document frequency
  const df = new Map<string, number>();
  for (const tokens of allDocs) {
    const unique = new Set(tokens);
    for (const term of unique) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }

  // Smooth IDF: log((1 + N) / (1 + df)) + 1
  const idf = new Map<string, number>();
  for (const [term, freq] of df.entries()) {
    idf.set(term, Math.log((1 + docCount) / (1 + freq)) + 1);
  }

  function toTfIdfVector(tokens: string[]): Map<string, number> {
    const tf = new Map<string, number>();
    for (const t of tokens) {
      tf.set(t, (tf.get(t) ?? 0) + 1);
    }
    const vec = new Map<string, number>();
    const len = Math.max(1, tokens.length);
    for (const [term, count] of tf.entries()) {
      const weight = (count / len) * (idf.get(term) ?? 1);
      vec.set(term, weight);
    }
    return vec;
  }

  function norm(vec: Map<string, number>): number {
    let sum = 0;
    for (const v of vec.values()) sum += v * v;
    return Math.sqrt(sum);
  }

  const campVec = toTfIdfVector(campaignTokens);
  const campNorm = norm(campVec);
  const results = new Map<string, { score: number; matchedKeywords: string[] }>();

  for (const doc of creatorTokenDocs) {
    if (doc.tokens.length === 0 || campNorm === 0) {
      results.set(doc.id, { score: 8, matchedKeywords: [] });
      continue;
    }

    const cVec = toTfIdfVector(doc.tokens);
    const cNorm = norm(cVec);
    let dot = 0;
    const termContributions: Array<{ term: string; contrib: number }> = [];

    for (const [term, wCamp] of campVec.entries()) {
      const wCreator = cVec.get(term);
      if (wCreator) {
        const contrib = wCamp * wCreator;
        dot += contrib;
        termContributions.push({ term, contrib });
      }
    }

    const cosine = cNorm > 0 ? dot / (campNorm * cNorm) : 0;
    // Also factor direct multi-word phrase matches from campaign keywords for sharp UX differentiation
    const creatorLower = `${doc.tokens.join(' ')}`;
    let phraseHits = 0;
    const matchedPhrases: string[] = [];
    for (const kw of campaign.keywords) {
      const kwClean = kw.toLowerCase().trim();
      if (kwClean && creatorLower.includes(kwClean)) {
        phraseHits += 1;
        matchedPhrases.push(kwClean);
      }
    }
    const phraseBoost = campaign.keywords.length > 0 ? (phraseHits / campaign.keywords.length) * 0.35 : 0;

    // Scale cosine (typically 0.05..0.65 in short text) into an intuitive 15..98 range
    const rawScaled = Math.min(0.98, cosine * 1.45 + phraseBoost);
    const score = Math.round(Math.max(10, Math.min(99, rawScaled * 100)));

    termContributions.sort((a, b) => b.contrib - a.contrib);
    const topTerms = Array.from(
      new Set([
        ...matchedPhrases,
        ...termContributions.slice(0, 4).map((t) => t.term),
      ])
    ).slice(0, 5);

    results.set(doc.id, { score, matchedKeywords: topTerms });
  }

  return results;
}

function computeAudienceFit(campaign: CampaignBrief, creator: CreatorProfile): { score: number; notes: string } {
  const { ageDistribution, primaryLocation, secondaryLocation, genderSplit } = creator.demographics;

  // 1. Age alignment (0..45 pts)
  let ageShare = 0;
  if (campaign.targetAgeGroup === '18-34') {
    ageShare = ageDistribution['18-24'] + ageDistribution['25-34'];
  } else {
    ageShare = ageDistribution[campaign.targetAgeGroup] ?? 25;
  }
  const agePts = Math.min(45, (ageShare / 68) * 45);

  // 2. Location alignment (0..35 pts)
  let locPts = 10;
  let locDesc = `Primary audience in ${primaryLocation}`;
  if (campaign.targetLocation === 'Global / Multi-Region') {
    locPts = 32;
    locDesc = `Multi-region reach (${primaryLocation} & ${secondaryLocation})`;
  } else if (primaryLocation === campaign.targetLocation) {
    locPts = 35;
    locDesc = `Strong ${primaryLocation} primary audience`;
  } else if (secondaryLocation === campaign.targetLocation) {
    locPts = 22;
    locDesc = `Secondary audience in ${secondaryLocation}`;
  }

  // 3. Gender alignment (0..20 pts)
  let genderPts = 16;
  if (campaign.targetGender === 'Mostly Female (65%+)') {
    genderPts = Math.min(20, (genderSplit.female / 70) * 20);
  } else if (campaign.targetGender === 'Mostly Male (65%+)') {
    genderPts = Math.min(20, (genderSplit.male / 70) * 20);
  } else if (campaign.targetGender === 'Balanced Gen Z') {
    const balance = 100 - Math.abs(genderSplit.female - genderSplit.male);
    genderPts = Math.min(20, (balance / 90) * 20);
  } else {
    genderPts = 19;
  }

  const score = Math.round(Math.max(12, Math.min(99, agePts + locPts + genderPts)));
  const notes = `${ageShare}% in ${campaign.targetAgeGroup} cohort · ${locDesc}`;
  return { score, notes };
}

function computeBudgetEfficiency(campaign: CampaignBrief, creator: CreatorProfile): { score: number; notes: string } {
  const budget = campaign.maxBudget;
  const cost = creator.estimatedCost;

  if (budget <= 0) {
    if (creator.preferredFormats.includes('Barter')) {
      return {
        score: 52,
        notes: 'Campaign budget is $0; creator accepts Barter product seeding.',
      };
    }
    return {
      score: 0,
      notes: `Campaign budget is $0; creator requires ~$${cost.toLocaleString()} paid rate.`,
    };
  }

  const ratio = cost / budget;
  let score: number;
  let notes: string;

  if (ratio <= 0.55) {
    // Very cost-efficient without being suspiciously cheap
    score = Math.round(88 + (0.55 - ratio) * 20);
    notes = `$${cost.toLocaleString()} est. cost leaves ${Math.round((1 - ratio) * 100)}% budget headroom.`;
  } else if (ratio <= 1.0) {
    score = Math.round(68 + (1.0 - ratio) * 44);
    notes = `$${cost.toLocaleString()} fits within $${budget.toLocaleString()} campaign cap.`;
  } else if (ratio <= 1.25) {
    score = Math.round(45 - (ratio - 1.0) * 100);
    notes = `$${cost.toLocaleString()} is ${Math.round((ratio - 1) * 100)}% above cap (negotiable).`;
  } else {
    score = Math.max(8, Math.round(22 - (ratio - 1.25) * 25));
    notes = `$${cost.toLocaleString()} exceeds $${budget.toLocaleString()} budget cap.`;
  }

  return { score: Math.max(0, Math.min(99, score)), notes };
}

/**
 * Round 1 AI Matching Engine:
 * Composite Score = 45% Vibe & Text Similarity + 30% Audience Fit + 25% Budget Efficiency
 */
export function runRound1AIMatching(
  campaign: CampaignBrief,
  creators: CreatorProfile[]
): CreatorMatchResult[] {
  const vibeMap = computeTfIdfSimilarities(campaign, creators);

  const scored: CreatorMatchResult[] = creators.map((creator) => {
    const vibe = vibeMap.get(creator.id) ?? { score: 15, matchedKeywords: [] };
    const audience = computeAudienceFit(campaign, creator);
    const budget = computeBudgetEfficiency(campaign, creator);

    const composite = Math.round(
      0.45 * vibe.score + 0.30 * audience.score + 0.25 * budget.score
    );

    const missingNotice = creator.hasMissingFields
      ? ' Note: Incomplete profile bio/tags lowered text similarity confidence.'
      : '';

    const kwList =
      vibe.matchedKeywords.length > 0
        ? `Matched signals on "${vibe.matchedKeywords.slice(0, 3).join('", "')}"`
        : `Semantic alignment with ${creator.niche}`;

    const summary = `${kwList}; ${audience.notes.toLowerCase()}; ${budget.notes.toLowerCase()}${missingNotice}`;

    return {
      creator,
      compositeScore: Math.max(1, Math.min(99, composite)),
      vibeScore: vibe.score,
      audienceScore: audience.score,
      budgetScore: budget.score,
      rank: 0,
      explanation: {
        matchedKeywords: vibe.matchedKeywords,
        summary,
        vibeNotes:
          vibe.matchedKeywords.length > 0
            ? `TF-IDF overlap on: ${vibe.matchedKeywords.join(', ')}`
            : `Niche semantic proximity (${creator.niche})`,
        audienceNotes: audience.notes,
        budgetNotes: budget.notes,
      },
    };
  });

  scored.sort((a, b) => {
    if (b.compositeScore !== a.compositeScore) return b.compositeScore - a.compositeScore;
    return b.creator.engagementRate - a.creator.engagementRate;
  });

  return scored.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

/**
 * Round 2: Gen Z Collaboration Filter
 * Takes Top 50 AI Matches and applies strict deal format, creative freedom, delivery & budget constraints.
 */
export function runRound2CollaborationFilter(
  top50Matches: CreatorMatchResult[],
  rules: CollaborationRuleFilters
): {
  evaluated: Round2MatchResult[];
  finalRoster: Round2MatchResult[];
} {
  const evaluated: Round2MatchResult[] = top50Matches.map((match) => {
    const { creator } = match;
    const formatCompatible =
      rules.format === 'Any' || creator.preferredFormats.includes(rules.format);

    const freedomCompatible =
      rules.creativeFreedom === 'Any' || creator.creativeFreedom === rules.creativeFreedom;

    const deliveryCompatible = creator.deliveryDays <= rules.maxDeliveryDays;

    const budgetCompatible =
      rules.maxBudget <= 0
        ? creator.preferredFormats.includes('Barter')
        : creator.estimatedCost <= rules.maxBudget;

    const anomalyOk =
      (!rules.excludeUnusualEngagement || creator.verificationStatus !== 'Unusual Engagement') &&
      (!rules.excludePendingVerification || creator.verificationStatus !== 'Pending Verification');

    const passedAllRules =
      formatCompatible &&
      freedomCompatible &&
      deliveryCompatible &&
      budgetCompatible &&
      anomalyOk;

    return {
      ...match,
      formatCompatible,
      freedomCompatible,
      deliveryCompatible,
      budgetCompatible,
      passedAllRules,
    };
  });

  // Final roster targets 5-10 creators (up to top 10 passing strict rules)
  const finalRoster = evaluated.filter((m) => m.passedAllRules).slice(0, 10);
  return { evaluated, finalRoster };
}
