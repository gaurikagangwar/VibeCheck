import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  FlaskConical,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AgeGroup, UserRole } from '../types';
import { BrandLogo, DemoDisclaimerBanner, StatusBadge } from '../components/SharedUI';

export const AuthPage: React.FC = () => {
  const { navigate, loginAsRole, quickSwitchRole, creators } = useApp();
  const [selectedRole, setSelectedRole] = useState<UserRole>('brand');

  // Brand form state
  const [companyName, setCompanyName] = useState('AetherWear Co.');
  const [businessEmail, setBusinessEmail] = useState('maya@aetherwear.io');
  const [website, setWebsite] = useState('https://aetherwear.io');

  // Creator form state
  const [handle, setHandle] = useState(creators[0]?.handle ?? '@zoe.sustainable');
  const [platform, setPlatform] = useState<'Instagram' | 'YouTube' | 'TikTok'>('Instagram');
  const [followers, setFollowers] = useState(String(creators[0]?.followers ?? 68400));
  const [engagementRate, setEngagementRate] = useState(String(creators[0]?.engagementRate ?? 5.4));
  const [niche, setNiche] = useState(creators[0]?.niche ?? 'Sustainable Fashion');
  const [primaryAge, setPrimaryAge] = useState<AgeGroup>('18-24');
  const [primaryLocation, setPrimaryLocation] = useState('United States');

  // Reviewer form state
  const [reviewerName, setReviewerName] = useState('Dr. Arjun Mehta');
  const [reviewerOrg, setReviewerOrg] = useState('University Capstone Evaluation Panel');

  // Simulated verification status preview
  const isCorporateEmail =
    businessEmail.includes('@') &&
    !['gmail.com', 'yahoo.com', 'hotmail.com'].some((free) =>
      businessEmail.toLowerCase().endsWith(free)
    ) &&
    website.trim().startsWith('http');

  const brandStatus = isCorporateEmail ? 'Verified' : 'Pending Verification';

  const erNum = Number(engagementRate) || 0;
  const creatorHandleOk = handle.trim().startsWith('@') && handle.trim().length >= 3;
  const creatorErHealthy = erNum >= 0.5 && erNum <= 25;
  const creatorStatus =
    creatorHandleOk && creatorErHealthy ? 'Verified' : 'Pending Verification';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole === 'brand') {
      loginAsRole({
        isAuthenticated: true,
        role: 'brand',
        displayName: companyName.trim() || 'Demo Brand',
        email: businessEmail.trim() || 'team@brand.demo',
        verificationStatus: brandStatus,
        verificationNotes:
          brandStatus === 'Verified'
            ? 'Simulated business domain check passed (corporate domain + HTTPS website).'
            : 'Simulated check flagged free/unmatched email domain as Pending Verification.',
        brandDetails: {
          companyName: companyName.trim() || 'Demo Brand',
          businessEmail: businessEmail.trim(),
          website: website.trim(),
        },
      });
    } else if (selectedRole === 'creator') {
      const matchedCreator = creators.find(
        (c) => c.handle.toLowerCase() === handle.trim().toLowerCase()
      );
      const targetId = matchedCreator?.id ?? creators[0].id;
      loginAsRole({
        isAuthenticated: true,
        role: 'creator',
        displayName: matchedCreator?.name ?? handle.replace('@', ''),
        email: `${handle.replace('@', '')}@creator.demo`,
        verificationStatus: creatorStatus,
        verificationNotes:
          creatorStatus === 'Verified'
            ? 'Simulated handle format & engagement bounds (0.5%–25%) passed. Not a live social API check.'
            : 'Simulated check placed profile in Pending Verification due to handle or engagement range.',
        creatorDetails: {
          creatorId: targetId,
          handle,
          platform,
          followers: Number(followers) || 25000,
          engagementRate: erNum,
          niche,
          primaryAge,
          primaryLocation,
        },
      });
    } else {
      loginAsRole({
        isAuthenticated: true,
        role: 'reviewer',
        displayName: reviewerName.trim() || 'Capstone Reviewer',
        email: 'reviewer@vibecheck.demo',
        verificationStatus: 'Verified',
        verificationNotes: 'Simulated Reviewer/Admin evaluation access granted.',
        reviewerDetails: {
          evaluatorTitle: 'Evaluator / Admin',
          organization: reviewerOrg.trim() || 'Evaluation Panel',
        },
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#09090D] text-zinc-100 px-4 py-8 sm:px-8 flex flex-col justify-center">
      <div className="mx-auto max-w-5xl w-full space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo onClick={() => navigate('landing')} />
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </button>
        </div>

        <DemoDisclaimerBanner text="Simulated Authentication & Verification: No real Instagram, YouTube, or email verification APIs are connected. Status badges reflect local simulated checks." />

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Role Selection Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bento-card rounded-2xl p-5 space-y-4">
              <div>
                <h1 className="text-xl font-bold text-white">Choose Your Role</h1>
                <p className="text-xs text-zinc-400 mt-1">
                  Select a persona to enter the simulated prototype or use 1-click demo access.
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    role: 'brand' as UserRole,
                    title: 'Continue as Brand',
                    desc: 'Create campaigns, run 150 → 50 AI matching, inspect anomalies & filter roster.',
                    icon: Building2,
                    accent: 'text-violet-400',
                  },
                  {
                    role: 'creator' as UserRole,
                    title: 'Continue as Creator',
                    desc: 'Verify profile details, view audience stats, and customize deal preferences.',
                    icon: UserCheck,
                    accent: 'text-emerald-400',
                  },
                  {
                    role: 'reviewer' as UserRole,
                    title: 'Continue as Reviewer',
                    desc: 'Audit AI matches vs manual baseline, rate accuracy, and run edge-case tests.',
                    icon: FlaskConical,
                    accent: 'text-fuchsia-400',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = selectedRole === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => setSelectedRole(item.role)}
                      className={`w-full text-left rounded-xl border p-4 transition-all cursor-pointer ${
                        active
                          ? 'border-violet-500/60 bg-violet-500/12 shadow-lg shadow-violet-950/30'
                          : 'border-white/8 bg-white/[0.02] hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2.5 text-sm font-semibold text-white">
                          <Icon className={`h-4 w-4 ${item.accent}`} />
                          {item.title}
                        </span>
                        {active && (
                          <span className="h-2 w-2 rounded-full bg-violet-400" />
                        )}
                      </div>
                      <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                        {item.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-white/8 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  1-Click Demo Credentials
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => quickSwitchRole('brand')}
                    className="rounded-lg border border-white/10 bg-white/[0.04] py-2 text-xs font-medium text-zinc-200 hover:bg-violet-600/25 hover:border-violet-500/40 cursor-pointer"
                  >
                    Demo Brand
                  </button>
                  <button
                    type="button"
                    onClick={() => quickSwitchRole('creator')}
                    className="rounded-lg border border-white/10 bg-white/[0.04] py-2 text-xs font-medium text-zinc-200 hover:bg-emerald-600/25 hover:border-emerald-500/40 cursor-pointer"
                  >
                    Demo Creator
                  </button>
                  <button
                    type="button"
                    onClick={() => quickSwitchRole('reviewer')}
                    className="rounded-lg border border-white/10 bg-white/[0.04] py-2 text-xs font-medium text-zinc-200 hover:bg-fuchsia-600/25 hover:border-fuchsia-500/40 cursor-pointer"
                  >
                    Demo Reviewer
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Role Verification Form */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white capitalize">
                    {selectedRole} Verification & Sign In
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Simulated credential check · instant local session
                  </p>
                </div>
                {selectedRole === 'brand' && <StatusBadge status={brandStatus} size="md" />}
                {selectedRole === 'creator' && <StatusBadge status={creatorStatus} size="md" />}
                {selectedRole === 'reviewer' && <StatusBadge status="Verified" size="md" />}
              </div>

              {selectedRole === 'brand' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Company Name
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. AetherWear Co."
                      className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Business Email / Domain
                      </label>
                      <input
                        type="email"
                        required
                        value={businessEmail}
                        onChange={(e) => setBusinessEmail(e.target.value)}
                        placeholder="maya@company.io"
                        className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Business Website
                      </label>
                      <input
                        type="url"
                        required
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://company.io"
                        className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3.5 text-xs text-zinc-400 flex items-start gap-2.5">
                    {brandStatus === 'Verified' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Clock className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    )}
                    <span>
                      {brandStatus === 'Verified'
                        ? 'Simulated Check: Corporate email domain and HTTPS website validated locally.'
                        : 'Simulated Check: Free webmail domains (e.g. gmail.com) show Pending Verification status.'}
                    </span>
                  </div>
                </div>
              )}

              {selectedRole === 'creator' && (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Instagram / YouTube / TikTok Handle
                      </label>
                      <input
                        type="text"
                        required
                        value={handle}
                        onChange={(e) => setHandle(e.target.value)}
                        placeholder="@zoe.sustainable"
                        className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Primary Platform
                      </label>
                      <select
                        value={platform}
                        onChange={(e) =>
                          setPlatform(e.target.value as 'Instagram' | 'YouTube' | 'TikTok')
                        }
                        className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                      >
                        <option value="Instagram">Instagram</option>
                        <option value="TikTok">TikTok</option>
                        <option value="YouTube">YouTube</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Follower Count
                      </label>
                      <input
                        type="number"
                        min={500}
                        required
                        value={followers}
                        onChange={(e) => setFollowers(e.target.value)}
                        className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Engagement Rate (%)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min={0.1}
                        max={60}
                        required
                        value={engagementRate}
                        onChange={(e) => setEngagementRate(e.target.value)}
                        className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Content Niche
                      </label>
                      <input
                        type="text"
                        required
                        value={niche}
                        onChange={(e) => setNiche(e.target.value)}
                        className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Primary Audience Age
                      </label>
                      <select
                        value={primaryAge}
                        onChange={(e) => setPrimaryAge(e.target.value as AgeGroup)}
                        className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                      >
                        <option value="13-17">13-17</option>
                        <option value="18-24">18-24</option>
                        <option value="25-34">25-34</option>
                        <option value="35+">35+</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Primary Audience Location
                      </label>
                      <select
                        value={primaryLocation}
                        onChange={(e) => setPrimaryLocation(e.target.value)}
                        className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                      >
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="India">India</option>
                        <option value="Canada">Canada</option>
                        <option value="Europe">Europe</option>
                      </select>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3.5 text-xs text-zinc-400 flex items-start gap-2.5">
                    {creatorStatus === 'Verified' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    )}
                    <span>
                      Simulated Check (no live social platform API): Verifies `@handle` format and
                      engagement rate within 0.5%–25% healthy demo bounds.
                    </span>
                  </div>
                </div>
              )}

              {selectedRole === 'reviewer' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Evaluator / Admin Name
                    </label>
                    <input
                      type="text"
                      required
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Evaluation Panel / Institution
                    </label>
                    <input
                      type="text"
                      required
                      value={reviewerOrg}
                      onChange={(e) => setReviewerOrg(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#0D0D14] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                    />
                  </div>
                  <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3.5 text-xs text-zinc-400">
                    Reviewer mode unlocks the AI vs. Manual Baseline comparison dashboard, Good/Poor
                    match rating controls, overlap analytics, and edge-case stress testing.
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                Enter {selectedRole === 'brand' ? 'Brand Workspace' : selectedRole === 'creator' ? 'Creator Studio' : 'Reviewer Dashboard'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
