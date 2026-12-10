import React from 'react';
import { GrowthPoint } from '../types';
import { formatNumber } from '../utils/formatters';

/**
 * Clean interactive-look SVG Line + Area chart for 6-month follower growth
 */
export const FollowerGrowthChart: React.FC<{
  data: GrowthPoint[];
  isAnomaly?: boolean;
}> = ({ data, isAnomaly = false }) => {
  if (!data || data.length === 0) return null;
  const width = 460;
  const height = 180;
  const padX = 42;
  const padY = 22;

  const values = data.map((d) => d.followers);
  const minVal = Math.min(...values) * 0.92;
  const maxVal = Math.max(...values) * 1.05;
  const range = Math.max(1, maxVal - minVal);

  const points = data.map((d, idx) => {
    const x = padX + (idx / Math.max(1, data.length - 1)) * (width - padX * 2);
    const y = height - padY - ((d.followers - minVal) / range) * (height - padY * 2);
    return { x, y, ...d };
  });

  const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`;
  const strokeColor = isAnomaly ? '#FB7185' : '#A855F7';
  const gradId = isAnomaly ? 'growthAreaBad' : 'growthAreaGood';

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.35" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines */}
        {[0, 0.5, 1].map((t, i) => {
          const y = height - padY - t * (height - padY * 2);
          const labelVal = Math.round(minVal + t * range);
          return (
            <g key={i}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="rgba(255,255,255,0.07)"
                strokeDasharray="3 3"
              />
              <text
                x={padX - 8}
                y={y + 3}
                textAnchor="end"
                className="fill-zinc-500 text-[10px] font-mono"
              >
                {formatNumber(labelVal)}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((p, i) => (
          <g key={i}>
            <circle
              cx={p.x}
              cy={p.y}
              r={i === points.length - 1 ? 5 : 3.5}
              fill={isAnomaly && i >= 4 ? '#FB7185' : '#09090D'}
              stroke={strokeColor}
              strokeWidth="2"
            />
            <text
              x={p.x}
              y={height - 4}
              textAnchor="middle"
              className="fill-zinc-400 text-[10px]"
            >
              {p.month}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

/**
 * Engagement Rate vs Healthy Threshold Corridor Chart (0.5% - 25%)
 */
export const EngagementHistoryChart: React.FC<{
  data: GrowthPoint[];
  currentER: number;
}> = ({ data, currentER }) => {
  const width = 460;
  const height = 180;
  const padX = 40;
  const padY = 22;

  const maxDisplay = Math.max(12, Math.min(48, Math.max(currentER * 1.15, ...data.map((d) => d.engagementRate))));

  const toY = (val: number) =>
    height - padY - (Math.min(val, maxDisplay) / maxDisplay) * (height - padY * 2);

  const barWidth = 34;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
        {/* Healthy Corridor reference lines */}
        <line
          x1={padX}
          y1={toY(0.5)}
          x2={width - padX}
          y2={toY(0.5)}
          stroke="#F59E0B"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <text x={width - padX + 4} y={toY(0.5) + 3} className="fill-amber-400 text-[9px] font-mono">
          0.5% min
        </text>

        {maxDisplay >= 24 && (
          <>
            <line
              x1={padX}
              y1={toY(25)}
              x2={width - padX}
              y2={toY(25)}
              stroke="#FB7185"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <text x={width - padX + 4} y={toY(25) + 3} className="fill-rose-400 text-[9px] font-mono">
              25% max
            </text>
          </>
        )}

        {data.map((d, idx) => {
          const xCenter = padX + 24 + (idx / Math.max(1, data.length - 1)) * (width - padX * 2 - 48);
          const yTop = toY(d.engagementRate);
          const barH = Math.max(4, height - padY - yTop);
          const flagged = d.engagementRate < 0.5 || d.engagementRate > 25;

          return (
            <g key={d.month}>
              <rect
                x={xCenter - barWidth / 2}
                y={yTop}
                width={barWidth}
                height={barH}
                rx="6"
                fill={flagged ? '#FB7185' : '#34D399'}
                fillOpacity={flagged ? 0.85 : 0.78}
              />
              <text
                x={xCenter}
                y={yTop - 6}
                textAnchor="middle"
                className="fill-zinc-300 text-[9px] font-mono"
              >
                {d.engagementRate}%
              </text>
              <text
                x={xCenter}
                y={height - 4}
                textAnchor="middle"
                className="fill-zinc-400 text-[10px]"
              >
                {d.month}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/**
 * Score Distribution Bar chart for Brand Overview & Reviewer Dashboard
 */
export const FunnelBarChart: React.FC<{
  stages: Array<{ label: string; count: number; color: string; sub: string }>;
}> = ({ stages }) => {
  const max = Math.max(...stages.map((s) => s.count), 1);

  return (
    <div className="space-y-3.5">
      {stages.map((s) => {
        const pct = Math.max(4, Math.round((s.count / max) * 100));
        return (
          <div key={s.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <div>
                <span className="font-medium text-zinc-200">{s.label}</span>
                <span className="ml-2 text-[11px] text-zinc-500">{s.sub}</span>
              </div>
              <span className="font-mono font-semibold text-white">{s.count}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/6 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${s.color}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
