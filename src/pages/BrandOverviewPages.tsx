import React, { useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  PlusCircle,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FunnelBarChart } from '../components/Charts';
import { CreatorAvatar, DemoDisclaimerBanner, ScorePill, StatusBadge } from '../components/SharedUI';
import { formatCurrency, formatNumber } from '../utils/formatters';

export const BrandOverviewPage: React.FC = () => {
  const {
    session,
    campaigns,
    activeCampaign,
    creators,
    top50Matches,
    round2Evaluation,
    shortlistedIds,
    activity,
    navigate,
  } = useApp();

  const verifiedCreators = creators.filter((c) => c.verificationStatus === 'Verified').length;
  const flaggedCreators = creators.filter((c) => c.verificationStatus === 'Unusual Engagement').length;
  const avgTopScore = Math.round(
    top50Matches.reduce((acc, m) => acc + m.compositeScore, 0) / Math.max(1, top50Matches.length)
  );

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Welcome back, {session.brandDetails?.companyName ?? session.displayName}
            </h1>
            <StatusBadge status={session.verificationStatus} />
          </div>
          <p className="text-sm text-zinc-400 mt-1">
            Active campaign: <span className="text-violet-300 font-medium">{activeCampaign.name}</span>{' '}
            · Budget {formatCurrency(activeCampaign.maxBudget)} · {activeCampaign.preferredFormat}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('brand-discover')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/[0.08] cursor-pointer"
          >
            <Compass className="h-4 w-4 text-violet-400" />
            View Top 50 Matches
          </button>
          <button
            type="button"
            onClick={() => navigate('brand-create')}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-600/25 cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            Create Campaign
          </button>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bento-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Active Campaigns</span>
            <Sparkles className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-white">{campaigns.length}</p>
          <p className="mt-1 text-[11px] text-emerald-400">Live TF-IDF scoring enabled</p>
        </div>

        <div className="bento-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Creators Discovered</span>
            <Users className="h-4 w-4 text-purple-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-white">{creators.length}</p>
          <p className="mt-1 text-[11px] text-zinc-400">Synthetic demo creator pool</p>
        </div>

        <div className="bento-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Verified Creators</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-emerald-300">{verifiedCreators}</p>
          <p className="mt-1 text-[11px] text-rose-300">{flaggedCreators} anomaly-flagged</p>
        </div>

        <div className="bento-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Shortlisted / Final</span>
            <BookmarkCheck className="h-4 w-4 text-fuchsia-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-violet-300">
            {shortlistedIds.length}{' '}
            <span className="text-base text-zinc-500">/ {round2Evaluation.finalRoster.length}</span>
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">Avg Top-50 Match: {avgTopScore}%</p>
        </div>
      </div>

      {/* Main Bento Row: Campaign Performance & Recent Activity */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bento-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Campaign Funnel & Match Overview</h2>
              <p className="text-xs text-zinc-400">
                Simulated 2-round filtering progression for {activeCampaign.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('brand-round2')}
              className="text-xs font-medium text-violet-300 hover:text-violet-200 inline-flex items-center gap-1 cursor-pointer"
            >
              Open Round 2 Filter <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <FunnelBarChart
            stages={[
              {
                label: 'Synthetic Creator Corpus',
                count: creators.length,
                color: 'bg-zinc-600',
                sub: 'Total indexed profiles',
              },
              {
                label: 'Round 1: AI Top 50 Matches',
                count: top50Matches.length,
                color: 'bg-gradient-to-r from-violet-600 to-purple-500',
                sub: '45% Vibe · 30% Audience · 25% Budget',
              },
              {
                label: 'Authenticity-Clean in Top 50',
                count: top50Matches.filter((m) => m.creator.verificationStatus !== 'Unusual Engagement').length,
                color: 'bg-indigo-500',
                sub: 'Passed demo anomaly thresholds',
              },
              {
                label: 'Round 2: Final Gen Z Roster',
                count: round2Evaluation.finalRoster.length,
                color: 'bg-gradient-to-r from-emerald-500 to-teal-400',
                sub: 'Format + Freedom + Timeline + Budget',
              },
            ]}
          />

          <div className="grid sm:grid-cols-3 gap-3 pt-2 border-t border-white/8">
            <button
              type="button"
              onClick={() => navigate('brand-discover')}
              className="rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/8 p-3 text-left cursor-pointer"
            >
              <p className="text-xs font-semibold text-white">Explore Top 50</p>
              <p className="text-[11px] text-zinc-400 mt-0.5">Inspect TF-IDF explanations</p>
            </button>
            <button
              type="button"
              onClick={() => navigate('brand-anomalies')}
              className="rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/8 p-3 text-left cursor-pointer"
            >
              <p className="text-xs font-semibold text-rose-300 flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5" /> Audit Anomalies
              </p>
              <p className="text-[11px] text-zinc-400 mt-0.5">{flaggedCreators} flagged accounts</p>
            </button>
            <button
              type="button"
              onClick={() => navigate('brand-round2')}
              className="rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/8 p-3 text-left cursor-pointer"
            >
              <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5" /> Lock Final Roster
              </p>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                {round2Evaluation.finalRoster.length} creators ready
              </p>
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-5 bento-card rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Recent Activity</h2>
          <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
            {activity.map((evt) => (
              <div
                key={evt.id}
                className="rounded-xl border border-white/8 bg-white/[0.02] p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-zinc-100">{evt.title}</p>
                  <span className="text-[10px] text-zinc-500 shrink-0">{evt.timestamp}</span>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">{evt.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top 3 Recommendations Quick Preview */}
      <div className="bento-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">Top AI Matches for "{activeCampaign.name}"</h2>
            <p className="text-xs text-zinc-400">Highest composite scores from Round 1</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('brand-discover')}
            className="text-xs font-semibold text-violet-300 hover:text-white cursor-pointer"
          >
            See all 50 →
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {top50Matches.slice(0, 3).map((m) => (
            <div
              key={m.creator.id}
              className="rounded-xl border border-white/8 bg-white/[0.02] p-4 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <CreatorAvatar seed={m.creator.avatarSeed} bgClass={m.creator.avatarBg} />
                  <div>
                    <p className="text-sm font-semibold text-white">{m.creator.name}</p>
                    <p className="text-xs text-zinc-400">{m.creator.handle}</p>
                  </div>
                </div>
                <ScorePill score={m.compositeScore} />
              </div>
              <p className="text-xs text-zinc-400 line-clamp-2">{m.explanation.summary}</p>
              <div className="flex items-center justify-between pt-2 border-t border-white/8 text-xs">
                <span className="text-zinc-400">
                  {formatNumber(m.creator.followers)} · {m.creator.engagementRate}% ER
                </span>
                <button
                  type="button"
                  onClick={() => navigate('creator-profile', { creatorId: m.creator.id })}
                  className="text-violet-300 font-medium hover:text-white cursor-pointer"
                >
                  Profile →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ShortlistedCreatorsPage: React.FC = () => {
  const {
    allRankedMatches,
    shortlistedIds,
    toggleShortlist,
    navigate,
    activeCampaign,
  } = useApp();

  const shortlistedMatches = allRankedMatches.filter((m) =>
    shortlistedIds.includes(m.creator.id)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Shortlisted Creators</h1>
          <p className="text-sm text-zinc-400 mt-1">
            {shortlistedMatches.length} saved creators for{' '}
            <span className="text-violet-300">{activeCampaign.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('brand-discover')}
            className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/[0.08] cursor-pointer"
          >
            Back to Discovery
          </button>
          <button
            type="button"
            onClick={() => navigate('brand-round2')}
            className="rounded-xl bg-violet-600 hover:bg-violet-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Apply Round 2 Rules →
          </button>
        </div>
      </div>

      {shortlistedMatches.length === 0 ? (
        <div className="bento-card rounded-2xl p-12 text-center space-y-3">
          <BookmarkCheck className="h-10 w-10 text-zinc-500 mx-auto" />
          <h2 className="text-lg font-semibold text-white">No Creators Shortlisted Yet</h2>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">
            Browse the Top 50 AI Matches in Discover Creators and click Shortlist on candidates you
            want to compare closely.
          </p>
          <button
            type="button"
            onClick={() => navigate('brand-discover')}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
          >
            Explore Top 50 Matches
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {shortlistedMatches.map((m) => (
            <div key={m.creator.id} className="bento-card rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CreatorAvatar seed={m.creator.avatarSeed} bgClass={m.creator.avatarBg} />
                  <div>
                    <h3 className="text-base font-semibold text-white">{m.creator.name}</h3>
                    <p className="text-xs text-zinc-400">
                      {m.creator.handle} · {m.creator.platform} · {m.creator.niche}
                    </p>
                  </div>
                </div>
                <ScorePill score={m.compositeScore} label="Match" />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={m.creator.verificationStatus} />
                <span className="rounded-full bg-white/6 px-2.5 py-0.5 text-[11px] text-zinc-300">
                  Est. {formatCurrency(m.creator.estimatedCost)}
                </span>
                <span className="rounded-full bg-white/6 px-2.5 py-0.5 text-[11px] text-zinc-300">
                  {m.creator.deliveryDays}d turnaround
                </span>
                <span className="rounded-full bg-violet-500/12 border border-violet-500/25 px-2.5 py-0.5 text-[11px] text-violet-200">
                  {m.creator.creativeFreedom}
                </span>
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed">{m.explanation.summary}</p>

              <div className="flex items-center justify-between pt-3 border-t border-white/8">
                <button
                  type="button"
                  onClick={() => navigate('creator-profile', { creatorId: m.creator.id })}
                  className="text-xs font-semibold text-violet-300 hover:text-white cursor-pointer"
                >
                  View Full Profile →
                </button>
                <button
                  type="button"
                  onClick={() => toggleShortlist(m.creator.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const CampaignHistoryPage: React.FC = () => {
  const {
    campaigns,
    activeCampaign,
    setActiveCampaignId,
    deleteCampaign,
    navigate,
  } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Campaign History</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Load any saved campaign brief to recompute Round 1 & Round 2 AI matches.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('brand-create')}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          <PlusCircle className="h-4 w-4" />
          New Campaign
        </button>
      </div>

      <div className="space-y-4">
        {campaigns.map((camp) => {
          const isActive = camp.id === activeCampaign.id;
          return (
            <div
              key={camp.id}
              className={`bento-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                isActive ? 'border-violet-500/50 bg-violet-500/[0.04]' : ''
              }`}
            >
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-white">{camp.name}</h3>
                  {isActive && (
                    <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                      Active Brief
                    </span>
                  )}
                  <span className="rounded-full bg-white/8 px-2.5 py-0.5 text-[11px] text-zinc-300">
                    {camp.preferredFormat}
                  </span>
                  <span className="rounded-full bg-white/8 px-2.5 py-0.5 text-[11px] text-zinc-300">
                    Cap: {formatCurrency(camp.maxBudget)}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">{camp.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {camp.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 text-[11px] text-violet-200"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCampaignId(camp.id);
                    navigate('brand-discover');
                  }}
                  className="rounded-xl bg-violet-600 hover:bg-violet-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {isActive ? 'Inspect Matches' : 'Load & Run AI'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteCampaign(camp.id)}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-2 text-zinc-400 hover:text-rose-300 hover:border-rose-500/30 cursor-pointer"
                  title="Delete Campaign"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const BrandSettingsPage: React.FC = () => {
  const { session, loginAsRole, resetDemoState, pushToast } = useApp();
  const [companyName, setCompanyName] = useState(
    session.brandDetails?.companyName ?? session.displayName
  );
  const [businessEmail, setBusinessEmail] = useState(
    session.brandDetails?.businessEmail ?? session.email
  );
  const [website, setWebsite] = useState(
    session.brandDetails?.website ?? 'https://aetherwear.io'
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const corporate =
      businessEmail.includes('@') &&
      !businessEmail.toLowerCase().endsWith('gmail.com') &&
      website.startsWith('http');
    loginAsRole({
      ...session,
      isAuthenticated: true,
      role: 'brand',
      displayName: companyName,
      email: businessEmail,
      verificationStatus: corporate ? 'Verified' : 'Pending Verification',
      verificationNotes: corporate
        ? 'Simulated domain check passed'
        : 'Pending simulated corporate domain review',
      brandDetails: { companyName, businessEmail, website },
    });
    pushToast({ title: 'Brand Settings Updated', tone: 'success' });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Workspace Settings</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Manage simulated brand verification details and local prototype storage.
        </p>
      </div>

      <DemoDisclaimerBanner />

      <form onSubmit={handleSave} className="bento-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/8 pb-3">
          <h2 className="text-base font-semibold text-white">Brand Verification Profile</h2>
          <StatusBadge status={session.verificationStatus} />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Company Name</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Business Email</label>
            <input
              type="email"
              value={businessEmail}
              onChange={(e) => setBusinessEmail(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">Website URL</label>
          <input
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/8">
          <button
            type="button"
            onClick={resetDemoState}
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 cursor-pointer"
          >
            Reset All Demo Data
          </button>
          <button
            type="submit"
            className="rounded-xl bg-violet-600 hover:bg-violet-500 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Save Brand Profile
          </button>
        </div>
      </form>
    </div>
  );
};
