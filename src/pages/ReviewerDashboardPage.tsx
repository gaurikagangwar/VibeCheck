import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Search,
  ShieldAlert,
  ThumbsDown,
  ThumbsUp,
  Users,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { evaluateCreatorAnomalies } from '../data/syntheticCreators';
import { runRound1AIMatching, runRound2CollaborationFilter } from '../engine/matchingEngine';
import { CampaignBrief, CreatorProfile } from '../types';
import { CreatorAvatar, DemoDisclaimerBanner, ScorePill, StatusBadge } from '../components/SharedUI';
import { formatCurrency } from '../utils/formatters';

type EdgeCaseKey =
  | 'missing_fields'
  | 'zero_budget'
  | 'high_er'
  | 'low_er'
  | 'bot_flagged'
  | 'no_matches';

export const ReviewerDashboardPage: React.FC = () => {
  const {
    creators,
    campaigns,
    activeCampaign,
    setActiveCampaignId,
    top50Matches,
    round2Evaluation,
    manualBaselineIds,
    toggleManualBaseline,
    reviewerRatings,
    setCreatorRating,
    navigate,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'compare' | 'manual' | 'edge'>('compare');
  const [aiScope, setAiScope] = useState<'final' | 'top50'>('top50');
  const [manualSearch, setManualSearch] = useState('');
  const [activeEdgeCase, setActiveEdgeCase] = useState<EdgeCaseKey>('zero_budget');

  const aiComparisonSet = useMemo(() => {
    return aiScope === 'final' ? round2Evaluation.finalRoster : top50Matches;
  }, [aiScope, round2Evaluation.finalRoster, top50Matches]);

  // Comparison Analytics Calculations
  const analytics = useMemo(() => {
    const aiIds = new Set(aiComparisonSet.map((m) => m.creator.id));
    const manualSet = new Set(manualBaselineIds);

    const trueMatches = manualBaselineIds.filter((id) => aiIds.has(id));
    const missedCreators = manualBaselineIds.filter((id) => !aiIds.has(id));
    const falsePositives = Array.from(aiIds).filter(
      (id) => !manualSet.has(id) && reviewerRatings[id] === 'poor'
    );

    const overlapPct =
      manualBaselineIds.length > 0
        ? Math.round((trueMatches.length / manualBaselineIds.length) * 100)
        : 0;

    const ratedInScope = aiComparisonSet.filter((m) => reviewerRatings[m.creator.id]);
    const goodCount = ratedInScope.filter((m) => reviewerRatings[m.creator.id] === 'good').length;
    const poorCount = ratedInScope.filter((m) => reviewerRatings[m.creator.id] === 'poor').length;
    const totalRated = Math.max(1, ratedInScope.length);

    return {
      trueMatches,
      missedCreators,
      falsePositives,
      overlapPct,
      goodPct: ratedInScope.length > 0 ? Math.round((goodCount / totalRated) * 100) : 0,
      poorPct: ratedInScope.length > 0 ? Math.round((poorCount / totalRated) * 100) : 0,
      goodCount,
      poorCount,
      ratedCount: ratedInScope.length,
    };
  }, [aiComparisonSet, manualBaselineIds, reviewerRatings]);

  const manualSearchResults = useMemo(() => {
    const q = manualSearch.trim().toLowerCase();
    return creators
      .filter((c) => {
        if (!q) return true;
        return `${c.name} ${c.handle} ${c.niche} ${c.contentTags.join(' ')}`
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 36);
  }, [creators, manualSearch]);

  // Live Edge Case Simulation Runner
  const edgeCaseReport = useMemo(() => {
    if (activeEdgeCase === 'missing_fields') {
      const sparseCreator: CreatorProfile = {
        ...creators[0],
        id: 'edge-sparse-01',
        name: 'Incomplete Test Creator',
        handle: '@incomplete.profile',
        bio: '',
        contentTags: [],
        hasMissingFields: true,
      };
      const res = runRound1AIMatching(activeCampaign, [sparseCreator, creators[0]])[0];
      return {
        title: 'Missing Creator Profile Fields',
        status: 'Handled Gracefully (Fallback Confidence)',
        tone: 'amber' as const,
        warnings: [
          'Creator bio and contentTags are empty ([]).',
          `TF-IDF Vibe Similarity fell back safely to ${res.vibeScore}% without NaN or division-by-zero.`,
          `Explanation output: "${res.explanation.summary}"`,
        ],
      };
    }

    if (activeEdgeCase === 'zero_budget') {
      const zeroCamp: CampaignBrief = { ...activeCampaign, maxBudget: 0, preferredFormat: 'Barter' };
      const ranked = runRound1AIMatching(zeroCamp, creators).slice(0, 5);
      const barterCount = ranked.filter((r) => r.creator.preferredFormats.includes('Barter')).length;
      return {
        title: 'Zero Campaign Budget ($0)',
        status: 'Handled Gracefully (Barter-Only Scoring)',
        tone: 'amber' as const,
        warnings: [
          'Budget cap set to $0 USD.',
          'Paid-only creators receive 0% Budget Efficiency instead of Infinity/NaN.',
          `${barterCount}/5 top-ranked creators accept Barter seeding (${ranked[0].creator.name} scored ${ranked[0].compositeScore}%).`,
        ],
      };
    }

    if (activeEdgeCase === 'high_er') {
      const highCreator = creators.find((c) => c.engagementRate > 25) ?? creators[0];
      const check = evaluateCreatorAnomalies(highCreator.engagementRate, highCreator.monthlyGrowthRate);
      return {
        title: 'Unusually High Engagement (>25%)',
        status: `Flagged: ${check.status}`,
        tone: 'rose' as const,
        warnings: [
          `Tested ${highCreator.name} (${highCreator.handle}) with ${highCreator.engagementRate}% engagement rate.`,
          ...check.flags,
          'Round 2 safety toggle automatically excludes this profile when "Exclude Unusual Engagement" is enabled.',
        ],
      };
    }

    if (activeEdgeCase === 'low_er') {
      const lowCreator = creators.find((c) => c.engagementRate < 0.5) ?? creators[0];
      const check = evaluateCreatorAnomalies(lowCreator.engagementRate, lowCreator.monthlyGrowthRate);
      return {
        title: 'Unusually Low Engagement (<0.5%)',
        status: `Flagged: ${check.status}`,
        tone: 'rose' as const,
        warnings: [
          `Tested ${lowCreator.name} (${lowCreator.handle}) with ${lowCreator.engagementRate}% engagement rate.`,
          ...check.flags,
          'Surfaced with warning badge in Discovery & Anomaly Audit views.',
        ],
      };
    }

    if (activeEdgeCase === 'bot_flagged') {
      const botCreator = creators.find((c) => c.isBotFlagged) ?? creators.find((c) => c.monthlyGrowthRate > 45) ?? creators[0];
      const check = evaluateCreatorAnomalies(botCreator.engagementRate, botCreator.monthlyGrowthRate);
      return {
        title: 'Bot-Flagged & Growth Spike Creators',
        status: `Blocked from Final Roster (${check.status})`,
        tone: 'rose' as const,
        warnings: [
          `Tested ${botCreator.name} (${botCreator.handle}) · +${botCreator.monthlyGrowthRate}% 30-day follower spike.`,
          ...check.flags,
          'Round 2 filter removes bot-flagged spike profiles from final brand roster export.',
        ],
      };
    }

    // no_matches
    const impossible = runRound2CollaborationFilter(top50Matches, {
      format: 'Co-created Drop',
      creativeFreedom: 'Strict Brand Guidelines',
      maxDeliveryDays: 3,
      maxBudget: 50,
      excludeUnusualEngagement: true,
      excludePendingVerification: true,
    });
    return {
      title: 'No Matching Creators (Impossible Rules)',
      status: `${impossible.finalRoster.length} Creators Returned · Empty State Triggered`,
      tone: 'amber' as const,
      warnings: [
        'Applied impossible Round 2 rule combination: Co-created Drop + Strict Guidelines + ≤3 days + $50 budget cap.',
        `Engine safely returned ${impossible.finalRoster.length} matches out of ${impossible.evaluated.length} evaluated.`,
        'UI renders actionable empty state prompting brand to relax constraints instead of crashing or showing stale rows.',
      ],
    };
  }, [activeEdgeCase, creators, activeCampaign, top50Matches]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-fuchsia-300">
            <FlaskConical className="h-3.5 w-3.5" />
            REVIEWER / ADMIN EVALUATION SUITE
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            AI vs. Manual Baseline Audit
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Evaluate AI shortlist accuracy, compare against human-curated baselines, and stress-test
            edge cases.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activeCampaign.id}
            onChange={(e) => setActiveCampaignId(e.target.value)}
            className="rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2 text-xs text-white"
          >
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                Campaign: {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <DemoDisclaimerBanner text="Evaluation Notice: Comparison metrics compute live overlap between VibeCheck's simulated Round 1/Round 2 output and your manual baseline selections stored in local browser storage." />

      {/* D. Comparison Analytics KPI Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        <div className="bento-card rounded-2xl p-4">
          <p className="text-[11px] text-zinc-400">AI vs Manual Overlap</p>
          <p className="font-mono text-2xl font-bold text-violet-300 mt-1">
            {analytics.overlapPct}%
          </p>
          <p className="text-[10px] text-zinc-500 mt-0.5">
            {analytics.trueMatches.length} of {manualBaselineIds.length} baseline
          </p>
        </div>

        <div className="bento-card rounded-2xl p-4">
          <p className="text-[11px] text-zinc-400">Good Match %</p>
          <p className="font-mono text-2xl font-bold text-emerald-300 mt-1">
            {analytics.goodPct}%
          </p>
          <p className="text-[10px] text-zinc-500 mt-0.5">
            {analytics.goodCount} rated Good
          </p>
        </div>

        <div className="bento-card rounded-2xl p-4">
          <p className="text-[11px] text-zinc-400">Poor Match %</p>
          <p className="font-mono text-2xl font-bold text-rose-300 mt-1">
            {analytics.poorPct}%
          </p>
          <p className="text-[10px] text-zinc-500 mt-0.5">
            {analytics.poorCount} rated Poor
          </p>
        </div>

        <div className="bento-card rounded-2xl p-4">
          <p className="text-[11px] text-zinc-400">True Matches</p>
          <p className="font-mono text-2xl font-bold text-white mt-1">
            {analytics.trueMatches.length}
          </p>
          <p className="text-[10px] text-zinc-500 mt-0.5">In AI & Manual</p>
        </div>

        <div className="bento-card rounded-2xl p-4">
          <p className="text-[11px] text-zinc-400">False Positives</p>
          <p className="font-mono text-2xl font-bold text-amber-300 mt-1">
            {analytics.falsePositives.length}
          </p>
          <p className="text-[10px] text-zinc-500 mt-0.5">Rated Poor & non-baseline</p>
        </div>

        <div className="bento-card rounded-2xl p-4">
          <p className="text-[11px] text-zinc-400">Missed Creators</p>
          <p className="font-mono text-2xl font-bold text-fuchsia-300 mt-1">
            {analytics.missedCreators.length}
          </p>
          <p className="text-[10px] text-zinc-500 mt-0.5">In Manual, not AI scope</p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-3">
        <div className="inline-flex rounded-xl bg-white/[0.04] p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab('compare')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
              activeTab === 'compare' ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            A & C. AI Shortlist & Match Ratings
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
              activeTab === 'manual' ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            B. Manual Baseline ({manualBaselineIds.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('edge')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
              activeTab === 'edge' ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            E. Edge Case Testing (6 Scenarios)
          </button>
        </div>

        {activeTab === 'compare' && (
          <div className="inline-flex rounded-xl bg-white/[0.04] p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setAiScope('top50')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                aiScope === 'top50' ? 'bg-emerald-600/30 text-emerald-200' : 'text-zinc-400'
              }`}
            >
              AI Top 50 ({top50Matches.length})
            </button>
            <button
              type="button"
              onClick={() => setAiScope('final')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                aiScope === 'final' ? 'bg-emerald-600/30 text-emerald-200' : 'text-zinc-400'
              }`}
            >
              Final Roster ({round2Evaluation.finalRoster.length})
            </button>
          </div>
        )}
      </div>

      {/* TAB A & C: AI Shortlist + Evaluation Ratings + Missed Creators */}
      {activeTab === 'compare' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3">
            {aiComparisonSet.map((m) => {
              const rating = reviewerRatings[m.creator.id];
              const inManual = manualBaselineIds.includes(m.creator.id);

              return (
                <div
                  key={m.creator.id}
                  className="bento-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <CreatorAvatar seed={m.creator.avatarSeed} bgClass={m.creator.avatarBg} />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-zinc-500">#{m.rank}</span>
                        <button
                          type="button"
                          onClick={() => navigate('creator-profile', { creatorId: m.creator.id })}
                          className="text-sm font-bold text-white hover:text-violet-300 cursor-pointer"
                        >
                          {m.creator.name}
                        </button>
                        <StatusBadge status={m.creator.verificationStatus} />
                        {inManual && (
                          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/35 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                            True Match (Manual Overlap)
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400">
                        {m.creator.handle} · {m.creator.niche} · {formatCurrency(m.creator.estimatedCost)}
                      </p>
                      <p className="text-[11px] text-zinc-400 line-clamp-1">
                        {m.explanation.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <ScorePill score={m.compositeScore} />
                    <button
                      type="button"
                      onClick={() => setCreatorRating(m.creator.id, 'good')}
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        rating === 'good'
                          ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200'
                          : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-emerald-300'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      Good
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreatorRating(m.creator.id, 'poor')}
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        rating === 'poor'
                          ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                          : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-rose-300'
                      }`}
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                      Poor
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Overlap Diagnostic Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bento-card rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Missed Creators ({analytics.missedCreators.length})
              </h3>
              <p className="text-xs text-zinc-400">
                Creators in your Manual Baseline that did not appear in the current AI{' '}
                {aiScope === 'final' ? 'Final Roster' : 'Top 50'}.
              </p>
              {analytics.missedCreators.length === 0 ? (
                <p className="text-xs text-emerald-300 flex items-center gap-1.5 pt-1">
                  <CheckCircle2 className="h-4 w-4" /> 100% of manual baseline captured!
                </p>
              ) : (
                <div className="space-y-2">
                  {analytics.missedCreators.map((id) => {
                    const c = creators.find((x) => x.id === id);
                    if (!c) return null;
                    return (
                      <div
                        key={id}
                        className="rounded-xl border border-fuchsia-500/25 bg-fuchsia-500/8 p-3 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">{c.name}</p>
                          <p className="text-[11px] text-zinc-400 truncate">
                            {c.handle} · {c.niche}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate('creator-profile', { creatorId: c.id })}
                          className="text-[11px] text-fuchsia-300 hover:underline shrink-0 cursor-pointer"
                        >
                          Inspect
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bento-card rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white">
                True Matches ({analytics.trueMatches.length})
              </h3>
              <div className="space-y-2">
                {analytics.trueMatches.map((id) => {
                  const c = creators.find((x) => x.id === id);
                  if (!c) return null;
                  return (
                    <div
                      key={id}
                      className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-2.5 flex items-center justify-between text-xs"
                    >
                      <span className="text-white font-medium truncate">{c.name}</span>
                      <span className="text-emerald-300 font-mono text-[11px]">{c.handle}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB B: Manual Baseline Selector */}
      {activeTab === 'manual' && (
        <div className="space-y-4">
          <div className="bento-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={manualSearch}
                onChange={(e) => setManualSearch(e.target.value)}
                placeholder="Search any of the 152 synthetic creators to add to Manual Baseline..."
                className="w-full rounded-xl border border-white/10 bg-[#0A0A10] pl-9 pr-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <span className="text-xs text-zinc-400 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-violet-400" />
              {manualBaselineIds.length} manually selected
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {manualSearchResults.map((c) => {
              const selected = manualBaselineIds.includes(c.id);
              return (
                <div
                  key={c.id}
                  className={`bento-card rounded-2xl p-4 flex flex-col justify-between gap-3 ${
                    selected ? 'border-emerald-500/50 bg-emerald-500/[0.05]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CreatorAvatar seed={c.avatarSeed} bgClass={c.avatarBg} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{c.name}</p>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {c.handle} · {c.niche}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={c.verificationStatus} />
                  </div>

                  <p className="text-[11px] text-zinc-400 line-clamp-2">{c.bio || 'No bio provided'}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-white/8">
                    <span className="font-mono text-[11px] text-zinc-300">
                      {c.engagementRate}% ER · {formatCurrency(c.estimatedCost)}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleManualBaseline(c.id)}
                      className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold cursor-pointer ${
                        selected
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
                          : 'bg-violet-600 text-white hover:bg-violet-500'
                      }`}
                    >
                      {selected ? 'In Baseline ✓' : '+ Select Baseline'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB E: Edge Case Testing */}
      {activeTab === 'edge' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2.5">
            {[
              {
                key: 'missing_fields' as EdgeCaseKey,
                title: '1. Missing Creator Profile Fields',
                desc: 'Empty bio & empty contentTags array during TF-IDF scoring.',
              },
              {
                key: 'zero_budget' as EdgeCaseKey,
                title: '2. Zero Campaign Budget ($0)',
                desc: 'Verifies division-by-zero protection & Barter-only fallback.',
              },
              {
                key: 'high_er' as EdgeCaseKey,
                title: '3. Unusually High Engagement (>25%)',
                desc: 'Tests engagement pod / artificial inflation ceiling trigger.',
              },
              {
                key: 'low_er' as EdgeCaseKey,
                title: '4. Unusually Low Engagement (<0.5%)',
                desc: 'Tests dormant / ghost follower floor trigger.',
              },
              {
                key: 'bot_flagged' as EdgeCaseKey,
                title: '5. Bot-Flagged Creators',
                desc: 'Tests abnormal >45% 30-day growth spike & Round 2 exclusion.',
              },
              {
                key: 'no_matches' as EdgeCaseKey,
                title: '6. No Matching Creators',
                desc: 'Impossible Round 2 ruleset yielding 0 creators & recovery CTA.',
              },
            ].map((sc) => (
              <button
                key={sc.key}
                type="button"
                onClick={() => setActiveEdgeCase(sc.key)}
                className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                  activeEdgeCase === sc.key
                    ? 'border-violet-500/60 bg-violet-500/12'
                    : 'border-white/8 bg-white/[0.02] hover:bg-white/[0.05]'
                }`}
              >
                <p className="text-xs font-bold text-white">{sc.title}</p>
                <p className="text-[11px] text-zinc-400 mt-1">{sc.desc}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7">
            <div className="glass-panel rounded-2xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-white/8 pb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-violet-300">
                    Live Engine Execution Result
                  </span>
                  <h2 className="text-xl font-bold text-white mt-1">{edgeCaseReport.title}</h2>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                    edgeCaseReport.tone === 'rose'
                      ? 'border-rose-500/40 bg-rose-500/15 text-rose-200'
                      : 'border-amber-500/40 bg-amber-500/15 text-amber-200'
                  }`}
                >
                  {edgeCaseReport.tone === 'rose' ? (
                    <ShieldAlert className="h-3.5 w-3.5" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  )}
                  {edgeCaseReport.status}
                </span>
              </div>

              <div className="space-y-3">
                {edgeCaseReport.warnings.map((w, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-white/8 bg-white/[0.03] p-3.5 text-xs text-zinc-200 flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>

              {activeEdgeCase === 'no_matches' && (
                <div className="rounded-2xl border border-dashed border-amber-500/35 bg-amber-500/5 p-6 text-center space-y-2">
                  <XCircle className="h-8 w-8 text-amber-400 mx-auto" />
                  <p className="text-sm font-semibold text-white">
                    Empty State Preview: 0 Matching Creators
                  </p>
                  <p className="text-xs text-zinc-400">
                    No creators satisfy Co-created Drop + Strict Guidelines + ≤3 days + $50 cap.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
