export type PlanTier = 'FREE' | 'PRO' | 'BUSINESS';
export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
export type RegistrationStatus = 'CONFIRMED' | 'PAYMENT_PENDING' | 'CANCELLED';
export type ActivitySource = 'DASHBOARD' | 'MCP' | 'PUBLIC';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: PlanTier;
  contactEmail?: string | null;
  contactPhone?: string | null;
  website?: string | null;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'OWNER' | 'ORGANIZER';
  organization: Organization;
}

export interface EventSession {
  id: string;
  eventId: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  speaker: string;
  sortOrder: number;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  registrationDeadline: string;
  capacity: number;
  registrationFeeInr: number;
  bannerUrl?: string | null;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
  activeRegistrationsCount: number;
  remainingSeats?: number;
  publicUrl: string;
  _count?: {
    sessions?: number;
    registrations?: number;
  };
  sessions?: EventSession[];
  registrations?: RegistrationItem[];
  organization?: Organization;
}

export interface RegistrationItem {
  id: string;
  eventId: string;
  participantName: string;
  participantEmail: string;
  participantPhone?: string | null;
  affiliation?: string | null;
  status: RegistrationStatus;
  paymentNote?: string | null;
  registeredAt: string;
  cancelledAt?: string | null;
  event?: {
    id: string;
    title: string;
    slug: string;
    registrationFeeInr: number;
    capacity: number;
  };
}

export interface ActivityLogItem {
  id: string;
  source: ActivitySource;
  action: string;
  summary: string;
  createdAt: string;
  event?: {
    id: string;
    title: string;
    slug: string;
  } | null;
  user?: {
    id: string;
    name: string;
  } | null;
}

export interface DashboardOverview {
  stats: {
    totalEvents: number;
    publishedEvents: number;
    draftEvents: number;
    totalRegistrations: number;
    confirmedRegistrations: number;
    paymentPendingRegistrations: number;
    cancelledRegistrations: number;
    totalCapacity: number;
    overallUtilizationPercent: number;
  };
  upcomingEvents: Array<{
    id: string;
    title: string;
    slug: string;
    category: string;
    eventDate: string;
    venue: string;
    status: EventStatus;
    capacity: number;
    activeRegistrations: number;
    registrationFeeInr: number;
  }>;
  eventPerformance: Array<{
    id: string;
    title: string;
    status: EventStatus;
    capacity: number;
    activeRegistrations: number;
    utilizationPercent: number;
    pendingFeeInr: number;
    verifiedFeeInr: number;
  }>;
  recentActivity: ActivityLogItem[];
}

export interface EventAnalytics {
  eventId: string;
  title: string;
  status: EventStatus;
  capacity: number;
  activeRegistrations: number;
  confirmedRegistrations: number;
  paymentPendingRegistrations: number;
  cancelledRegistrations: number;
  remainingSeats: number;
  utilizationPercent: number;
  sessionsCount: number;
  registrationFeeInr: number;
  expectedOfflineCollectionInr: number;
  verifiedCollectionInr: number;
  pendingCollectionInr: number;
  dailyRegistrations: Array<{ date: string; count: number }>;
}

export interface McpTokenRecord {
  id: string;
  name: string;
  tokenPrefix: string;
  lastUsedAt?: string | null;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}
