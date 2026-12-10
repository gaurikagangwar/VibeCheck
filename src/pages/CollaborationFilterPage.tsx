import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Save,
  SlidersHorizontal,
  Sparkles,
  User,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CollaborationFormat,
  CreativeFreedomLevel,
  DeliveryTimeline,
} from '../types';
import { CreatorAvatar, ScorePill, StatusBadge } from '../components/SharedUI';
import { exportRosterToCSV, formatCurrency, formatNumber } from '../utils/formatters';

export const CollaborationFilterPage: React.FC = () => {
  const {
    activeCampaign,
    top50Matches,
    round2Rules,
    setRound2Rules,
    applyRound2Rules,
    round2Evaluation,
    saveFinalRosterToCampaign,
    navigate,
  } = useApp();

  const { evaluated, finalRoster } = round2Evaluation;

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    applyRound2Rules(round2Rules);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-300">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            ROUND 2: GEN Z COLLABORATION FILTER
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Collaboration Rules & Final Roster
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Narrow Round 1 Top {top50Matches.length} AI matches using deal format, creative freedom,
            delivery turnaround, and budget rules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={saveFinalRosterToCampaign}
            disabled={finalRoster.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-40 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            Save Final Roster
          </button>
          <button
            type="button"
            onClick={() => exportRosterToCSV(finalRoster, activeCampaign.name)}
            disabled={finalRoster.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export Roster CSV
          </button>
        </div>
      </div>

      {/* Transition Funnel Banner */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-2.5">
            <p className="text-[10px] uppercase tracking-wider text-violet-300">Round 1 Input</p>
            <p className="font-mono text-sm font-bold text-white">
              Top {top50Matches.length} AI Matches
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-violet-400" />
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5">
            <p className="text-[10px] uppercase tracking-wider text-zinc-400">Strict Rules</p>
            <p className="text-xs font-semibold text-zinc-100">
              {round2Rules.format} · {round2Rules.creativeFreedom} · ≤{round2Rules.maxDeliveryDays}d
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-emerald-400" />
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5">
            <p className="text-[10px] uppercase tracking-wider text-emerald-300">
              Final Roster (Target 5–10)
            </p>
            <p className="font-mono text-sm font-bold text-emerald-200">
              {finalRoster.length} Creators Selected
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('reviewer')}
          className="text-xs font-semibold text-violet-300 hover:text-white cursor-pointer"
        >
          Compare in Reviewer Dashboard →
        </button>
      </div>

      {/* Main Layout: Left Rules Panel + Right Final Roster */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Rule Controls */}
        <form
          onSubmit={handleApply}
          className="lg:col-span-4 bento-card rounded-2xl p-5 space-y-5 self-start"
        >
          <h2 className="text-base font-semibold text-white border-b border-white/8 pb-3">
            Gen Z Collaboration Constraints
          </h2>

          {/* 1. Deal Format */}
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-2">
              1. Deal Format
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['Any', 'Paid', 'Barter', 'Co-created Drop'] as Array<CollaborationFormat | 'Any'>).map(
                (fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setRound2Rules((r) => ({ ...r, format: fmt }))}
                    className={`rounded-xl border py-2 px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                      round2Rules.format === fmt
                        ? 'border-violet-500 bg-violet-600/25 text-white'
                        : 'border-white/10 bg-[#0B0B11] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {fmt}
                  </button>
                )
              )}
            </div>
          </div>

          {/* 2. Creative Freedom */}
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-2">
              2. Creative Freedom Preference
            </label>
            <select
              value={round2Rules.creativeFreedom}
              onChange={(e) =>
                setRound2Rules((r) => ({
                  ...r,
                  creativeFreedom: e.target.value as CreativeFreedomLevel | 'Any',
                }))
              }
              className="w-full rounded-xl border border-white/12 bg-[#0B0B11] px-3.5 py-2.5 text-xs text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="Any">Any Creative Freedom Level</option>
              <option value="Strict Brand Guidelines">Strict Brand Guidelines</option>
              <option value="Balanced Creative Freedom">Balanced Creative Freedom</option>
              <option value="Full Creative Freedom">Full Creative Freedom</option>
            </select>
          </div>

          {/* 3. Delivery Timeline */}
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-2">
              3. Max Delivery Turnaround
            </label>
            <div className="grid grid-cols-4 gap-2">
              {([3, 7, 14, 30] as DeliveryTimeline[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setRound2Rules((r) => ({ ...r, maxDeliveryDays: d }))}
                  className={`rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                    round2Rules.maxDeliveryDays === d
                      ? 'border-emerald-500/60 bg-emerald-500/18 text-emerald-200'
                      : 'border-white/10 bg-[#0B0B11] text-zinc-400 hover:text-white'
                  }`}
                >
                  ≤ {d}d
                </button>
              ))}
            </div>
          </div>

          {/* 4. Budget Cap */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label className="font-medium text-zinc-300">4. Budget Cap (USD)</label>
              <span className="font-mono font-bold text-violet-300">
                {formatCurrency(round2Rules.maxBudget)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={6000}
              step={100}
              value={round2Rules.maxBudget}
              onChange={(e) =>
                setRound2Rules((r) => ({ ...r, maxBudget: Number(e.target.value) }))
              }
              className="w-full accent-violet-500"
            />
          </div>

          {/* Safety Toggles */}
          <div className="space-y-2 pt-2 border-t border-white/8">
            <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={round2Rules.excludeUnusualEngagement}
                onChange={(e) =>
                  setRound2Rules((r) => ({ ...r, excludeUnusualEngagement: e.target.checked }))
                }
                className="rounded border-white/20 bg-[#0B0B11] text-violet-600"
              />
              Exclude "Unusual Engagement" flagged accounts
            </label>
            <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={round2Rules.excludePendingVerification}
                onChange={(e) =>
                  setRound2Rules((r) => ({
                    ...r,
                    excludePendingVerification: e.target.checked,
                  }))
                }
                className="rounded border-white/20 bg-[#0B0B11] text-violet-600"
              />
              Exclude "Pending Verification" accounts
            </label>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-600 hover:from-violet-500 hover:to-emerald-500 px-4 py-3 text-xs font-bold text-white shadow-lg shadow-violet-600/20 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            Apply Collaboration Rules
          </button>
        </form>

        {/* Final Roster Results */}
        <div className="lg:col-span-8 space-y-4">
          {finalRoster.length === 0 ? (
            <div className="bento-card rounded-2xl p-10 text-center space-y-3">
              <XCircle className="h-10 w-10 text-amber-400 mx-auto" />
              <h3 className="text-lg font-bold text-white">
                0 Creators Passed All Strict Collaboration Rules
              </h3>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">
                Your combined constraints ({round2Rules.format}, {round2Rules.creativeFreedom}, ≤
                {round2Rules.maxDeliveryDays}d, {formatCurrency(round2Rules.maxBudget)} cap) filtered
                out all Top 50 candidates. Relax one constraint to restore a 5–10 creator roster.
              </p>
              <button
                type="button"
                onClick={() =>
                  applyRound2Rules({
                    format: 'Any',
                    creativeFreedom: 'Any',
                    maxDeliveryDays: 30,
                    maxBudget: Math.max(2500, activeCampaign.maxBudget),
                    excludeUnusualEngagement: true,
                    excludePendingVerification: false,
                  })
                }
                className="rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
              >
                Relax Constraints to Optimal Range
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">
                  Final Campaign Roster ({finalRoster.length} Creators)
                </h2>
                {finalRoster.length < 5 && (
                  <span className="text-[11px] text-amber-300">
                    Tip: Relax delivery or freedom slightly to reach 5–10 creators.
                  </span>
                )}
              </div>

              <div className="space-y-3">
                {finalRoster.map((item, idx) => (
                  <div
                    key={item.creator.id}
                    className="bento-card rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="font-mono text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 rounded-lg h-7 w-7 flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <CreatorAvatar
                        seed={item.creator.avatarSeed}
                        bgClass={item.creator.avatarBg}
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-white">{item.creator.name}</h3>
                          <StatusBadge status={item.creator.verificationStatus} />
                        </div>
                        <p className="text-xs text-zinc-400">
                          {item.creator.handle} · {item.creator.niche} ·{' '}
                          {formatNumber(item.creator.followers)} followers
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/12 border border-emerald-500/25 px-2 py-0.5 text-[10px] text-emerald-200">
                            <CheckCircle2 className="h-3 w-3" />
                            Format: {item.creator.preferredFormats.join(' / ')}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-violet-500/12 border border-violet-500/25 px-2 py-0.5 text-[10px] text-violet-200">
                            <CheckCircle2 className="h-3 w-3" />
                            {item.creator.creativeFreedom}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-white/6 px-2 py-0.5 text-[10px] text-zinc-200">
                            Delivery: {item.creator.deliveryDays}d ≤ {round2Rules.maxDeliveryDays}d
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:flex-col md:items-end gap-2 shrink-0 border-t md:border-t-0 border-white/8 pt-3 md:pt-0">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-white">
                          {formatCurrency(item.creator.estimatedCost)}
                        </span>
                        <ScorePill score={item.compositeScore} />
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('creator-profile', { creatorId: item.creator.id })}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-violet-300 hover:text-white cursor-pointer"
                      >
                        <User className="h-3.5 w-3.5" />
                        Inspect Profile
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Rejected / Filtered-Out Summary Table */}
          <div className="bento-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-200">
              Top 50 Rule Compatibility Breakdown ({evaluated.filter((e) => !e.passedAllRules).length}{' '}
              filtered out)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/8 text-zinc-500">
                    <th className="pb-2 font-medium">Creator</th>
                    <th className="pb-2 font-medium">Match</th>
                    <th className="pb-2 font-medium">Format</th>
                    <th className="pb-2 font-medium">Freedom</th>
                    <th className="pb-2 font-medium">Delivery</th>
                    <th className="pb-2 font-medium">Budget</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {evaluated
                    .filter((e) => !e.passedAllRules)
                    .slice(0, 8)
                    .map((item) => (
                      <tr key={item.creator.id} className="text-zinc-300">
                        <td className="py-2 font-medium text-white">{item.creator.name}</td>
                        <td className="py-2 font-mono">{item.compositeScore}%</td>
                        <td className="py-2">
                          {item.formatCompatible ? (
                            <span className="text-emerald-400">Pass</span>
                          ) : (
                            <span className="text-rose-400">Mismatch</span>
                          )}
                        </td>
                        <td className="py-2">
                          {item.freedomCompatible ? (
                            <span className="text-emerald-400">Pass</span>
                          ) : (
                            <span className="text-rose-400">Mismatch</span>
                          )}
                        </td>
                        <td className="py-2">
                          {item.deliveryCompatible ? (
                            <span className="text-emerald-400">{item.creator.deliveryDays}d</span>
                          ) : (
                            <span className="text-rose-400">{item.creator.deliveryDays}d (Slow)</span>
                          )}
                        </td>
                        <td className="py-2">
                          {item.budgetCompatible ? (
                            <span className="text-emerald-400">
                              {formatCurrency(item.creator.estimatedCost)}
                            </span>
                          ) : (
                            <span className="text-rose-400">
                              {formatCurrency(item.creator.estimatedCost)} (Over)
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
