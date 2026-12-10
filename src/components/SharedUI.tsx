import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { VerificationStatus } from '../types';
import { getStatusBadgeClasses } from '../utils/formatters';
import { ToastMessage } from '../context/AppContext';

export const BrandLogo: React.FC<{ onClick?: () => void; compact?: boolean }> = ({
  onClick,
  compact = false,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-2.5 text-left group focus:outline-none cursor-pointer"
  >
    <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-purple-600 to-fuchsia-600 shadow-lg shadow-violet-600/25 ring-1 ring-white/15 transition-transform group-hover:scale-105">
      <Sparkles className="h-4 w-4 text-white" />
      <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#09090D]" />
    </div>
    {!compact && (
      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-base font-bold tracking-tight text-white">VibeCheck</span>
          <span className="rounded-md bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-300 border border-violet-500/25">
            AI
          </span>
        </div>
        <p className="text-[11px] text-zinc-400 leading-none">Creator-Brand Matcher</p>
      </div>
    )}
  </button>
);

export const StatusBadge: React.FC<{ status: VerificationStatus; size?: 'sm' | 'md' }> = ({
  status,
  size = 'sm',
}) => {
  const Icon =
    status === 'Verified'
      ? CheckCircle2
      : status === 'Unusual Engagement'
        ? ShieldAlert
        : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${getStatusBadgeClasses(
        status
      )} ${size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'}`}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {status}
    </span>
  );
};

export const CreatorAvatar: React.FC<{
  seed: string;
  bgClass: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ seed, bgClass, size = 'md' }) => {
  const dims =
    size === 'sm'
      ? 'h-9 w-9 text-xs'
      : size === 'lg'
        ? 'h-16 w-16 text-xl'
        : 'h-11 w-11 text-sm';

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${bgClass} font-bold text-white shadow-inner ring-1 ring-white/15 ${dims}`}
    >
      {seed.toUpperCase()}
    </div>
  );
};

export const ScorePill: React.FC<{ score: number; label?: string }> = ({ score, label }) => {
  const tone =
    score >= 80
      ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30'
      : score >= 62
        ? 'text-violet-300 bg-violet-500/15 border-violet-500/30'
        : 'text-amber-300 bg-amber-500/15 border-amber-500/30';

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${tone}`}>
      <span className="font-mono text-sm font-bold">{score}%</span>
      {label && <span className="text-[11px] font-medium opacity-85">{label}</span>}
    </div>
  );
};

export const DemoDisclaimerBanner: React.FC<{ text?: string }> = ({ text }) => (
  <div className="flex items-start gap-2.5 rounded-xl border border-violet-500/25 bg-violet-500/8 px-3.5 py-2.5 text-xs text-zinc-300">
    <AlertTriangle className="h-4 w-4 shrink-0 text-violet-400 mt-0.5" />
    <span>
      {text ??
        'Simulated Prototype Notice: Metrics, verification badges, and anomaly checks run locally on a 152-profile synthetic dataset using client-side TF-IDF + cosine similarity. No live social platform APIs are connected.'}
    </span>
  </div>
);

export const ToastContainer: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const ring =
          t.tone === 'success'
            ? 'border-emerald-500/35 bg-[#111917]/95'
            : t.tone === 'warning'
              ? 'border-amber-500/35 bg-[#19150F]/95'
              : 'border-violet-500/35 bg-[#13121E]/95';

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-xl border p-3.5 shadow-2xl backdrop-blur-md ${ring}`}
          >
            <div>
              <p className="text-xs font-semibold text-white">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-[11px] text-zinc-400">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              className="rounded-md p-1 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
