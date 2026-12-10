import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FlaskConical,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo, DemoDisclaimerBanner } from '../components/SharedUI';

export const LandingPage: React.FC = () => {
  const { navigate, quickSwitchRole, creators, top50Matches, round2Evaluation } = useApp();

  const verifiedCount = creators.filter((c) => c.verificationStatus === 'Verified').length;

  return (
    <div className="min-h-screen bg-[#09090D] text-zinc-100 relative overflow-hidden">
      {/* Subtle Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[520px] w-[820px] rounded-full bg-violet-600/14 blur-[140px]" />
        <div className="absolute bottom-0 right-[-10%] h-[420px] w-[520px] rounded-full bg-emerald-500/7 blur-[140px]" />
      </div>

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#09090D]/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-4 flex items-center justify-between">
          <BrandLogo onClick={() => navigate('landing')} />
          <nav className="hidden md:flex items-center gap-7 text-sm text-zinc-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#workflow" className="hover:text-white transition-colors">
              4-Step Pipeline
            </a>
            <button
              type="button"
              onClick={() => quickSwitchRole('reviewer')}
              className="hover:text-emerald-300 transition-colors cursor-pointer"
            >
              Reviewer Audit
            </button>
          </nav>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2 text-xs sm:text-sm font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="rounded-xl bg-violet-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-violet-500 shadow-lg shadow-violet-600/25 transition-all cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 sm:px-8 pt-16 pb-20 lg:pt-24 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1.5 text-xs font-medium text-violet-200">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              Gen Z Creator-Brand Campaign Matcher · Interactive Prototype
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
              Find Creators Who Actually{' '}
              <span className="bg-gradient-to-r from-violet-400 via-purple-300 to-emerald-300 bg-clip-text text-transparent">
                Fit Your Brand.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-400 max-w-2xl leading-relaxed">
              AI-powered creator discovery built around authenticity, audience alignment, and
              creative freedom.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-violet-500 shadow-xl shadow-violet-600/25 transition-all cursor-pointer"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => quickSwitchRole('brand')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-zinc-100 hover:bg-white/[0.08] transition-all cursor-pointer"
              >
                <Compass className="h-4 w-4 text-violet-400" />
                Explore Platform
              </button>
              <button
                type="button"
                onClick={() => quickSwitchRole('reviewer')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-all cursor-pointer"
              >
                <FlaskConical className="h-4 w-4" />
                Open Reviewer Audit
              </button>
            </div>

            {/* Stats Row (Explicitly labeled as Demo Dataset / Workflow Figures) */}
            <div className="pt-4">
              <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold mb-3">
                Demo Dataset & Simulated Workflow Figures
              </p>
              <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-xl">
                <div className="bento-card rounded-2xl p-4">
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-white">
                    {creators.length}+
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">Creator Profiles</p>
                  <p className="mt-0.5 text-[10px] text-violet-300">{verifiedCount} demo verified</p>
                </div>
                <div className="bento-card rounded-2xl p-4">
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-violet-300">
                    Top {top50Matches.length}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">AI Matches</p>
                  <p className="mt-0.5 text-[10px] text-zinc-500">Round 1 TF-IDF rank</p>
                </div>
                <div className="bento-card rounded-2xl p-4">
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-emerald-300">
                    5–10
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">Final Creators</p>
                  <p className="mt-0.5 text-[10px] text-zinc-500">
                    Currently {round2Evaluation.finalRoster.length} in active roster
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Bento Preview Card */}
          <div className="lg:col-span-5">
            <div className="glass-panel rounded-3xl p-5 sm:p-6 shadow-2xl shadow-violet-950/30 space-y-5">
              <div className="flex items-center justify-between border-b border-white/8 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                    Live Match Engine Preview
                  </p>
                  <p className="text-sm font-semibold text-white mt-0.5">
                    ReThread Autumn Streetwear Drop
                  </p>
                </div>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-mono text-emerald-300">
                  45 / 30 / 25 Formula
                </span>
              </div>

              <div className="space-y-3">
                {top50Matches.slice(0, 3).map((m, idx) => (
                  <div
                    key={m.creator.id}
                    className="rounded-2xl border border-white/8 bg-white/[0.03] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-10 w-10 rounded-xl bg-gradient-to-br ${m.creator.avatarBg} flex items-center justify-center text-xs font-bold text-white shrink-0`}
                      >
                        {m.creator.avatarSeed}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-mono text-zinc-500">#{idx + 1}</span>
                          <p className="text-sm font-semibold text-white truncate">
                            {m.creator.name}
                          </p>
                        </div>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {m.creator.handle} · {m.creator.niche}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-sm font-bold text-emerald-300">
                        {m.compositeScore}%
                      </span>
                      <p className="text-[10px] text-zinc-500">
                        {m.creator.preferredFormats[0]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-white/8 bg-[#0B0B11] p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Vibe & Text Similarity (TF-IDF)</span>
                  <span className="font-mono text-violet-300">45% weight</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Audience Demographic Fit</span>
                  <span className="font-mono text-purple-300">30% weight</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Budget Efficiency</span>
                  <span className="font-mono text-emerald-300">25% weight</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => quickSwitchRole('brand')}
                className="w-full rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Launch Interactive Brand Workspace →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Three Key Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 sm:px-8 py-16 border-t border-white/8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
            Core Platform Pillars
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white">
            Built for Authenticity Over Vanity Metrics
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bento-card rounded-2xl p-6 space-y-4">
            <div className="h-11 w-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Verified Creators</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Every brand and creator passes simulated verification checks, surfacing creator deal
              preferences, creative freedom expectations, and verified profile status upfront.
            </p>
          </div>

          <div className="bento-card rounded-2xl p-6 space-y-4">
            <div className="h-11 w-11 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center">
              <Layers className="h-5 w-5 text-violet-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">AI-Powered Matching</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Explainable TF-IDF & cosine similarity scoring combines 45% Vibe Similarity, 30%
              Audience Fit, and 25% Budget Efficiency to rank 150+ profiles down to the Top 50.
            </p>
          </div>

          <div className="bento-card rounded-2xl p-6 space-y-4">
            <div className="h-11 w-11 rounded-xl bg-fuchsia-500/15 border border-fuchsia-500/30 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-fuchsia-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Authentic Engagement</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Automated demo anomaly detection flags suspiciously low (&lt;0.5%), inflated
              (&gt;25%), or inorganic follower growth spikes before you commit campaign budget.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works / 4-Step Workflow */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 sm:px-8 py-16 border-t border-white/8">
        <div id="workflow" className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            How It Works
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white">
            From 150+ Profiles to a Final 5–10 Creator Roster
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              title: 'Brief & Vibe Capture',
              desc: 'Define brand vibe keywords, target Gen Z demographics, max budget, and creative freedom.',
              icon: Sparkles,
            },
            {
              step: '02',
              title: 'Round 1: AI Top 50',
              desc: '150+ synthetic profiles scored with TF-IDF cosine similarity, audience overlap, and budget efficiency.',
              icon: Users,
            },
            {
              step: '03',
              title: 'Anomaly Audit',
              desc: 'Inspect engagement corridors (0.5%–25%) and 6-month follower growth charts to eliminate bot spikes.',
              icon: ShieldCheck,
            },
            {
              step: '04',
              title: 'Round 2: Gen Z Rules',
              desc: 'Filter by Paid/Barter/Co-created Drop, creative freedom, and delivery speed to lock 5–10 creators.',
              icon: SlidersHorizontal,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="bento-card rounded-2xl p-5 space-y-3 relative">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-violet-400">
                    STEP {item.step}
                  </span>
                  <Icon className="h-4 w-4 text-zinc-400" />
                </div>
                <h3 className="text-base font-semibold text-white">{item.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10">
          <DemoDisclaimerBanner />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/8 bg-[#07070A] py-10 px-4 sm:px-8">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <BrandLogo onClick={() => navigate('landing')} />
            <p className="text-xs text-zinc-500 max-w-md">
              VibeCheck Prototype · Built with React, TypeScript, Tailwind CSS & client-side TF-IDF
              matching over 152 synthetic creator profiles.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
            <button
              type="button"
              onClick={() => quickSwitchRole('brand')}
              className="hover:text-white cursor-pointer"
            >
              Brand Demo
            </button>
            <button
              type="button"
              onClick={() => quickSwitchRole('creator')}
              className="hover:text-white cursor-pointer"
            >
              Creator Demo
            </button>
            <button
              type="button"
              onClick={() => quickSwitchRole('reviewer')}
              className="hover:text-white cursor-pointer"
            >
              Reviewer Audit
            </button>
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" /> Prototype Ready
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
