import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Filter,
  Loader2,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CreatorAvatar, DemoDisclaimerBanner, ScorePill, StatusBadge } from '../components/SharedUI';
import { formatCurrency, formatNumber } from '../utils/formatters';

type SortMode = 'match' | 'cost_asc' | 'engagement_desc';

export const DiscoveryPage: React.FC = () => {
  const {
    creators,
    activeCampaign,
    allRankedMatches,
    top50Matches,
    shortlistedIds,
    toggleShortlist,
    navigate,
    isMatchingTransition,
  } = useApp();

  const [scope, setScope] = useState<'top50' | 'all'>('top50');
  const [sortBy, setSortBy] = useState<SortMode>('match');
  const [nicheFilter, setNicheFilter] = useState<string>('All');
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const niches = useMemo(
    () => ['All', ...Array.from(new Set(creators.map((c) => c.niche)))],
    [creators]
  );
  const locations = useMemo(
    () => ['All', ...Array.from(new Set(creators.map((c) => c.demographics.primaryLocation)))],
    [creators]
  );

  const filteredResults = useMemo(() => {
    const base = scope === 'top50' ? top50Matches : allRankedMatches;
    const q = searchQuery.trim().toLowerCase();

    const filtered = base.filter((m) => {
      const c = m.creator;
      if (nicheFilter !== 'All' && c.niche !== nicheFilter) return false;
      if (locationFilter !== 'All' && c.demographics.primaryLocation !== locationFilter) return false;
      if (verifiedOnly && c.verificationStatus !== 'Verified') return false;
      if (q) {
        const hay = `${c.name} ${c.handle} ${c.niche} ${c.contentTags.join(' ')} ${c.bio}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'match') {
      sorted.sort((a, b) => b.compositeScore - a.compositeScore);
    } else if (sortBy === 'cost_asc') {
      sorted.sort((a, b) => a.creator.estimatedCost - b.creator.estimatedCost);
    } else if (sortBy === 'engagement_desc') {
      sorted.sort((a, b) => b.creator.engagementRate - a.creator.engagementRate);
    }
    return sorted;
  }, [scope, top50Matches, allRankedMatches, nicheFilter, locationFilter, verifiedOnly, searchQuery, sortBy]);

  if (isMatchingTransition) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center text-center space-y-6">
        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-violet-600/20 border border-violet-500/40">
          <Loader2 className="h-9 w-9 text-violet-400 animate-spin" />
        </div>
        <div className="space-y-2 max-w-md">
          <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
            Round 1 AI Matching Pipeline Running
          </p>
          <h2 className="text-2xl font-bold text-white">
            Scoring {creators.length} Synthetic Creator Profiles...
          </h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Computing client-side TF-IDF vectors (45%), demographic overlap (30%), and budget
            efficiency (25%) for <span className="text-violet-300">{activeCampaign.name}</span>.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono text-zinc-300 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5">
          <span>{creators.length} Profiles</span>
          <ArrowRight className="h-3.5 w-3.5 text-violet-400" />
          <span className="text-violet-300">TF-IDF Cosine</span>
          <ArrowRight className="h-3.5 w-3.5 text-violet-400" />
          <span className="text-emerald-300">Top 50 Shortlist</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Round 1 Transition Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-violet-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            ROUND 1: AI MATCHING ENGINE
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            AI Creator Discovery
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Active Brief: <span className="text-white font-medium">{activeCampaign.name}</span> ·
            Cap {formatCurrency(activeCampaign.maxBudget)} · {activeCampaign.targetAgeGroup} in{' '}
            {activeCampaign.targetLocation}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('brand-create')}
            className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/[0.08] cursor-pointer"
          >
            Edit / New Brief
          </button>
          <button
            type="button"
            onClick={() => navigate('brand-round2')}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-600/25 cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Proceed to Round 2 Filter
          </button>
        </div>
      </div>

      {/* Round 1 Transition Visualization + Formula Card */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500">Input Corpus</p>
            <p className="font-mono text-sm font-bold text-white">{creators.length} Profiles</p>
          </div>
          <ArrowRight className="h-4 w-4 text-violet-400" />
          <div className="rounded-xl border border-violet-500/35 bg-violet-500/10 px-3.5 py-2">
            <p className="text-[10px] uppercase tracking-wider text-violet-300">Scoring Engine</p>
            <p className="font-mono text-xs font-semibold text-white">
              45% Vibe + 30% Audience + 25% Budget
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-emerald-400" />
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2">
            <p className="text-[10px] uppercase tracking-wider text-emerald-300">Round 1 Output</p>
            <p className="font-mono text-sm font-bold text-emerald-200">
              Top {top50Matches.length} Creators
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl bg-white/[0.04] p-1 border border-white/10 self-start">
          <button
            type="button"
            onClick={() => setScope('top50')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              scope === 'top50' ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Top 50 AI Matches
          </button>
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              scope === 'all' ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            All {creators.length} Profiles
          </button>
        </div>
      </div>

      {activeCampaign.maxBudget === 0 && (
        <DemoDisclaimerBanner text="Zero Campaign Budget Active ($0): Paid-only creators receive 0% Budget Efficiency. Only Barter-compatible creators retain budget points." />
      )}

      {/* Filter & Sort Toolbar */}
      <div className="bento-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-4 relative">
          <Search className="h-4 w-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search handle, name, vibe tag..."
            className="w-full rounded-xl border border-white/10 bg-[#0A0A10] pl-9 pr-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="lg:col-span-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
            className="w-full rounded-xl border border-white/10 bg-[#0A0A10] px-3 py-2 text-xs text-zinc-200 focus:border-violet-500 focus:outline-none"
          >
            <option value="match">Sort: Highest Match Score</option>
            <option value="cost_asc">Sort: Lowest Collab Cost</option>
            <option value="engagement_desc">Sort: Highest Engagement</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            value={nicheFilter}
            onChange={(e) => setNicheFilter(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#0A0A10] px-3 py-2 text-xs text-zinc-200 focus:border-violet-500 focus:outline-none"
          >
            {niches.map((n) => (
              <option key={n} value={n}>
                {n === 'All' ? 'Niche: All' : n}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#0A0A10] px-3 py-2 text-xs text-zinc-200 focus:border-violet-500 focus:outline-none"
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc === 'All' ? 'Location: All' : loc}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2 flex items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="rounded border-white/20 bg-[#0A0A10] text-violet-600 focus:ring-violet-500"
            />
            Verified Only
          </label>
          <span className="font-mono text-[11px] text-zinc-500">{filteredResults.length} shown</span>
        </div>
      </div>

      {/* Results List */}
      {filteredResults.length === 0 ? (
        <div className="bento-card rounded-2xl p-12 text-center space-y-3">
          <Filter className="h-9 w-9 text-zinc-500 mx-auto" />
          <h3 className="text-lg font-semibold text-white">No Creators Match Current Filters</h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            Try clearing your search query, toggling off Verified Only, or switching to All{' '}
            {creators.length} Profiles.
          </p>
          <button
            type="button"
            onClick={() => {
              setNicheFilter('All');
              setLocationFilter('All');
              setVerifiedOnly(false);
              setSearchQuery('');
            }}
            className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
          >
            Reset Discovery Filters
          </button>
        </div>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {filteredResults.map((match) => {
            const { creator } = match;
            const isShortlisted = shortlistedIds.includes(creator.id);
            const isFlagged = creator.verificationStatus === 'Unusual Engagement';

            return (
              <div
                key={creator.id}
                className={`bento-card rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                  isFlagged ? 'border-rose-500/30' : ''
                }`}
              >
                {/* Top Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <CreatorAvatar seed={creator.avatarSeed} bgClass={creator.avatarBg} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[11px] text-zinc-500">#{match.rank}</span>
                        <h3 className="text-base font-bold text-white truncate">{creator.name}</h3>
                        <StatusBadge status={creator.verificationStatus} />
                      </div>
                      <p className="text-xs text-zinc-400 truncate mt-0.5">
                        {creator.handle} · {creator.platform} ·{' '}
                        <span className="text-violet-300">{creator.niche}</span>
                      </p>
                    </div>
                  </div>
                  <ScorePill score={match.compositeScore} label="Match" />
                </div>

                {/* Key Metrics Row */}
                <div className="grid grid-cols-4 gap-2 rounded-xl bg-white/[0.025] border border-white/6 p-3 text-center">
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase">Followers</p>
                    <p className="font-mono text-xs font-bold text-white mt-0.5">
                      {formatNumber(creator.followers)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase">Eng. Rate</p>
                    <p
                      className={`font-mono text-xs font-bold mt-0.5 ${
                        isFlagged ? 'text-rose-300' : 'text-emerald-300'
                      }`}
                    >
                      {creator.engagementRate}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase">Est. Cost</p>
                    <p className="font-mono text-xs font-bold text-white mt-0.5">
                      {formatCurrency(creator.estimatedCost)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase">Audience</p>
                    <p className="text-[11px] font-semibold text-zinc-200 mt-0.5 truncate">
                      {creator.demographics.ageDistribution['18-24']}% 18-24 ·{' '}
                      {creator.demographics.primaryLocation.split(' ')[0]}
                    </p>
                  </div>
                </div>

                {/* Score Breakdown Bars */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-zinc-400">Vibe (45%)</span>
                      <span className="font-mono text-violet-300">{match.vibeScore}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-violet-500"
                        style={{ width: `${match.vibeScore}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-zinc-400">Audience (30%)</span>
                      <span className="font-mono text-purple-300">{match.audienceScore}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-purple-400"
                        style={{ width: `${match.audienceScore}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-zinc-400">Budget (25%)</span>
                      <span className="font-mono text-emerald-300">{match.budgetScore}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-400"
                        style={{ width: `${match.budgetScore}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* AI Explanation & Tags */}
                <div className="space-y-2">
                  <p className="text-xs text-zinc-300 leading-relaxed bg-violet-500/[0.06] border border-violet-500/15 rounded-xl px-3 py-2">
                    <span className="text-violet-300 font-semibold">AI Match Insight: </span>
                    {match.explanation.summary}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-white/6 px-2 py-0.5 text-[10px] text-zinc-300">
                      {creator.preferredFormats.join(' / ')}
                    </span>
                    <span className="rounded-md bg-white/6 px-2 py-0.5 text-[10px] text-zinc-300">
                      {creator.creativeFreedom}
                    </span>
                    <span className="rounded-md bg-white/6 px-2 py-0.5 text-[10px] text-zinc-300">
                      {creator.deliveryDays}d delivery
                    </span>
                    {creator.contentTags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 text-[10px] text-violet-200"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Anomaly inline notice if flagged */}
                {isFlagged && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
                    <span className="flex items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      {creator.anomalyFlags[0]}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('brand-anomalies', { creatorId: creator.id })}
                      className="underline font-semibold shrink-0 cursor-pointer"
                    >
                      Inspect
                    </button>
                  </div>
                )}

                {/* Action Footer */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/8">
                  <button
                    type="button"
                    onClick={() => navigate('creator-profile', { creatorId: creator.id })}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <User className="h-3.5 w-3.5 text-violet-400" />
                    View Profile
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleShortlist(creator.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      isShortlisted
                        ? 'bg-emerald-500/18 border border-emerald-500/40 text-emerald-200'
                        : 'bg-violet-600 hover:bg-violet-500 text-white'
                    }`}
                  >
                    {isShortlisted ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" />
                        Shortlisted
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5" />
                        Shortlist
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
