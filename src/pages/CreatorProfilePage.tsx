import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CheckCircle2,
  Edit3,
  MapPin,
  Save,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CollaborationFormat,
  CreativeFreedomLevel,
  DeliveryTimeline,
} from '../types';
import { FollowerGrowthChart } from '../components/Charts';
import { CreatorAvatar, ScorePill, StatusBadge } from '../components/SharedUI';
import { formatCurrency, formatNumber } from '../utils/formatters';

export const CreatorProfilePage: React.FC = () => {
  const {
    creators,
    selectedCreatorId,
    setSelectedCreatorId,
    allRankedMatches,
    shortlistedIds,
    toggleShortlist,
    updateCreatorProfile,
    session,
    activeCampaign,
    navigate,
  } = useApp();

  const creator =
    creators.find((c) => c.id === selectedCreatorId) ?? creators[0];
  const matchInfo = allRankedMatches.find((m) => m.creator.id === creator.id);
  const isShortlisted = shortlistedIds.includes(creator.id);

  const [isEditing, setIsEditing] = useState(session.role === 'creator');
  const [bio, setBio] = useState(creator.bio);
  const [niche, setNiche] = useState(creator.niche);
  const [tagsText, setTagsText] = useState(creator.contentTags.join(', '));
  const [estimatedCost, setEstimatedCost] = useState(creator.estimatedCost);
  const [preferredFormats, setPreferredFormats] = useState<CollaborationFormat[]>(
    creator.preferredFormats
  );
  const [creativeFreedom, setCreativeFreedom] = useState<CreativeFreedomLevel>(
    creator.creativeFreedom
  );
  const [deliveryDays, setDeliveryDays] = useState<DeliveryTimeline>(creator.deliveryDays);

  useEffect(() => {
    setBio(creator.bio);
    setNiche(creator.niche);
    setTagsText(creator.contentTags.join(', '));
    setEstimatedCost(creator.estimatedCost);
    setPreferredFormats(creator.preferredFormats);
    setCreativeFreedom(creator.creativeFreedom);
    setDeliveryDays(creator.deliveryDays);
  }, [creator]);

  const toggleFormat = (fmt: CollaborationFormat) => {
    setPreferredFormats((prev) => {
      if (prev.includes(fmt)) {
        return prev.length > 1 ? prev.filter((f) => f !== fmt) : prev;
      }
      return [...prev, fmt];
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTags = tagsText
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    updateCreatorProfile(creator.id, {
      bio: bio.trim(),
      niche: niche.trim() || creator.niche,
      contentTags: parsedTags,
      estimatedCost: Math.max(0, Number(estimatedCost) || 0),
      preferredFormats,
      creativeFreedom,
      deliveryDays,
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {session.role !== 'creator' && (
            <button
              type="button"
              onClick={() => navigate('brand-discover')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Discovery
            </button>
          )}
          <select
            value={creator.id}
            onChange={(e) => setSelectedCreatorId(e.target.value)}
            className="rounded-xl border border-white/12 bg-[#0D0D14] px-3 py-2 text-xs text-zinc-200 focus:border-violet-500 focus:outline-none"
          >
            {creators.slice(0, 35).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.handle}) — {c.niche}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsEditing((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              isEditing
                ? 'border-violet-500 bg-violet-600/25 text-white'
                : 'border-white/12 bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08]'
            }`}
          >
            <Edit3 className="h-3.5 w-3.5" />
            {isEditing ? 'Cancel Edit' : 'Edit Profile & Deal Prefs'}
          </button>

          {session.role === 'brand' && (
            <button
              type="button"
              onClick={() => toggleShortlist(creator.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                isShortlisted
                  ? 'border border-emerald-500/40 bg-emerald-500/18 text-emerald-200'
                  : 'bg-violet-600 hover:bg-violet-500 text-white'
              }`}
            >
              {isShortlisted ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5" /> Shortlisted
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5" /> Shortlist
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Hero Profile Card */}
      <div className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <CreatorAvatar seed={creator.avatarSeed} bgClass={creator.avatarBg} size="lg" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-white">{creator.name}</h1>
                <StatusBadge status={creator.verificationStatus} size="md" />
              </div>
              <p className="text-sm text-zinc-400">
                <span className="text-violet-300 font-medium">{creator.handle}</span> ·{' '}
                {creator.platform} · {creator.niche}
              </p>
              <p className="text-xs text-zinc-300 max-w-2xl leading-relaxed pt-1">
                {creator.bio || (
                  <span className="italic text-amber-300">
                    Bio missing — incomplete profile edge case.
                  </span>
                )}
              </p>
            </div>
          </div>

          {matchInfo && (
            <div className="rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4 shrink-0 space-y-2 min-w-[230px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                  Campaign Fit
                </span>
                <ScorePill score={matchInfo.compositeScore} />
              </div>
              <p className="text-[11px] text-zinc-300 truncate">{activeCampaign.name}</p>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono pt-1 border-t border-white/10">
                <div>
                  <span className="text-zinc-400">Vibe</span>
                  <p className="text-violet-300 font-bold">{matchInfo.vibeScore}%</p>
                </div>
                <div>
                  <span className="text-zinc-400">Aud</span>
                  <p className="text-purple-300 font-bold">{matchInfo.audienceScore}%</p>
                </div>
                <div>
                  <span className="text-zinc-400">Budg</span>
                  <p className="text-emerald-300 font-bold">{matchInfo.budgetScore}%</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Content Tags */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/8">
          <span className="text-[11px] text-zinc-500 mr-1">Tags:</span>
          {creator.contentTags.length === 0 ? (
            <span className="text-xs italic text-amber-300">No content tags provided</span>
          ) : (
            creator.contentTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-violet-500/12 border border-violet-500/25 px-3 py-0.5 text-xs text-violet-200"
              >
                #{tag}
              </span>
            ))
          )}
        </div>
      </div>

      {/* Anomaly Alert if Flagged */}
      {creator.anomalyFlags.length > 0 && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-rose-100">
            <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-rose-200">Unusual Engagement Warning (Simulated)</p>
              <p className="mt-0.5">{creator.anomalyFlags.join(' ')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('brand-anomalies', { creatorId: creator.id })}
            className="rounded-xl border border-rose-500/40 bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-100 shrink-0 cursor-pointer"
          >
            Inspect Anomaly Charts
          </button>
        </div>
      )}

      {/* Creator Edit Mode Form */}
      {isEditing && (
        <form
          onSubmit={handleSave}
          className="bento-card rounded-2xl p-6 border-violet-500/45 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-white/8 pb-3">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-violet-400" />
                Edit Creator Profile & Collaboration Preferences
              </h2>
              <p className="text-xs text-zinc-400">
                Changes persist in local storage and immediately update Round 1 & Round 2 match
                scores.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Content Niche</label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-[#0A0A10] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Estimated Collab Cost (USD)
              </label>
              <input
                type="number"
                min={0}
                value={estimatedCost}
                onChange={(e) => setEstimatedCost(Number(e.target.value))}
                className="w-full rounded-xl border border-white/12 bg-[#0A0A10] px-3.5 py-2.5 font-mono text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Creator Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#0A0A10] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Content Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#0A0A10] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-2">
                Preferred Collaboration Formats
              </label>
              <div className="flex flex-wrap gap-2">
                {(['Paid', 'Barter', 'Co-created Drop'] as CollaborationFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => toggleFormat(fmt)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                      preferredFormats.includes(fmt)
                        ? 'border-emerald-500/60 bg-emerald-500/18 text-emerald-200'
                        : 'border-white/10 bg-[#0A0A10] text-zinc-400'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-2">
                Creative Freedom Preference
              </label>
              <select
                value={creativeFreedom}
                onChange={(e) => setCreativeFreedom(e.target.value as CreativeFreedomLevel)}
                className="w-full rounded-xl border border-white/12 bg-[#0A0A10] px-3 py-2 text-xs text-white"
              >
                <option value="Strict Brand Guidelines">Strict Brand Guidelines</option>
                <option value="Balanced Creative Freedom">Balanced Creative Freedom</option>
                <option value="Full Creative Freedom">Full Creative Freedom</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-2">
                Delivery Turnaround
              </label>
              <select
                value={deliveryDays}
                onChange={(e) => setDeliveryDays(Number(e.target.value) as DeliveryTimeline)}
                className="w-full rounded-xl border border-white/12 bg-[#0A0A10] px-3 py-2 text-xs text-white"
              >
                <option value={3}>3 days</option>
                <option value={7}>7 days</option>
                <option value={14}>14 days</option>
                <option value={30}>30 days</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Save Profile Updates
            </button>
          </div>
        </form>
      )}

      {/* Bento Grid: Metrics, Demographics, Preferences & Past Collabs */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Stats & Growth */}
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="bento-card rounded-2xl p-4">
              <p className="text-xs text-zinc-400">Followers</p>
              <p className="font-mono text-2xl font-bold text-white mt-1">
                {formatNumber(creator.followers)}
              </p>
              <p className="text-[11px] text-violet-300 mt-0.5">
                +{creator.monthlyGrowthRate}% 30d
              </p>
            </div>
            <div className="bento-card rounded-2xl p-4">
              <p className="text-xs text-zinc-400">Engagement Rate</p>
              <p className="font-mono text-2xl font-bold text-emerald-300 mt-1">
                {creator.engagementRate}%
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Synthetic avg</p>
            </div>
            <div className="bento-card rounded-2xl p-4">
              <p className="text-xs text-zinc-400">Est. Rate</p>
              <p className="font-mono text-2xl font-bold text-white mt-1">
                {formatCurrency(creator.estimatedCost)}
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">{creator.deliveryDays}d delivery</p>
            </div>
          </div>

          <div className="bento-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white">6-Month Audience Growth</h2>
            <FollowerGrowthChart
              data={creator.growthHistory}
              isAnomaly={creator.monthlyGrowthRate > 45}
            />
          </div>

          {/* Past Sample Collaborations */}
          <div className="bento-card rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-violet-400" />
              Previous Sample Collaborations
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {creator.pastCollaborations.map((col, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/8 bg-white/[0.02] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-white">{col.brandName}</p>
                    <span className="text-[10px] font-mono text-zinc-500">{col.date}</span>
                  </div>
                  <p className="text-xs text-violet-300">{col.campaignTitle}</p>
                  <p className="text-[11px] text-zinc-400">{col.outcome}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Audience Demographics & Collab Preferences */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bento-card rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-emerald-400" />
              Audience Demographics
            </h2>

            <div className="space-y-2.5">
              {(['13-17', '18-24', '25-34', '35+'] as const).map((age) => {
                const pct = creator.demographics.ageDistribution[age];
                return (
                  <div key={age} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-300">Age {age}</span>
                      <span className="font-mono text-white">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/8 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-white/[0.03] p-3">
                <p className="text-[10px] text-zinc-500 uppercase flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> Top Locations
                </p>
                <p className="mt-1 font-medium text-white">
                  {creator.demographics.primaryLocation}
                </p>
                <p className="text-[11px] text-zinc-400">
                  2nd: {creator.demographics.secondaryLocation}
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.03] p-3">
                <p className="text-[10px] text-zinc-500 uppercase">Gender Split</p>
                <p className="mt-1 text-zinc-200">
                  {creator.demographics.genderSplit.female}% F ·{' '}
                  {creator.demographics.genderSplit.male}% M
                </p>
                <p className="text-[11px] text-zinc-400">
                  {creator.demographics.genderSplit.other}% Non-binary / Other
                </p>
              </div>
            </div>
          </div>

          <div className="bento-card rounded-2xl p-5 space-y-3.5">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-violet-400" />
              Collaboration Preferences
            </h2>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3.5 py-2.5">
                <span className="text-zinc-400">Deal Formats</span>
                <span className="font-semibold text-emerald-300">
                  {creator.preferredFormats.join(', ')}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3.5 py-2.5">
                <span className="text-zinc-400">Creative Freedom</span>
                <span className="font-semibold text-violet-200">{creator.creativeFreedom}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3.5 py-2.5">
                <span className="text-zinc-400">Turnaround</span>
                <span className="font-mono font-semibold text-white">
                  {creator.deliveryDays} days
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
