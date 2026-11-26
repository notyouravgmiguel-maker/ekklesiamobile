export type ThemeMode = 'light' | 'dark' | 'system';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl: string;
  memberCode: string; // e.g. EKK-20418
  envelopeNumber: string; // e.g. ENV-0842
  dateOfBirth: string;
  gender: 'Female' | 'Male' | 'Other';
  address: string;
  weddingAnniversary?: string;
  campusId: string;
  campusName: string;
  isVisitor: boolean;
  isRegistered: boolean;
  biometricsEnabled: boolean;
  pinEnabled: boolean;
  appPin?: string;
  stats: {
    sundaysAttended: number;
    totalGivenNaira: number;
    activeGroups: number;
  };
}

export interface Sermon {
  id: string;
  title: string;
  preacher: string;
  date: string;
  durationMinutes: number;
  durationSeconds?: number;
  series: string;
  scripture: string;
  audioUrl: string;
  audioAsset?: number;
  thumbnailUrl: string;
  summary: string;
  outline: string[];
  isFeatured?: boolean;
  isDownloaded?: boolean;
  isFavorite?: boolean;
  playProgressSeconds?: number;
}

export interface ChurchEvent {
  id: string;
  title: string;
  category: 'Service' | 'Fellowship' | 'Youth' | 'Outreach' | 'Special';
  dateStr: string; // e.g. "Friday, 13 November"
  timeStr: string; // e.g. "7:00 PM"
  location: string;
  eventDate?: string;
  imageUrl: string;
  description: string;
  rsvpStatus: 'going' | 'maybe' | 'none';
  reminderSet: boolean;
}

export interface BulletinItem {
  id: string;
  dateStr: string;
  theme: string;
  memoryVerse: {
    text: string;
    reference: string;
  };
  pastoralWord: string;
  orderOfService: {
    time: string;
    activity: string;
    leader: string;
  }[];
  announcements: string[];
  prayerPoints: string[];
  sermonOutline: {
    title: string;
    points: string[];
  };
}

export type GivingFund = 
  | 'Tithe'
  | 'Offering'
  | 'Building Fund'
  | 'First Fruits'
  | 'Special Seed'
  | 'Thanksgiving'
  | 'Pledge Payment';

export interface GivingTransaction {
  id: string;
  reference: string; // e.g. EKK-TX-892410
  fund: GivingFund;
  amount: number;
  date: string;
  status: 'Successful' | 'Pending' | 'Failed';
  paymentMethod: string;
  provider: 'Paystack' | 'Flutterwave' | 'Bank Transfer';
  donorName: string;
  receiptNumber: string;
}

export interface RecurringGift {
  id: string;
  fund: GivingFund;
  amount: number;
  frequency: 'Weekly' | 'Monthly' | 'Bi-Weekly';
  nextDate: string;
  status: 'Active' | 'Paused';
}

export interface CheckInRecord {
  id: string;
  serviceName: string;
  date: string;
  time: string;
  venue: string;
  codeUsed: string;
  status: 'Confirmed';
}

export interface PrayerRequest {
  id: string;
  title: string;
  details: string;
  dateSubmitted: string;
  isAnonymous: boolean;
  isConfidential: boolean;
  prayedCount: number;
  hasPastorPrayed: boolean;
}

export interface FamilyMember {
  id: string;
  fullName: string;
  relationship: 'Spouse' | 'Child' | 'Parent' | 'Sibling';
  ageGroup: 'Adult' | 'Youth' | 'Child';
  avatarUrl: string;
  checkInSecurityCode?: string;
}

export interface CellGroup {
  id: string;
  name: string;
  leaderName: string;
  phone: string;
  meetingTime: string;
  address: string;
  neighborhood: string;
  memberCount: number;
}

export interface ServingDuty {
  id: string;
  department: string;
  role: string;
  dateStr: string;
  timeStr: string;
  service: string;
  status: 'Confirmed' | 'Pending' | 'Swap Requested';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  group: 'Today' | 'Yesterday' | 'Earlier';
  type: 'announcement' | 'giving' | 'event' | 'duty' | 'sermon' | 'prayer';
  isRead: boolean;
}

export interface DailyDevotion {
  id: string;
  date: string; // YYYY-MM-DD
  dateFormatted: string; // e.g. "Sunday, 8 November 2026"
  title: string;
  scriptureRef: string; // e.g. "Psalm 5:12"
  scriptureText: string;
  message: string;
  prayer: string;
  thoughtOfDay: string;
  confession: string;
  aiInsights?: string;
  status: 'published' | 'draft';
}

export interface ChurchSettings {
  churchName: string;
  churchFullName: string;
  appName: string;
  currency: string;
  logoUrl?: string;
  appPinEnabled: boolean;
  welcomeMessage: string;
  tagline: string;
}


