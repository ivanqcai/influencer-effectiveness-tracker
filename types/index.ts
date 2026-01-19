export interface Influencer {
  id: string;
  name: string;
  platform: 'instagram' | 'youtube' | 'tiktok' | 'twitter' | 'other';
  handle: string;
  utmSource?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  id: string;
  name: string;
  address?: string;
  city: string;
  state?: string;
  country: string;
  createdAt: string;
}

export interface TrafficData {
  influencerId: string;
  locationId?: string;
  date: string;
  sessions: number;
  users: number;
  pageViews: number;
  bounceRate: number;
  avgSessionDuration: number;
  conversions?: number;
  revenue?: number;
  source: string;
}

export interface InfluencerMetrics {
  influencer: Influencer;
  totalSessions: number;
  totalUsers: number;
  totalPageViews: number;
  totalRevenue: number;
  conversionRate: number;
  avgSessionDuration: number;
  locationBreakdown: LocationMetrics[];
  timeSeriesData: TrafficData[];
}

export interface LocationMetrics {
  location: Location;
  sessions: number;
  users: number;
  revenue: number;
  conversions: number;
}

export interface DashboardData {
  overview: {
    totalInfluencers: number;
    totalSessions: number;
    totalRevenue: number;
    avgConversionRate: number;
  };
  influencerMetrics: InfluencerMetrics[];
  topPerformers: InfluencerMetrics[];
  dateRange: {
    start: string;
    end: string;
  };
}
