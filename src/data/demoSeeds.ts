import { ActivityEvent, CampaignBrief } from '../types';

export const DEMO_CAMPAIGNS: CampaignBrief[] = [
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

export const INITIAL_ACTIVITY: ActivityEvent[] = [
  {
    id: 'act-1',
    timestamp: 'Just now',
    title: 'Synthetic Creator Corpus Loaded',
    detail: '152 Gen Z & Millennial creator profiles indexed for TF-IDF matching (demo dataset).',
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
