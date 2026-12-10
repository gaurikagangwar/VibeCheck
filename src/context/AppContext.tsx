import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEMO_CAMPAIGNS, INITIAL_ACTIVITY } from '../data/demoSeeds';
import { evaluateCreatorAnomalies, generateSyntheticCreators } from '../data/syntheticCreators';
import { runRound1AIMatching, runRound2CollaborationFilter } from '../engine/matchingEngine';
import { api } from '../services/api';
import {
  ActivityEvent,
  AuthSession,
  CampaignBrief,
  CollaborationRuleFilters,
  CreatorMatchResult,
  CreatorProfile,
  PageRoute,
  ReviewerRating,
  Round2MatchResult,
  UserRole,
} from '../types';

const STORAGE_KEY = 'vibecheck_prototype_v1';

interface PersistedState {
  session: AuthSession;
  creators: CreatorProfile[];
  campaigns: CampaignBrief[];
  activeCampaignId: string;
  shortlistedIds: string[];
  round2Rules: CollaborationRuleFilters;
  round2Applied: boolean;
  manualBaselineIds: string[];
  reviewerRatings: Record<string, ReviewerRating>;
  activity: ActivityEvent[];
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning';
}

interface AppContextValue {
  route: PageRoute;
  navigate: (next: PageRoute, opts?: { creatorId?: string }) => void;
  selectedCreatorId: string;
  setSelectedCreatorId: (id: string) => void;
  session: AuthSession;
  loginAsRole: (session: AuthSession) => void;
  quickSwitchRole: (role: UserRole) => void;
  logout: () => void;
  creators: CreatorProfile[];
  updateCreatorProfile: (creatorId: string, patch: Partial<CreatorProfile>) => void;
  campaigns: CampaignBrief[];
  activeCampaign: CampaignBrief;
  setActiveCampaignId: (id: string) => void;
  createAndRunCampaign: (brief: Omit<CampaignBrief, 'id' | 'createdAt' | 'status'>) => void;
  deleteCampaign: (id: string) => void;
  allRankedMatches: CreatorMatchResult[];
  top50Matches: CreatorMatchResult[];
  shortlistedIds: string[];
  toggleShortlist: (creatorId: string) => void;
  round2Rules: CollaborationRuleFilters;
  setRound2Rules: React.Dispatch<React.SetStateAction<CollaborationRuleFilters>>;
  round2Applied: boolean;
  applyRound2Rules: (rules?: CollaborationRuleFilters) => void;
  round2Evaluation: {
    evaluated: Round2MatchResult[];
    finalRoster: Round2MatchResult[];
  };
  saveFinalRosterToCampaign: () => void;
  manualBaselineIds: string[];
  toggleManualBaseline: (creatorId: string) => void;
  reviewerRatings: Record<string, ReviewerRating>;
  setCreatorRating: (creatorId: string, rating: ReviewerRating) => void;
  activity: ActivityEvent[];
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetDemoState: () => void;
  isMatchingTransition: boolean;
  backendConnected: boolean;
}

const DEFAULT_SESSION: AuthSession = {
  isAuthenticated: false,
  role: 'brand',
  displayName: 'AetherWear Co.',
  email: 'maya@aetherwear.io',
  verificationStatus: 'Verified',
  verificationNotes: 'Simulated corporate domain match (aetherwear.io)',
  brandDetails: {
    companyName: 'AetherWear Co.',
    businessEmail: 'maya@aetherwear.io',
    website: 'https://aetherwear.io',
  },
};

function buildInitialState(): PersistedState {
  const creators = generateSyntheticCreators();
  const campaigns = DEMO_CAMPAIGNS;
  const activeCampaign = campaigns[0];
  const initialRanked = runRound1AIMatching(activeCampaign, creators);
  const top50 = initialRanked.slice(0, 50);

  return {
    session: DEFAULT_SESSION,
    creators,
    campaigns,
    activeCampaignId: activeCampaign.id,
    shortlistedIds: [top50[0].creator.id, top50[1].creator.id, top50[3].creator.id],
    round2Rules: {
      format: activeCampaign.preferredFormat,
      creativeFreedom: activeCampaign.creativeFreedom,
      maxDeliveryDays: activeCampaign.deliveryTimeline,
      maxBudget: activeCampaign.maxBudget,
      excludeUnusualEngagement: true,
      excludePendingVerification: false,
    },
    round2Applied: true,
    manualBaselineIds: [
      top50[0].creator.id,
      top50[1].creator.id,
      top50[3].creator.id,
      top50[4].creator.id,
      top50[6].creator.id,
      top50[9].creator.id,
      initialRanked[58].creator.id,
      initialRanked[64].creator.id,
    ],
    reviewerRatings: {
      [top50[0].creator.id]: 'good',
      [top50[1].creator.id]: 'good',
      [top50[2].creator.id]: 'good',
      [top50[3].creator.id]: 'good',
      [top50[4].creator.id]: 'good',
      [top50[5].creator.id]: 'poor',
    },
    activity: INITIAL_ACTIVITY,
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as PersistedState;
    if (!parsed.creators || parsed.creators.length < 100 || !parsed.campaigns?.length) {
      return buildInitialState();
    }
    return parsed;
  } catch {
    return buildInitialState();
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [route, setRoute] = useState<PageRoute>('landing');
  const [selectedCreatorId, setSelectedCreatorId] = useState<string>(
    () => state.creators[0]?.id ?? 'creator-001'
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isMatchingTransition, setIsMatchingTransition] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);

  // Hydrate from Node.js + PostgreSQL backend on mount when available
  useEffect(() => {
    let active = true;
    api
      .bootstrap()
      .then((data) => {
        if (!active) return;
        const activeCamp =
          data.campaigns.find((c) => c.id === data.activeCampaignId) ?? data.campaigns[0];
        setBackendConnected(true);
        setState((prev) => ({
          ...prev,
          creators: data.creators,
          campaigns: data.campaigns,
          activeCampaignId: activeCamp.id,
          shortlistedIds: data.shortlistedIds,
          manualBaselineIds: data.manualBaselineIds,
          reviewerRatings: data.reviewerRatings,
          activity: data.activity,
          round2Rules: {
            format: activeCamp.preferredFormat,
            creativeFreedom: activeCamp.creativeFreedom,
            maxDeliveryDays: activeCamp.deliveryTimeline,
            maxBudget: activeCamp.maxBudget,
            excludeUnusualEngagement: true,
            excludePendingVerification: false,
          },
        }));
      })
      .catch(() => {
        if (active) setBackendConnected(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const pushToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addActivity = (title: string, detail: string, type: ActivityEvent['type']) => {
    const evt: ActivityEvent = {
      id: `act-${Date.now()}`,
      timestamp: 'Just now',
      title,
      detail,
      type,
    };
    setState((prev) => ({ ...prev, activity: [evt, ...prev.activity].slice(0, 12) }));
  };

  const navigate = (next: PageRoute, opts?: { creatorId?: string }) => {
    if (opts?.creatorId) setSelectedCreatorId(opts.creatorId);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeCampaign = useMemo(() => {
    return state.campaigns.find((c) => c.id === state.activeCampaignId) ?? state.campaigns[0];
  }, [state.campaigns, state.activeCampaignId]);

  const allRankedMatches = useMemo(() => {
    return runRound1AIMatching(activeCampaign, state.creators);
  }, [activeCampaign, state.creators]);

  const top50Matches = useMemo(() => allRankedMatches.slice(0, 50), [allRankedMatches]);

  const round2Evaluation = useMemo(() => {
    return runRound2CollaborationFilter(top50Matches, state.round2Rules);
  }, [top50Matches, state.round2Rules]);

  const loginAsRole = (nextSession: AuthSession) => {
    setState((prev) => ({ ...prev, session: nextSession }));
    if (backendConnected) {
      api.saveSession(nextSession).catch(() => undefined);
    }

    if (nextSession.role === 'brand') {
      navigate('brand-overview');
    } else if (nextSession.role === 'creator') {
      const targetId = nextSession.creatorDetails?.creatorId ?? state.creators[0]?.id ?? 'creator-001';
      setSelectedCreatorId(targetId);
      navigate('creator-profile', { creatorId: targetId });
    } else {
      navigate('reviewer');
    }

    pushToast({
      title: `Signed in as ${nextSession.role.toUpperCase()}`,
      description: `${nextSession.displayName} · ${nextSession.verificationStatus}`,
      tone: 'success',
    });
  };

  const quickSwitchRole = (role: UserRole) => {
    if (role === 'brand') {
      loginAsRole({
        isAuthenticated: true,
        role: 'brand',
        displayName: 'AetherWear Co.',
        email: 'maya@aetherwear.io',
        verificationStatus: 'Verified',
        verificationNotes: 'Simulated corporate domain check passed (aetherwear.io)',
        brandDetails: {
          companyName: 'AetherWear Co.',
          businessEmail: 'maya@aetherwear.io',
          website: 'https://aetherwear.io',
        },
      });
    } else if (role === 'creator') {
      const firstCreator = state.creators[0];
      loginAsRole({
        isAuthenticated: true,
        role: 'creator',
        displayName: firstCreator.name,
        email: `${firstCreator.handle.replace('@', '')}@creators.demo`,
        verificationStatus:
          firstCreator.verificationStatus === 'Verified' ? 'Verified' : 'Pending Verification',
        verificationNotes: 'Simulated handle & engagement threshold check passed',
        creatorDetails: {
          creatorId: firstCreator.id,
          handle: firstCreator.handle,
          platform: firstCreator.platform,
          followers: firstCreator.followers,
          engagementRate: firstCreator.engagementRate,
          niche: firstCreator.niche,
          primaryAge: '18-24',
          primaryLocation: firstCreator.demographics.primaryLocation,
        },
      });
    } else {
      loginAsRole({
        isAuthenticated: true,
        role: 'reviewer',
        displayName: 'Dr. Arjun Mehta',
        email: 'arjun.mehta@eval.vibecheck.demo',
        verificationStatus: 'Verified',
        verificationNotes: 'Evaluation Committee Reviewer Access',
        reviewerDetails: {
          evaluatorTitle: 'Lead Capstone Evaluator',
          organization: 'University Innovation Panel',
        },
      });
    }
  };

  const logout = () => {
    setState((prev) => ({ ...prev, session: { ...prev.session, isAuthenticated: false } }));
    navigate('landing');
  };

  const updateCreatorProfile = (creatorId: string, patch: Partial<CreatorProfile>) => {
    setState((prev) => ({
      ...prev,
      creators: prev.creators.map((c) => {
        if (c.id !== creatorId) return c;
        const updated = { ...c, ...patch };
        const anomaly = evaluateCreatorAnomalies(
          updated.engagementRate,
          updated.monthlyGrowthRate,
          updated.verificationStatus
        );
        return {
          ...updated,
          hasMissingFields: !updated.bio.trim() || updated.contentTags.length === 0,
          verificationStatus: anomaly.status,
          anomalyFlags: anomaly.flags,
        };
      }),
    }));

    if (backendConnected) {
      api.updateCreator(creatorId, patch).catch(() => undefined);
    }

    addActivity('Creator Profile Updated', `Updated preferences for ${creatorId}.`, 'match');
    pushToast({
      title: 'Profile Saved',
      description: backendConnected
        ? 'Persisted to PostgreSQL and recalculated AI matches.'
        : 'Saved locally and recalculated AI matches.',
      tone: 'success',
    });
  };

  const setActiveCampaignId = (id: string) => {
    const target = state.campaigns.find((c) => c.id === id);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      activeCampaignId: id,
      round2Rules: {
        format: target.preferredFormat,
        creativeFreedom: target.creativeFreedom,
        maxDeliveryDays: target.deliveryTimeline,
        maxBudget: target.maxBudget,
        excludeUnusualEngagement: true,
        excludePendingVerification: false,
      },
    }));

    if (backendConnected) {
      api
        .bootstrap(id)
        .then((data) => {
          setState((prev) => ({
            ...prev,
            shortlistedIds: data.shortlistedIds,
            manualBaselineIds: data.manualBaselineIds,
            reviewerRatings: data.reviewerRatings,
          }));
        })
        .catch(() => undefined);
    }
  };

  const createAndRunCampaign = (brief: Omit<CampaignBrief, 'id' | 'createdAt' | 'status'>) => {
    setIsMatchingTransition(true);

    const finalize = (savedCampaign: CampaignBrief) => {
      setState((prev) => ({
        ...prev,
        campaigns: [savedCampaign, ...prev.campaigns],
        activeCampaignId: savedCampaign.id,
        shortlistedIds: [],
        round2Rules: {
          format: savedCampaign.preferredFormat,
          creativeFreedom: savedCampaign.creativeFreedom,
          maxDeliveryDays: savedCampaign.deliveryTimeline,
          maxBudget: savedCampaign.maxBudget,
          excludeUnusualEngagement: true,
          excludePendingVerification: false,
        },
        round2Applied: false,
      }));

      addActivity(
        `AI Matching Run: ${savedCampaign.name}`,
        `Processed ${state.creators.length} profiles → Ranked Top 50.`,
        'campaign'
      );

      navigate('brand-discover');
      setTimeout(() => {
        setIsMatchingTransition(false);
        pushToast({
          title: 'Round 1 AI Matching Complete',
          description: `Analyzed ${state.creators.length} creators and shortlisted Top 50 matches.`,
          tone: 'success',
        });
      }, 950);
    };

    if (backendConnected) {
      api
        .createCampaign(brief)
        .then((res) => finalize(res.campaign))
        .catch(() =>
          finalize({
            ...brief,
            id: `camp-${Date.now()}`,
            createdAt: new Date().toISOString(),
            status: 'Active',
          })
        );
    } else {
      finalize({
        ...brief,
        id: `camp-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'Active',
      });
    }
  };

  const deleteCampaign = (id: string) => {
    if (state.campaigns.length <= 1) {
      pushToast({
        title: 'Cannot Delete Last Campaign',
        description: 'At least one campaign is needed for the demo workspace.',
        tone: 'warning',
      });
      return;
    }

    setState((prev) => {
      const remaining = prev.campaigns.filter((c) => c.id !== id);
      const nextActive = prev.activeCampaignId === id ? remaining[0].id : prev.activeCampaignId;
      return { ...prev, campaigns: remaining, activeCampaignId: nextActive };
    });

    if (backendConnected) {
      api.deleteCampaign(id).catch(() => undefined);
    }
    pushToast({ title: 'Campaign Removed', tone: 'info' });
  };

  const toggleShortlist = (creatorId: string) => {
    const exists = state.shortlistedIds.includes(creatorId);
    const creator = state.creators.find((c) => c.id === creatorId);
    setState((prev) => ({
      ...prev,
      shortlistedIds: exists
        ? prev.shortlistedIds.filter((id) => id !== creatorId)
        : [...prev.shortlistedIds, creatorId],
    }));

    if (backendConnected) {
      api.toggleShortlist(activeCampaign.id, creatorId).catch(() => undefined);
    }

    if (creator) {
      addActivity(
        exists ? `Removed ${creator.name} from Shortlist` : `Shortlisted ${creator.name}`,
        `${creator.handle} · ${creator.niche}`,
        'shortlist'
      );
      pushToast({
        title: exists ? 'Removed from Shortlist' : 'Added to Shortlist',
        description: `${creator.name} (${creator.handle})`,
        tone: exists ? 'info' : 'success',
      });
    }
  };

  const applyRound2Rules = (rules?: CollaborationRuleFilters) => {
    const activeRules = rules ?? state.round2Rules;
    setState((prev) => ({ ...prev, round2Rules: activeRules, round2Applied: true }));
    const res = runRound2CollaborationFilter(top50Matches, activeRules);

    if (backendConnected) {
      api.runRound2(activeCampaign.id, activeRules, false).catch(() => undefined);
    }

    addActivity(
      'Gen Z Collaboration Rules Applied',
      `Top 50 AI matches filtered down to Final Roster of ${res.finalRoster.length} creators.`,
      'filter'
    );
    pushToast({
      title: 'Round 2 Filter Applied',
      description: `Narrowed Top 50 down to ${res.finalRoster.length} compatible creators.`,
      tone: res.finalRoster.length > 0 ? 'success' : 'warning',
    });
  };

  const saveFinalRosterToCampaign = () => {
    const ids = round2Evaluation.finalRoster.map((r) => r.creator.id);
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === activeCampaign.id ? { ...c, savedFinalRosterIds: ids } : c
      ),
    }));

    if (backendConnected) {
      api.runRound2(activeCampaign.id, state.round2Rules, true).catch(() => undefined);
    }

    addActivity(
      `Saved Final Roster (${ids.length} Creators)`,
      `Locked roster for ${activeCampaign.name}.`,
      'filter'
    );
    pushToast({
      title: 'Final Roster Saved',
      description: `${ids.length} creators saved to "${activeCampaign.name}".`,
      tone: 'success',
    });
  };

  const toggleManualBaseline = (creatorId: string) => {
    setState((prev) => {
      const exists = prev.manualBaselineIds.includes(creatorId);
      return {
        ...prev,
        manualBaselineIds: exists
          ? prev.manualBaselineIds.filter((id) => id !== creatorId)
          : [...prev.manualBaselineIds, creatorId],
      };
    });

    if (backendConnected) {
      api.toggleBaseline(activeCampaign.id, creatorId).catch(() => undefined);
    }
  };

  const setCreatorRating = (creatorId: string, rating: ReviewerRating) => {
    setState((prev) => ({
      ...prev,
      reviewerRatings: { ...prev.reviewerRatings, [creatorId]: rating },
    }));

    if (backendConnected) {
      api.rateCreator(activeCampaign.id, creatorId, rating).catch(() => undefined);
    }
    addActivity('Reviewer Evaluation Logged', `Marked ${creatorId} as ${rating.toUpperCase()} match.`, 'review');
  };

  const resetDemoState = () => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = buildInitialState();
    setState(fresh);

    if (backendConnected) {
      api
        .resetDemo()
        .then(() => api.bootstrap())
        .then((data) => {
          setState((prev) => ({
            ...prev,
            creators: data.creators,
            campaigns: data.campaigns,
            activeCampaignId: data.activeCampaignId,
            shortlistedIds: data.shortlistedIds,
            manualBaselineIds: data.manualBaselineIds,
            reviewerRatings: data.reviewerRatings,
            activity: data.activity,
          }));
        })
        .catch(() => undefined);
    }

    pushToast({
      title: 'Demo Data Reset',
      description: 'Restored 152 synthetic creators, demo campaigns, and baseline evaluations.',
      tone: 'info',
    });
  };

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        selectedCreatorId,
        setSelectedCreatorId,
        session: state.session,
        loginAsRole,
        quickSwitchRole,
        logout,
        creators: state.creators,
        updateCreatorProfile,
        campaigns: state.campaigns,
        activeCampaign,
        setActiveCampaignId,
        createAndRunCampaign,
        deleteCampaign,
        allRankedMatches,
        top50Matches,
        shortlistedIds: state.shortlistedIds,
        toggleShortlist,
        round2Rules: state.round2Rules,
        setRound2Rules: (updater) =>
          setState((prev) => ({
            ...prev,
            round2Rules: typeof updater === 'function' ? updater(prev.round2Rules) : updater,
          })),
        round2Applied: state.round2Applied,
        applyRound2Rules,
        round2Evaluation,
        saveFinalRosterToCampaign,
        manualBaselineIds: state.manualBaselineIds,
        toggleManualBaseline,
        reviewerRatings: state.reviewerRatings,
        setCreatorRating,
        activity: state.activity,
        toasts,
        pushToast,
        dismissToast,
        resetDemoState,
        isMatchingTransition,
        backendConnected,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
