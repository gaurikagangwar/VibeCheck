import { Round2MatchResult, VerificationStatus } from '../types';

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getStatusBadgeClasses(status: VerificationStatus): string {
  switch (status) {
    case 'Verified':
      return 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30';
    case 'Unusual Engagement':
      return 'bg-rose-500/12 text-rose-300 border-rose-500/35';
    case 'Pending Verification':
      return 'bg-amber-500/12 text-amber-300 border-amber-500/30';
  }
}

export function exportRosterToCSV(roster: Round2MatchResult[], campaignName: string): void {
  const headers = [
    'Rank',
    'Creator Name',
    'Handle',
    'Platform',
    'Niche',
    'Followers',
    'Engagement Rate (%)',
    'Composite Match Score (%)',
    'Vibe Score (%)',
    'Audience Score (%)',
    'Budget Score (%)',
    'Estimated Cost (USD)',
    'Preferred Formats',
    'Creative Freedom',
    'Delivery Days',
    'Verification Status',
  ];

  const rows = roster.map((r, idx) => [
    idx + 1,
    `"${r.creator.name}"`,
    r.creator.handle,
    r.creator.platform,
    `"${r.creator.niche}"`,
    r.creator.followers,
    r.creator.engagementRate,
    r.compositeScore,
    r.vibeScore,
    r.audienceScore,
    r.budgetScore,
    r.creator.estimatedCost,
    `"${r.creator.preferredFormats.join('; ')}"`,
    `"${r.creator.creativeFreedom}"`,
    r.creator.deliveryDays,
    `"${r.creator.verificationStatus}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = campaignName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.download = `vibecheck-${safeName}-final-roster.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
