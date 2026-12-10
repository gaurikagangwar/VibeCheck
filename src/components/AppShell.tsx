import React, { useState } from 'react';
import {
  Activity,
  BookmarkCheck,
  Compass,
  FlaskConical,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  RotateCcw,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageRoute, UserRole } from '../types';
import { BrandLogo, StatusBadge } from './SharedUI';

interface NavItem {
  id: PageRoute;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: string | number;
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    route,
    navigate,
    session,
    quickSwitchRole,
    logout,
    shortlistedIds,
    top50Matches,
    round2Evaluation,
    creators,
    resetDemoState,
    backendConnected,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);

  const anomalyCount = creators.filter((c) => c.verificationStatus === 'Unusual Engagement').length;

  const brandNav: NavItem[] = [
    { id: 'brand-overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'brand-create', label: 'Create Campaign', icon: PlusCircle },
    {
      id: 'brand-discover',
      label: 'Discover Creators',
      icon: Compass,
      badge: top50Matches.length,
    },
    {
      id: 'brand-anomalies',
      label: 'Anomaly Detection',
      icon: ShieldAlert,
      badge: anomalyCount,
    },
    {
      id: 'brand-round2',
      label: 'Gen Z Filter (Round 2)',
      icon: SlidersHorizontal,
      badge: round2Evaluation.finalRoster.length,
    },
    {
      id: 'brand-shortlist',
      label: 'Shortlisted Creators',
      icon: BookmarkCheck,
      badge: shortlistedIds.length,
    },
    { id: 'brand-history', label: 'Campaign History', icon: History },
    { id: 'brand-settings', label: 'Settings', icon: Settings },
  ];

  const creatorNav: NavItem[] = [
    { id: 'creator-profile', label: 'My Creator Profile', icon: UserCheck },
    { id: 'brand-anomalies', label: 'Authenticity Metrics', icon: Activity },
  ];

  const reviewerNav: NavItem[] = [
    { id: 'reviewer', label: 'Evaluation & Audit', icon: FlaskConical },
    { id: 'brand-discover', label: 'AI Top 50 Inspect', icon: Compass },
    { id: 'brand-anomalies', label: 'Anomaly Audit', icon: ShieldAlert },
  ];

  const activeNav =
    session.role === 'creator'
      ? creatorNav
      : session.role === 'reviewer'
        ? reviewerNav
        : brandNav;

  const handleNav = (id: PageRoute) => {
    navigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#09090D] text-zinc-100 flex flex-col lg:flex-row">
      {/* Desktop & Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-68 shrink-0 border-r border-white/8 bg-[#0C0C12]/95 backdrop-blur-xl flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
          <BrandLogo onClick={() => handleNav('landing')} />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Role Identity Card */}
        <div className="p-4 border-b border-white/8">
          <div className="rounded-xl bg-white/[0.03] border border-white/8 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                {session.role} Workspace
              </span>
              <StatusBadge status={session.verificationStatus} />
            </div>
            <div>
              <p className="text-sm font-semibold text-white truncate">{session.displayName}</p>
              <p className="text-[11px] text-zinc-400 truncate">{session.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {activeNav.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-violet-600/20 text-white border border-violet-500/35 shadow-sm shadow-violet-500/10'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${active ? 'text-violet-400' : 'text-zinc-500'}`} />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-mono ${
                      active
                        ? 'bg-violet-500/30 text-violet-200'
                        : 'bg-white/6 text-zinc-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Demo Quick Role Switcher + Reset */}
        <div className="p-3.5 border-t border-white/8 space-y-3">
          <div>
            <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
              Demo Role Switcher
            </p>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/[0.03] p-1 border border-white/8">
              {(['brand', 'creator', 'reviewer'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    quickSwitchRole(r);
                    setMobileOpen(false);
                  }}
                  className={`rounded-lg py-1.5 text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                    session.role === r
                      ? 'bg-violet-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetDemoState}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-2 text-xs text-zinc-300 hover:bg-white/[0.07] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-zinc-400 hover:text-white hover:bg-white/[0.07] cursor-pointer"
              title="Exit to Landing Page"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/65 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-white/8 bg-[#09090D]/85 backdrop-blur-xl px-4 sm:px-7 py-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-zinc-300 hover:bg-white/10"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span
                className={`h-2 w-2 rounded-full ${
                  backendConnected ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span>{backendConnected ? 'PostgreSQL API Connected' : 'Local Fallback (No DB URL)'}</span>
              <span className="hidden sm:inline text-zinc-600">·</span>
              <span className="hidden sm:inline text-zinc-400">
                {creators.length} Creators Indexed
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('reviewer')}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                route === 'reviewer'
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Reviewer Audit
            </button>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/12 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-500/20 cursor-pointer"
            >
              Switch / Auth
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
