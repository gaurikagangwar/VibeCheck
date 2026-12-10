import React, { useState } from 'react';
import { Sparkles, Wand2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AgeGroup,
  CollaborationFormat,
  CreativeFreedomLevel,
  DeliveryTimeline,
  TargetGender,
} from '../types';

const SUGGESTED_VIBES = [
  'sustainable fashion',
  'streetwear',
  'thrifting',
  'upcycled',
  'skincare',
  'clean beauty',
  'glass skin',
  'fitness',
  'hybrid athlete',
  'gaming',
  'desk setup',
  'matcha',
  'study vlog',
  'solo travel',
];

const DEMO_TEMPLATES = [
  {
    label: 'Sustainable Streetwear',
    name: 'NovaThrift Recycled Denim Drop',
    description:
      'Gen Z capsule collection made from 100% upcycled vintage denim. Looking for creators who film authentic fit checks, thrifting hauls, and slow-fashion storytelling.',
    keywords: ['sustainable fashion', 'streetwear', 'thrifting', 'upcycled', 'fit check'],
    age: '18-24' as AgeGroup,
    gender: 'All Genders' as TargetGender,
    location: 'United States',
    budget: 1400,
    format: 'Co-created Drop' as CollaborationFormat,
    freedom: 'Full Creative Freedom' as CreativeFreedomLevel,
    delivery: 14 as DeliveryTimeline,
  },
  {
    label: 'Clean Skincare',
    name: 'KoraBarrier Matcha Gel Cleanser',
    description:
      'Fragrance-free vegan cleanser crafted for sensitive Gen Z skin. Seeking honest AM/PM skincare routines and ingredient deep-dives.',
    keywords: ['skincare', 'clean beauty', 'vegan skincare', 'glass skin', 'routine'],
    age: '18-24' as AgeGroup,
    gender: 'Mostly Female (65%+)' as TargetGender,
    location: 'United States',
    budget: 1100,
    format: 'Paid' as CollaborationFormat,
    freedom: 'Balanced Creative Freedom' as CreativeFreedomLevel,
    delivery: 7 as DeliveryTimeline,
  },
  {
    label: 'Gaming & Tech',
    name: 'KeyPulse 75% Wireless Mechanical Keyboard',
    description:
      'Gasket-mounted aluminum keyboard for cozy desk setups and competitive gaming. Looking for ASMR sound tests and honest desk setup tours.',
    keywords: ['gaming', 'desk setup', 'mechanical keyboards', 'peripherals', 'tech review'],
    age: '18-24' as AgeGroup,
    gender: 'Balanced Gen Z' as TargetGender,
    location: 'United States',
    budget: 1800,
    format: 'Paid' as CollaborationFormat,
    freedom: 'Full Creative Freedom' as CreativeFreedomLevel,
    delivery: 14 as DeliveryTimeline,
  },
];

export const CreateCampaignPage: React.FC = () => {
  const { createAndRunCampaign } = useApp();

  const [name, setName] = useState('AetherWear Circular Streetwear Launch');
  const [description, setDescription] = useState(
    'Launching an organic-cotton boxy tee & upcycled cargo line for Gen Z creatives. Seeking authentic thrift-flip and fit-check storytellers.'
  );
  const [keywords, setKeywords] = useState<string[]>([
    'sustainable fashion',
    'streetwear',
    'thrifting',
    'upcycled',
  ]);
  const [kwInput, setKwInput] = useState('');
  const [targetAgeGroup, setTargetAgeGroup] = useState<AgeGroup | '18-34'>('18-24');
  const [targetGender, setTargetGender] = useState<TargetGender>('All Genders');
  const [targetLocation, setTargetLocation] = useState('United States');
  const [maxBudget, setMaxBudget] = useState(1500);
  const [preferredFormat, setPreferredFormat] = useState<CollaborationFormat>('Co-created Drop');
  const [creativeFreedom, setCreativeFreedom] = useState<CreativeFreedomLevel>(
    'Full Creative Freedom'
  );
  const [deliveryTimeline, setDeliveryTimeline] = useState<DeliveryTimeline>(14);
  const [formError, setFormError] = useState<string | null>(null);

  const addKeyword = (kw: string) => {
    const clean = kw.trim().toLowerCase();
    if (!clean || keywords.includes(clean)) return;
    setKeywords((prev) => [...prev, clean]);
    setKwInput('');
  };

  const removeKeyword = (kw: string) => {
    setKeywords((prev) => prev.filter((k) => k !== kw));
  };

  const applyTemplate = (tpl: (typeof DEMO_TEMPLATES)[number]) => {
    setName(tpl.name);
    setDescription(tpl.description);
    setKeywords(tpl.keywords);
    setTargetAgeGroup(tpl.age);
    setTargetGender(tpl.gender);
    setTargetLocation(tpl.location);
    setMaxBudget(tpl.budget);
    setPreferredFormat(tpl.format);
    setCreativeFreedom(tpl.freedom);
    setDeliveryTimeline(tpl.delivery);
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) {
      setFormError('Please provide both a campaign name and brand/product description.');
      return;
    }
    if (keywords.length === 0) {
      setFormError('Add at least one target niche or vibe keyword for TF-IDF matching.');
      return;
    }
    setFormError(null);
    createAndRunCampaign({
      name: name.trim(),
      description: description.trim(),
      keywords,
      targetAgeGroup,
      targetGender,
      targetLocation,
      maxBudget: Math.max(0, Number(maxBudget) || 0),
      preferredFormat,
      creativeFreedom,
      deliveryTimeline,
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Create Campaign Brief</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Configure vibe keywords, audience demographics, and Gen Z collaboration terms.
          </p>
        </div>

        {/* One-Click Preset Briefs */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-zinc-500 flex items-center gap-1">
            <Wand2 className="h-3.5 w-3.5 text-violet-400" /> Presets:
          </span>
          {DEMO_TEMPLATES.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-violet-500/15 hover:border-violet-500/40 cursor-pointer"
            >
              {tpl.label}
            </button>
          ))}
        </div>
      </div>

      {formError && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/12 px-4 py-3 text-xs text-rose-200">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
        {/* 1 & 2: Name + Description */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              1. Campaign Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Autumn Sustainable Capsule Launch"
              className="w-full rounded-xl border border-white/12 bg-[#0C0C13] px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              2. Brand / Product Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the product, campaign story, aesthetic vibe, and ideal content tone..."
              className="w-full rounded-xl border border-white/12 bg-[#0C0C13] px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>

        {/* 3: Target Niche & Vibe Keywords */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            3. Target Niche & Vibe Keywords (45% TF-IDF Weight)
          </label>
          <div className="flex flex-wrap gap-2">
            {keywords.map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-500/15 px-3 py-1 text-xs font-medium text-violet-200"
              >
                #{kw}
                <button
                  type="button"
                  onClick={() => removeKeyword(kw)}
                  className="hover:text-white cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={kwInput}
              onChange={(e) => setKwInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addKeyword(kwInput);
                }
              }}
              placeholder="Type a vibe keyword (e.g. streetwear, vegan skincare) and press Enter"
              className="flex-1 rounded-xl border border-white/12 bg-[#0C0C13] px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => addKeyword(kwInput)}
              className="rounded-xl border border-white/12 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/[0.12] cursor-pointer"
            >
              Add Tag
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {SUGGESTED_VIBES.filter((s) => !keywords.includes(s)).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addKeyword(s)}
                className="rounded-md border border-white/8 bg-white/[0.02] px-2 py-1 text-[11px] text-zinc-400 hover:text-zinc-100 hover:border-violet-500/30 cursor-pointer"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>

        {/* 4, 5, 6: Audience Demographics */}
        <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t border-white/8">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              4. Target Age Group
            </label>
            <select
              value={targetAgeGroup}
              onChange={(e) => setTargetAgeGroup(e.target.value as AgeGroup | '18-34')}
              className="w-full rounded-xl border border-white/12 bg-[#0C0C13] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="13-17">13-17 (High School Gen Z)</option>
              <option value="18-24">18-24 (College / Core Gen Z)</option>
              <option value="25-34">25-34 (Young Millennials)</option>
              <option value="18-34">18-34 (Broad Gen Z + Millennial)</option>
              <option value="35+">35+</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              5. Target Gender
            </label>
            <select
              value={targetGender}
              onChange={(e) => setTargetGender(e.target.value as TargetGender)}
              className="w-full rounded-xl border border-white/12 bg-[#0C0C13] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="All Genders">All Genders</option>
              <option value="Balanced Gen Z">Balanced Gen Z</option>
              <option value="Mostly Female (65%+)">Mostly Female (65%+)</option>
              <option value="Mostly Male (65%+)">Mostly Male (65%+)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              6. Audience Location
            </label>
            <select
              value={targetLocation}
              onChange={(e) => setTargetLocation(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#0C0C13] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="United States">United States</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="India">India</option>
              <option value="Canada">Canada</option>
              <option value="Europe">Europe</option>
              <option value="Australia">Australia</option>
              <option value="Global / Multi-Region">Global / Multi-Region</option>
            </select>
          </div>
        </div>

        {/* 7, 8, 9, 10: Budget & Gen Z Collaboration Terms */}
        <div className="grid sm:grid-cols-2 gap-5 pt-2 border-t border-white/8">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              7. Maximum Campaign Budget (USD per creator)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={0}
                max={25000}
                step={50}
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                className="w-full rounded-xl border border-white/12 bg-[#0C0C13] px-4 py-2.5 font-mono text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <p className="mt-1 text-[11px] text-zinc-500">
              Set to $0 to test Barter-only / zero-budget edge case handling.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              10. Delivery Timeline
            </label>
            <div className="grid grid-cols-4 gap-2">
              {([3, 7, 14, 30] as DeliveryTimeline[]).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setDeliveryTimeline(days)}
                  className={`rounded-xl border py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                    deliveryTimeline === days
                      ? 'border-violet-500 bg-violet-600/25 text-white'
                      : 'border-white/10 bg-[#0C0C13] text-zinc-400 hover:text-white'
                  }`}
                >
                  {days} days
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              8. Preferred Collaboration Format
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Paid', 'Barter', 'Co-created Drop'] as CollaborationFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setPreferredFormat(fmt)}
                  className={`rounded-xl border py-2.5 px-2 text-xs font-semibold transition-all cursor-pointer ${
                    preferredFormat === fmt
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/10 bg-[#0C0C13] text-zinc-400 hover:text-white'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              9. Creative Freedom
            </label>
            <div className="grid grid-cols-1 gap-2">
              {(
                [
                  'Strict Brand Guidelines',
                  'Balanced Creative Freedom',
                  'Full Creative Freedom',
                ] as CreativeFreedomLevel[]
              ).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setCreativeFreedom(lvl)}
                  className={`rounded-xl border py-2 px-3 text-left text-xs font-medium transition-all cursor-pointer ${
                    creativeFreedom === lvl
                      ? 'border-violet-500/60 bg-violet-500/15 text-violet-200'
                      : 'border-white/10 bg-[#0C0C13] text-zinc-400 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Submit CTA */}
        <div className="pt-4 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-zinc-400">
            Scores 152 synthetic creator profiles with{' '}
            <span className="font-mono text-zinc-200">0.45 Vibe + 0.30 Audience + 0.25 Budget</span>.
          </p>
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-violet-600/30 transition-all cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-emerald-300" />
            Generate AI Matches
          </button>
        </div>
      </form>
    </div>
  );
};
