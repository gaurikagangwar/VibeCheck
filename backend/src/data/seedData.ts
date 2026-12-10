import {
  ActivityEvent,
  AgeGroup,
  CampaignBrief,
  CollaborationFormat,
  CreativeFreedomLevel,
  CreatorProfile,
  DeliveryTimeline,
  GrowthPoint,
  PastCollaboration,
  VerificationStatus,
} from '../types.js';
import { evaluateCreatorAnomalies } from '../engine/matchingEngine.js';

interface NicheBlueprint {
  niche: string;
  tags: string[];
  bios: string[];
  collabs: string[];
  ageBias: Record<AgeGroup, number>;
  avgCostMultiplier: number;
}

const NICHE_BLUEPRINTS: NicheBlueprint[] = [
  {
    niche: 'Sustainable Fashion',
    tags: ['sustainable fashion', 'thrifting', 'upcycled', 'slow fashion', 'vintage', 'eco style', 'capsule wardrobe', 'ethical brands'],
    bios: [
      'Curating circular streetwear, thrift flips, and transparent slow-fashion lookbooks for Gen Z wardrobes.',
      'Turning secondhand finds into runway-ready outfits while breaking down textile sustainability.',
      'Zero-waste styling, ethical brand spotlights, and minimalist capsule wardrobe guides.',
    ],
    collabs: ['Patagonia Worn Wear', 'Reformation', 'Depop', 'Veja', 'Everlane', 'Girlfriend Collective'],
    ageBias: { '13-17': 14, '18-24': 54, '25-34': 26, '35+': 6 },
    avgCostMultiplier: 1.0,
  },
  {
    niche: 'Streetwear & Sneakers',
    tags: ['streetwear', 'sneakers', 'drops', 'fit check', 'oversized', 'urban fashion', 'vintage tees', 'skate'],
    bios: [
      'Daily fit checks, sneaker drop reviews, and underground streetwear lookbooks from NYC & LA.',
      'Documenting indie clothing drops, archival denim, and Gen Z skate culture.',
      'Unboxing limited sneaker collabs and styling boxy silhouettes on a student budget.',
    ],
    collabs: ['New Balance', 'SSENSE', 'StockX', 'Carhartt WIP', 'Vans', 'Palace'],
    ageBias: { '13-17': 22, '18-24': 56, '25-34': 18, '35+': 4 },
    avgCostMultiplier: 1.15,
  },
  {
    niche: 'Clean Skincare & Beauty',
    tags: ['skincare', 'clean beauty', 'glass skin', 'spf', 'vegan skincare', 'routine', 'dermatology', 'minimal makeup'],
    bios: [
      'Ingredient-first skincare reviews, barrier repair routines, and honest fragrance-free product testing.',
      'Testing viral K-beauty serums and affordable drugstore dupes with zero filters.',
      'Acne-safe routines, daily SPF checks, and sustainable refillable beauty hauls.',
    ],
    collabs: ['Summer Fridays', 'Tower 28', 'The Ordinary', 'Youth To The People', 'Glossier', 'Kosas'],
    ageBias: { '13-17': 16, '18-24': 50, '25-34': 28, '35+': 6 },
    avgCostMultiplier: 1.1,
  },
  {
    niche: 'Fitness & Wellness',
    tags: ['fitness', 'hybrid athlete', 'running club', 'pilates', 'gym vlog', 'recovery', 'protein', 'mindfulness'],
    bios: [
      'Hybrid training logs, run club recaps, and realistic post-workout nutrition for busy 20-somethings.',
      'Mat pilates, mobility flows, and mental wellness habits without toxic hustle culture.',
      'Half-marathon prep, functional strength workouts, and honest activewear durability tests.',
    ],
    collabs: ['Gymshark', 'Oura', 'Alo Yoga', 'Hoka', 'LMNT', 'Tracksmith'],
    ageBias: { '13-17': 8, '18-24': 46, '25-34': 38, '35+': 8 },
    avgCostMultiplier: 1.05,
  },
  {
    niche: 'Gaming & Tech',
    tags: ['gaming', 'desk setup', 'mechanical keyboards', 'indie games', 'esports', 'peripherals', 'tech review', 'pc build'],
    bios: [
      'Cozy desk setups, custom mechanical keyboard builds, and honest gaming peripheral benchmarks.',
      'Streaming indie roguelikes, reviewing lightweight mice, and testing budget creator gear.',
      'Minimalist tech EDC, ergonomic gaming rooms, and hardware deep-dives without sponsor fluff.',
    ],
    collabs: ['Logitech G', 'Keychron', 'Razer', 'ASUS ROG', 'SteelSeries', 'Notion'],
    ageBias: { '13-17': 24, '18-24': 52, '25-34': 20, '35+': 4 },
    avgCostMultiplier: 1.2,
  },
  {
    niche: 'Food & Coffee Culture',
    tags: ['matcha', 'specialty coffee', 'budget recipes', 'dorm cooking', 'cafe hopping', 'plant based', 'aesthetic food'],
    bios: [
      'Iced matcha experiments, 15-minute high-protein dorm recipes, and indie cafe tours.',
      'Home espresso dialing, viral pantry snacks, and honest neighborhood food crawls.',
      'Plant-forward comfort meals, sustainable kitchen swaps, and late-night study snacks.',
    ],
    collabs: ['Oatly', 'Chamberlain Coffee', 'Fellow', 'Graza', 'Fly By Jing', 'Blue Bottle'],
    ageBias: { '13-17': 10, '18-24': 48, '25-34': 34, '35+': 8 },
    avgCostMultiplier: 0.95,
  },
  {
    niche: 'College & Productivity',
    tags: ['study vlog', 'productivity', 'campus life', 'notion', 'career', 'budgeting', 'tech apps', 'grad school'],
    bios: [
      'Computer science senior sharing realistic study routines, internship prep, and digital organization.',
      'Aesthetic desk resets, semester budgeting tips, and honest reviews of student productivity tools.',
      'Navigating early-career tech, campus outfits, and burnout-free time blocking.',
    ],
    collabs: ['Notion', 'Grammarly', 'Figma', 'Adobe Express', 'Spotify', 'Paperlike'],
    ageBias: { '13-17': 15, '18-24': 64, '25-34': 18, '35+': 3 },
    avgCostMultiplier: 0.9,
  },
  {
    niche: 'Travel & Outdoors',
    tags: ['solo travel', 'hiking', 'vanlife', 'carry on', 'national parks', 'film photography', 'adventure'],
    bios: [
      'One-bag carry-on packing guides, national park trails, and 35mm travel photo diaries.',
      'Budget rail passes, eco-hostel stays, and outdoor gear field tests across continents.',
      'Weekend micro-adventures, coastal hikes, and candid travel storytelling.',
    ],
    collabs: ['Cotopaxi', 'Peak Design', 'AllTrails', 'Away', 'Arc’teryx', 'Kodak'],
    ageBias: { '13-17': 6, '18-24': 44, '25-34': 40, '35+': 10 },
    avgCostMultiplier: 1.15,
  },
];

const FIRST_NAMES = [
  'Zoe', 'Maya', 'Kai', 'Liam', 'Aria', 'Noah', 'Sora', 'Elena', 'Marcus', 'Chloe',
  'Devon', 'Nadia', 'Jaden', 'Priya', 'Theo', 'Hana', 'Lucas', 'Mila', 'Rohan', 'Tessa',
  'Kieran', 'Aaliyah', 'Ezra', 'Sofia', 'Mateo', 'Ananya', 'Caleb', 'Ivy', 'Tariq', 'Linnea',
  'Samira', 'Cole', 'Yuna', 'Julian', 'Kendra', 'Arjun', 'Bianca', 'Omar', 'Freya', 'Dante',
  'Noor', 'Eli', 'Sienna', 'Malik', 'Clara', 'Jin', 'Rowan', 'Zara', 'Gavin', 'Mira',
];

const LAST_NAMES = [
  'Chen', 'Patel', 'Rivera', 'Brooks', 'Tanaka', 'Okafor', 'Lindqvist', 'Alvarez', 'Kim', 'Bennett',
  'Sharma', 'Morales', 'Nakamura', 'Foster', 'Hassan', 'Kowalski', 'Vance', 'Nguyen', 'Castillo', 'Reese',
  'Kapoor', 'Hayes', 'Park', 'Delgado', 'Sato', 'Mercer', 'Rao', 'Choi', 'Sullivan', 'Bhatia',
];

const LOCATIONS = ['United States', 'United Kingdom', 'India', 'Canada', 'Europe', 'Australia'];
const PLATFORMS: Array<'Instagram' | 'YouTube' | 'TikTok'> = ['Instagram', 'TikTok', 'YouTube'];
const FORMATS: CollaborationFormat[] = ['Paid', 'Barter', 'Co-created Drop'];
const FREEDOMS: CreativeFreedomLevel[] = [
  'Strict Brand Guidelines',
  'Balanced Creative Freedom',
  'Full Creative Freedom',
];
const DELIVERIES: DeliveryTimeline[] = [3, 7, 14, 30];
const AVATAR_GRADIENTS = [
  'from-violet-600 to-fuchsia-600',
  'from-purple-600 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-fuchsia-600 to-pink-600',
  'from-indigo-500 to-violet-600',
  'from-amber-500 to-orange-600',
  'from-violet-500 to-emerald-500',
  'from-rose-500 to-purple-600',
];

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildGrowthHistory(
  currentFollowers: number,
  currentER: number,
  monthlyGrowthRate: number,
  anomalyType: 'none' | 'low-er' | 'high-er' | 'spike',
  rand: () => number
): GrowthPoint[] {
  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const points: GrowthPoint[] = [];

  if (anomalyType === 'spike') {
    const base = Math.round(currentFollowers / (1 + monthlyGrowthRate / 100) / 1.15);
    for (let i = 0; i < 6; i++) {
      const factor = i < 4 ? 0.96 + i * 0.015 : i === 4 ? 1.05 : 1 + monthlyGrowthRate / 100;
      const followers = i === 5 ? currentFollowers : Math.round(base * factor);
      const er = i === 5 ? currentER : Number((currentER * (0.85 + rand() * 0.35)).toFixed(2));
      points.push({ month: months[i], followers, engagementRate: er });
    }
    return points;
  }

  let running = Math.round(currentFollowers / Math.pow(1 + Math.max(monthlyGrowthRate, 1) / 100, 5));
  for (let i = 0; i < 6; i++) {
    const followers = i === 5 ? currentFollowers : Math.round(running);
    const er = i === 5 ? currentER : Number(Math.max(0.1, currentER + (rand() - 0.5) * 0.6).toFixed(2));
    points.push({ month: months[i], followers, engagementRate: er });
    running *= 1 + (Math.max(1.5, monthlyGrowthRate) + (rand() - 0.4) * 2) / 100;
  }
  return points;
}

export function generateSeedCreators(): CreatorProfile[] {
  const rand = mulberry32(20261210);
  const creators: CreatorProfile[] = [];

  for (let i = 0; i < 152; i++) {
    const blueprint = NICHE_BLUEPRINTS[i % NICHE_BLUEPRINTS.length];
    const firstName = FIRST_NAMES[(i * 7 + Math.floor(rand() * 10)) % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(i * 5 + Math.floor(rand() * 8)) % LAST_NAMES.length];
    const fullName = `${firstName} ${lastName}`;
    const handle = `@${firstName.toLowerCase()}.${blueprint.tags[0].split(' ')[0]}${i > 40 ? i : ''}`;
    const platform = PLATFORMS[i % PLATFORMS.length];

    const tierRoll = rand();
    let followers: number;
    if (tierRoll < 0.48) followers = Math.round((14000 + rand() * 68000) / 100) * 100;
    else if (tierRoll < 0.85) followers = Math.round((85000 + rand() * 240000) / 500) * 500;
    else followers = Math.round((340000 + rand() * 620000) / 1000) * 1000;

    let anomalyType: 'none' | 'low-er' | 'high-er' | 'spike' = 'none';
    if (i === 12 || i === 39 || i === 84 || i === 128) anomalyType = 'low-er';
    else if (i === 17 || i === 53 || i === 96 || i === 134) anomalyType = 'high-er';
    else if (i === 23 || i === 67 || i === 109 || i === 142) anomalyType = 'spike';

    let engagementRate = Number((2.2 + rand() * 6.8).toFixed(2));
    let monthlyGrowthRate = Number((2.5 + rand() * 14).toFixed(1));

    if (anomalyType === 'low-er') {
      engagementRate = Number((0.18 + rand() * 0.28).toFixed(2));
      monthlyGrowthRate = Number((0.4 + rand() * 2.1).toFixed(1));
    } else if (anomalyType === 'high-er') {
      engagementRate = Number((26.5 + rand() * 16.5).toFixed(1));
      monthlyGrowthRate = Number((12 + rand() * 18).toFixed(1));
    } else if (anomalyType === 'spike') {
      engagementRate = Number((1.9 + rand() * 3.1).toFixed(2));
      monthlyGrowthRate = Number((54 + rand() * 62).toFixed(1));
    }

    const baseStatus: VerificationStatus =
      i % 19 === 0 && anomalyType === 'none' ? 'Pending Verification' : 'Verified';
    const evaluated = evaluateCreatorAnomalies(engagementRate, monthlyGrowthRate, baseStatus);

    const contentTags = [...blueprint.tags].sort(() => rand() - 0.5).slice(0, 4 + (i % 2));
    if (i % 3 === 0) contentTags.push('gen z');
    if (i % 4 === 0) contentTags.push('storytelling');

    const primaryLocation = LOCATIONS[i % LOCATIONS.length];
    const secondaryLocation = LOCATIONS[(i + 2) % LOCATIONS.length];
    const a13 = Math.max(4, Math.min(35, blueprint.ageBias['13-17'] + Math.round((rand() - 0.5) * 8)));
    const a18 = Math.max(25, Math.min(72, blueprint.ageBias['18-24'] + Math.round((rand() - 0.5) * 10)));
    const a25 = Math.max(10, Math.min(48, blueprint.ageBias['25-34'] + Math.round((rand() - 0.5) * 8)));
    const rawSum = a13 + a18 + a25;
    const scale = rawSum > 95 ? 94 / rawSum : 1;
    const final13 = Math.round(a13 * scale);
    const final18 = Math.round(a18 * scale);
    const final25 = Math.round(a25 * scale);
    const final35 = Math.max(2, 100 - (final13 + final18 + final25));

    const femalePct =
      blueprint.niche.includes('Skincare') || blueprint.niche.includes('Fashion')
        ? Math.round(62 + rand() * 18)
        : blueprint.niche.includes('Gaming')
          ? Math.round(28 + rand() * 20)
          : Math.round(42 + rand() * 22);
    const otherPct = 3 + Math.round(rand() * 4);
    const malePct = Math.max(5, 100 - femalePct - otherPct);

    const baseRate = (followers / 1000) * (7.5 + rand() * 5.5) * blueprint.avgCostMultiplier;
    const estimatedCost = Math.max(150, Math.min(6500, Math.round(baseRate / 25) * 25));

    const primaryFormat = FORMATS[i % FORMATS.length];
    const preferredFormats: CollaborationFormat[] = [primaryFormat];
    if (i % 2 === 0) {
      const secondaryFormat = FORMATS[(i + 1) % FORMATS.length];
      if (!preferredFormats.includes(secondaryFormat)) preferredFormats.push(secondaryFormat);
    }
    if (estimatedCost <= 450 && !preferredFormats.includes('Barter')) preferredFormats.push('Barter');

    const pastCollaborations: PastCollaboration[] = [
      {
        brandName: blueprint.collabs[i % blueprint.collabs.length],
        campaignTitle: `${contentTags[0]} Launch Series`,
        format: primaryFormat,
        date: 'Oct 2026',
        outcome: `${(1.8 + rand() * 2.9).toFixed(1)}x engagement lift · ${18 + Math.round(rand() * 45)}k organic views`,
      },
      {
        brandName: blueprint.collabs[(i + 2) % blueprint.collabs.length],
        campaignTitle: 'Creator Capsule Edit',
        format: preferredFormats[preferredFormats.length - 1],
        date: 'Aug 2026',
        outcome: `${(3.1 + rand() * 3.2).toFixed(1)}% CTR · 94% positive comment sentiment`,
      },
    ];

    const isMissingProfileCase = i === 148 || i === 149;

    creators.push({
      id: `creator-${String(i + 1).padStart(3, '0')}`,
      name: fullName,
      handle,
      platform,
      avatarSeed: `${firstName[0]}${lastName[0]}`,
      avatarBg: AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length],
      bio: isMissingProfileCase ? '' : blueprint.bios[i % blueprint.bios.length],
      niche: blueprint.niche,
      contentTags: isMissingProfileCase ? [] : contentTags,
      followers,
      engagementRate,
      monthlyGrowthRate,
      growthHistory: buildGrowthHistory(followers, engagementRate, monthlyGrowthRate, anomalyType, rand),
      demographics: {
        ageDistribution: { '13-17': final13, '18-24': final18, '25-34': final25, '35+': final35 },
        primaryLocation,
        secondaryLocation,
        genderSplit: { female: femalePct, male: malePct, other: otherPct },
      },
      estimatedCost: primaryFormat === 'Barter' && i % 5 === 0 ? 180 : estimatedCost,
      preferredFormats,
      creativeFreedom: FREEDOMS[i % FREEDOMS.length],
      deliveryDays: DELIVERIES[i % DELIVERIES.length],
      verificationStatus: evaluated.status,
      anomalyFlags: evaluated.flags,
      pastCollaborations,
      isBotFlagged: anomalyType === 'spike' && (i === 23 || i === 109),
      hasMissingFields: isMissingProfileCase,
    });
  }

  return creators;
}

export const SEED_CAMPAIGNS: CampaignBrief[] = [
  {
    id: 'camp-sustainable-drop',
    name: 'ReThread Autumn Streetwear Drop',
    description:
      'Launching our upcycled organic-cotton hoodie and vintage-inspired utility capsule for Gen Z shoppers who care about slow fashion, thrift culture, and authentic fit-check storytelling.',
    keywords: ['sustainable fashion', 'streetwear', 'thrifting', 'upcycled', 'fit check', 'slow fashion'],
    targetAgeGroup: '18-24',
    targetGender: 'All Genders',
    targetLocation: 'United States',
    maxBudget: 1500,
    preferredFormat: 'Co-created Drop',
    creativeFreedom: 'Full Creative Freedom',
    deliveryTimeline: 14,
    createdAt: '2026-12-08T10:30:00Z',
    status: 'Active',
  },
  {
    id: 'camp-glass-spf',
    name: 'DewLab Daily Barrier SPF Launch',
    description:
      'Clean vegan gel sunscreen designed for acne-prone skin with zero white cast. Seeking skincare creators for honest GRWM routines and ingredient breakdowns.',
    keywords: ['skincare', 'clean beauty', 'spf', 'glass skin', 'vegan skincare', 'routine'],
    targetAgeGroup: '18-24',
    targetGender: 'Mostly Female (65%+)',
    targetLocation: 'United States',
    maxBudget: 1200,
    preferredFormat: 'Paid',
    creativeFreedom: 'Balanced Creative Freedom',
    deliveryTimeline: 7,
    createdAt: '2026-12-04T15:15:00Z',
    status: 'Completed',
  },
];

export const SEED_ACTIVITY: ActivityEvent[] = [
  {
    id: 'act-1',
    timestamp: 'Just now',
    title: 'PostgreSQL Synthetic Corpus Seeded',
    detail: '152 Gen Z & Millennial creator profiles stored in PostgreSQL for TF-IDF matching.',
    type: 'match',
  },
  {
    id: 'act-2',
    timestamp: '12 mins ago',
    title: 'Engagement Anomaly Scan Completed',
    detail: 'Flagged 12 profiles exceeding demo thresholds (<0.5% ER, >25% ER, or >45% 30d growth spike).',
    type: 'anomaly',
  },
  {
    id: 'act-3',
    timestamp: '2 hours ago',
    title: 'Campaign Created: ReThread Autumn Streetwear Drop',
    detail: 'Budget cap $1,500 · Co-created Drop · Full Creative Freedom.',
    type: 'campaign',
  },
];
