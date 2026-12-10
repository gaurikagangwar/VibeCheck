import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  TrendingUp,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EngagementHistoryChart, FollowerGrowthChart } from '../components/Charts';
import { CreatorAvatar, DemoDisclaimerBanner, StatusBadge } from '../components/SharedUI';
import { formatNumber } from '../utils/formatters';
import { VerificationStatus } from '../types';

export const AnomalyDetectionPage: React.FC = () => {
  const { creators, selectedCreatorId, setSelectedCreatorId, navigate } = useApp();

  const [statusFilter, setStatusFilter] = useState<'All' | VerificationStatus>('All');

  const counts = useMemo(
    () => ({
      verified: creators.filter((c) => c.verificationStatus === 'Verified').length,
      unusual: creators.filter((c) => c.verificationStatus === 'Unusual Engagement').length,
      pending: creators.filter((c) => c.verificationStatus === 'Pending Verification').length,
    }),
    [creators]
  );

  // Default to first unusual creator if selected creator is healthy and user didn't pick one, or use selected
  const activeCreator = useMemo(() => {
    return (
      creators.find((c) => c.id === selectedCreatorId) ??
      creators.find((c) => c.verificationStatus === 'Unusual Engagement') ??
      creators[0]
    );
  }, [creators, selectedCreatorId]);

  const filteredList = useMemo(() => {
    const base =
      statusFilter === 'All'
        ? creators
        : creators.filter((c) => c.verificationStatus === statusFilter);
    // Show flagged creators first when All is selected so evaluators spot them immediately
    return [...base].sort((a, b) => {
      if (a.verificationStatus === 'Unusual Engagement' && b.verificationStatus !== 'Unusual Engagement') {
        return -1;
      }
      if (b.verificationStatus === 'Unusual Engagement' && a.verificationStatus !== 'Unusual Engagement') {
        return 1;
      }
      return 0;
    });
  }, [creators, statusFilter]);

  const quickExamples = useMemo(() => {
    const lowEr = creators.find((c) => c.engagementRate < 0.5);
    const highEr = creators.find((c) => c.engagementRate > 25);
    const spike = creators.find((c) => c.monthlyGrowthRate > 45);
    const healthy = creators.find((c) => c.verificationStatus === 'Verified');
    return [
      { label: 'Healthy Verified', creator: healthy },
      { label: 'Low ER (<0.5%)', creator: lowEr },
      { label: 'High ER (>25%)', creator: highEr },
      { label: 'Growth Spike (>45%)', creator: spike },
    ].filter((x) => Boolean(x.creator));
  }, [creators]);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono text-rose-300">
          <ShieldAlert className="h-3.5 w-3.5" />
          CREATOR AUTHENTICITY & ANOMALY ENGINE
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
          Engagement Anomaly Detection
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Evaluates synthetic engagement thresholds (&lt;0.5% floor, &gt;25% ceiling, &gt;45%
          30-day follower spikes) to surface risky accounts.
        </p>
      </div>

      <DemoDisclaimerBanner text="Simulated Anomaly Checks: These flags are computed from synthetic dataset thresholds (<0.5% ER, >25% ER, >45% 30-day growth spike) for prototype evaluation. They are NOT connected to live Instagram, TikTok, or YouTube anti-fraud APIs." />

      {/* Threshold Rule Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bento-card rounded-2xl p-4 border-emerald-500/20">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">Verified Profiles</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-300">{counts.verified}</p>
          <p className="mt-1 text-[11px] text-zinc-400">
            0.5% – 25% engagement · organic growth curve
          </p>
        </div>

        <div className="bento-card rounded-2xl p-4 border-rose-500/25">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">Unusual Engagement</span>
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-rose-300">{counts.unusual}</p>
          <p className="mt-1 text-[11px] text-zinc-400">
            ER &lt; 0.5%, ER &gt; 25%, or 30d spike &gt; 45%
          </p>
        </div>

        <div className="bento-card rounded-2xl p-4 border-amber-500/20">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">Pending Verification</span>
            <Activity className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-amber-300">{counts.pending}</p>
          <p className="mt-1 text-[11px] text-zinc-400">
            Awaiting simulated identity / handle audit
          </p>
        </div>
      </div>

      {/* Quick Jump Presets for Live Demo */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-zinc-400 mr-1">Demo Jump Cases:</span>
        {quickExamples.map((ex) => (
          <button
            key={ex.label}
            type="button"
            onClick={() => ex.creator && setSelectedCreatorId(ex.creator.id)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeCreator.id === ex.creator?.id
                ? 'border-violet-500 bg-violet-600/25 text-white'
                : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]'
            }`}
          >
            {ex.label}: {ex.creator?.handle}
          </button>
        ))}
      </div>

      {/* Main Split View: Creator List + Deep Anomaly Inspector */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-4 bento-card rounded-2xl p-4 space-y-3 flex flex-col max-h-[640px]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-white">Creator Audit Queue</h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | VerificationStatus)}
              className="rounded-lg border border-white/12 bg-[#0B0B11] px-2.5 py-1 text-xs text-zinc-200"
            >
              <option value="All">All ({creators.length})</option>
              <option value="Unusual Engagement">Unusual ({counts.unusual})</option>
              <option value="Verified">Verified ({counts.verified})</option>
              <option value="Pending Verification">Pending ({counts.pending})</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredList.slice(0, 45).map((c) => {
              const selected = c.id === activeCreator.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCreatorId(c.id)}
                  className={`w-full text-left rounded-xl border p-3 transition-all cursor-pointer ${
                    selected
                      ? 'border-violet-500/60 bg-violet-500/12'
                      : 'border-white/6 bg-white/[0.02] hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-white truncate">{c.name}</p>
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        c.verificationStatus === 'Unusual Engagement'
                          ? 'text-rose-300'
                          : 'text-emerald-300'
                      }`}
                    >
                      {c.engagementRate}% ER
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[11px] text-zinc-400 truncate">{c.handle}</span>
                    <StatusBadge status={c.verificationStatus} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Inspector */}
        <div className="lg:col-span-8 space-y-5">
          <div className="glass-panel rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/8 pb-4">
              <div className="flex items-center gap-3.5">
                <CreatorAvatar
                  seed={activeCreator.avatarSeed}
                  bgClass={activeCreator.avatarBg}
                  size="lg"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-white">{activeCreator.name}</h2>
                    <StatusBadge status={activeCreator.verificationStatus} size="md" />
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    {activeCreator.handle} · {activeCreator.platform} · {activeCreator.niche}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('creator-profile', { creatorId: activeCreator.id })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/[0.08] cursor-pointer self-start"
              >
                <User className="h-3.5 w-3.5 text-violet-400" />
                Open Full Profile
              </button>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/8 bg-white/[0.025] p-3.5">
                <p className="text-[11px] text-zinc-400">Current Followers</p>
                <p className="font-mono text-xl font-bold text-white mt-1">
                  {formatNumber(activeCreator.followers)}
                </p>
              </div>
              <div className="rounded-xl border border-white/8 bg-white/[0.025] p-3.5">
                <p className="text-[11px] text-zinc-400">Engagement Rate</p>
                <p
                  className={`font-mono text-xl font-bold mt-1 ${
                    activeCreator.engagementRate < 0.5 || activeCreator.engagementRate > 25
                      ? 'text-rose-300'
                      : 'text-emerald-300'
                  }`}
                >
                  {activeCreator.engagementRate}%
                </p>
              </div>
              <div className="rounded-xl border border-white/8 bg-white/[0.025] p-3.5">
                <p className="text-[11px] text-zinc-400">30-Day Growth</p>
                <p
                  className={`font-mono text-xl font-bold mt-1 ${
                    activeCreator.monthlyGrowthRate > 45 ? 'text-rose-300' : 'text-violet-300'
                  }`}
                >
                  +{activeCreator.monthlyGrowthRate}%
                </p>
              </div>
            </div>

            {/* Warning / Clean Explanation Box */}
            {activeCreator.anomalyFlags.length > 0 ? (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
                  <AlertTriangle className="h-4 w-4" />
                  Anomaly Warning Explanations (Demo Thresholds Triggered)
                </div>
                <ul className="space-y-1.5 text-xs text-rose-100 list-disc list-inside">
                  {activeCreator.anomalyFlags.map((flag, idx) => (
                    <li key={idx}>{flag}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center gap-3 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>
                  Healthy synthetic engagement profile: engagement rate ({activeCreator.engagementRate}%)
                  is inside the 0.5%–25% corridor and 30-day growth (+{activeCreator.monthlyGrowthRate}%)
                  shows steady organic progression.
                </span>
              </div>
            )}

            {/* Charts */}
            <div className="grid md:grid-cols-2 gap-5">
              <div className="rounded-xl border border-white/8 bg-[#0B0B11] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5 text-violet-400" />
                    6-Month Follower Growth Trend
                  </h3>
                  <span className="text-[10px] font-mono text-zinc-500">Jul – Dec</span>
                </div>
                <FollowerGrowthChart
                  data={activeCreator.growthHistory}
                  isAnomaly={activeCreator.monthlyGrowthRate > 45}
                />
              </div>

              <div className="rounded-xl border border-white/8 bg-[#0B0B11] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Activity className="h-3.5 w-3.5 text-emerald-400" />
                    Monthly Engagement Rate (%)
                  </h3>
                  <span className="text-[10px] font-mono text-zinc-500">0.5%–25% corridor</span>
                </div>
                <EngagementHistoryChart
                  data={activeCreator.growthHistory}
                  currentER={activeCreator.engagementRate}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
