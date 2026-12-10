import {
  ActivityEvent,
  AuthSession,
  CampaignBrief,
  CollaborationRuleFilters,
  CreatorMatchResult,
  CreatorProfile,
  ReviewerRating,
  Round2MatchResult,
} from '../types';

export interface BootstrapPayload {
  creators: CreatorProfile[];
  campaigns: CampaignBrief[];
  activeCampaignId: string;
  shortlistedIds: string[];
  manualBaselineIds: string[];
  reviewerRatings: Record<string, ReviewerRating>;
  activity: ActivityEvent[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || body.message || `API ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  bootstrap: (campaignId?: string) =>
    request<BootstrapPayload>(
      campaignId ? `/bootstrap?campaignId=${encodeURIComponent(campaignId)}` : '/bootstrap'
    ),

  saveSession: (session: AuthSession) =>
    request<{ ok: boolean }>('/auth/session', {
      method: 'POST',
      body: JSON.stringify(session),
    }),

  updateCreator: (id: string, patch: Partial<CreatorProfile>) =>
    request<{ creator: CreatorProfile }>(`/creators/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  createCampaign: (brief: Omit<CampaignBrief, 'id' | 'createdAt' | 'status'>) =>
    request<{ campaign: CampaignBrief; top50: CreatorMatchResult[]; totalProcessed: number }>(
      '/campaigns',
      {
        method: 'POST',
        body: JSON.stringify(brief),
      }
    ),

  deleteCampaign: (id: string) =>
    request<{ ok: boolean }>(`/campaigns/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  runRound2: (campaignId: string, rules: CollaborationRuleFilters, save = false) =>
    request<{ evaluated: Round2MatchResult[]; finalRoster: Round2MatchResult[] }>(
      `/campaigns/${encodeURIComponent(campaignId)}/round2`,
      {
        method: 'POST',
        body: JSON.stringify({ rules, save }),
      }
    ),

  toggleShortlist: (campaignId: string, creatorId: string) =>
    request<{ ok: boolean; shortlisted: boolean }>('/shortlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ campaignId, creatorId }),
    }),

  toggleBaseline: (campaignId: string, creatorId: string) =>
    request<{ ok: boolean; selected: boolean }>('/reviewer/baseline/toggle', {
      method: 'POST',
      body: JSON.stringify({ campaignId, creatorId }),
    }),

  rateCreator: (campaignId: string, creatorId: string, rating: ReviewerRating) =>
    request<{ ok: boolean }>('/reviewer/rate', {
      method: 'POST',
      body: JSON.stringify({ campaignId, creatorId, rating }),
    }),

  resetDemo: () =>
    request<{ ok: boolean }>('/demo/reset', {
      method: 'POST',
    }),
};
