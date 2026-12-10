export type UserRole = 'brand' | 'creator' | 'reviewer';

export type VerificationStatus = 'Verified' | 'Unusual Engagement' | 'Pending Verification';

export type CollaborationFormat = 'Paid' | 'Barter' | 'Co-created Drop';

export type CreativeFreedomLevel =
  | 'Strict Brand Guidelines'
  | 'Balanced Creative Freedom'
  | 'Full Creative Freedom';

export type DeliveryTimeline = 3 | 7 | 14 | 30;

export type AgeGroup = '13-17' | '18-24' | '25-34' | '35+';

export type TargetGender =
  | 'All Genders'
  | 'Mostly Female (65%+)'
  | 'Mostly Male (65%+)'
  | 'Balanced Gen Z';

export type PageRoute =
  | 'landing'
  | 'auth'
  | 'brand-overview'
  | 'brand-create'
  | 'brand-discover'
  | 'brand-shortlist'
  | 'brand-anomalies'
  | 'brand-round2'
  | 'brand-history'
  | 'brand-settings'
  | 'creator-profile'
  | 'reviewer';

export interface AudienceDemographics {
  ageDistribution: Record<AgeGroup, number>; // sums to 100
  primaryLocation: string;
  secondaryLocation: string;
  genderSplit: {
    female: number;
    male: number;
    other: number;
  };
}

export interface PastCollaboration {
  brandName: string;
  campaignTitle: string;
  format: CollaborationFormat;
  date: string;
  outcome: string;
}

export interface GrowthPoint {
  month: string;
  followers: number;
  engagementRate: number;
}

export interface CreatorProfile {
  id: string;
  name: string;
  handle: string;
  platform: 'Instagram' | 'YouTube' | 'TikTok';
  avatarSeed: string;
  avatarBg: string;
  bio: string;
  niche: string;
  contentTags: string[];
  followers: number;
  engagementRate: number; // percentage, e.g. 4.8
  monthlyGrowthRate: number; // 30-day % change
  growthHistory: GrowthPoint[];
  demographics: AudienceDemographics;
  estimatedCost: number; // USD
  preferredFormats: CollaborationFormat[];
  creativeFreedom: CreativeFreedomLevel;
  deliveryDays: DeliveryTimeline;
  verificationStatus: VerificationStatus;
  anomalyFlags: string[];
  pastCollaborations: PastCollaboration[];
  isBotFlagged?: boolean;
  hasMissingFields?: boolean;
}

export interface CampaignBrief {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  targetAgeGroup: AgeGroup | '18-34';
  targetGender: TargetGender;
  targetLocation: string;
  maxBudget: number;
  preferredFormat: CollaborationFormat;
  creativeFreedom: CreativeFreedomLevel;
  deliveryTimeline: DeliveryTimeline;
  createdAt: string;
  status: 'Active' | 'Completed' | 'Draft';
  savedFinalRosterIds?: string[];
}

export interface MatchExplanation {
  matchedKeywords: string[];
  summary: string;
  vibeNotes: string;
  audienceNotes: string;
  budgetNotes: string;
}

export interface CreatorMatchResult {
  creator: CreatorProfile;
  compositeScore: number; // 0-100
  vibeScore: number; // 0-100 (45% weight)
  audienceScore: number; // 0-100 (30% weight)
  budgetScore: number; // 0-100 (25% weight)
  rank: number;
  explanation: MatchExplanation;
}

export interface CollaborationRuleFilters {
  format: CollaborationFormat | 'Any';
  creativeFreedom: CreativeFreedomLevel | 'Any';
  maxDeliveryDays: DeliveryTimeline;
  maxBudget: number;
  excludeUnusualEngagement: boolean;
  excludePendingVerification: boolean;
}

export interface Round2MatchResult extends CreatorMatchResult {
  formatCompatible: boolean;
  freedomCompatible: boolean;
  deliveryCompatible: boolean;
  budgetCompatible: boolean;
  passedAllRules: boolean;
}

export interface AuthSession {
  isAuthenticated: boolean;
  role: UserRole;
  displayName: string;
  email: string;
  verificationStatus: 'Verified' | 'Pending Verification';
  verificationNotes: string;
  brandDetails?: {
    companyName: string;
    businessEmail: string;
    website: string;
  };
  creatorDetails?: {
    creatorId: string;
    handle: string;
    platform: 'Instagram' | 'YouTube' | 'TikTok';
    followers: number;
    engagementRate: number;
    niche: string;
    primaryAge: AgeGroup;
    primaryLocation: string;
  };
  reviewerDetails?: {
    evaluatorTitle: string;
    organization: string;
  };
}

export type ReviewerRating = 'good' | 'poor';

export interface ActivityEvent {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
  type: 'campaign' | 'match' | 'shortlist' | 'anomaly' | 'filter' | 'review';
}
