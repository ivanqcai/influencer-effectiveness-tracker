import { BetaAnalyticsDataClient } from '@google-analytics/data';
import { google } from 'googleapis';

const credentials = {
  client_email: process.env.GOOGLE_CLIENT_EMAIL,
  private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};

const propertyId = process.env.GOOGLE_ANALYTICS_PROPERTY_ID!;

// Initialize the Analytics Data API client
const analyticsDataClient = new BetaAnalyticsDataClient({
  credentials,
});

export interface GATrafficData {
  date: string;
  source: string;
  medium: string;
  campaign: string;
  sessions: number;
  users: number;
  pageViews: number;
  bounceRate: number;
  avgSessionDuration: number;
  conversions: number;
  revenue: number;
  city?: string;
  country?: string;
}

export async function getTrafficBySource(
  startDate: string,
  endDate: string,
  utmSource?: string
): Promise<GATrafficData[]> {
  try {
    const [response] = await analyticsDataClient.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [
        {
          startDate,
          endDate,
        },
      ],
      dimensions: [
        { name: 'date' },
        { name: 'sessionSource' },
        { name: 'sessionMedium' },
        { name: 'sessionCampaignName' },
        { name: 'city' },
        { name: 'country' },
      ],
      metrics: [
        { name: 'sessions' },
        { name: 'totalUsers' },
        { name: 'screenPageViews' },
        { name: 'bounceRate' },
        { name: 'averageSessionDuration' },
        { name: 'conversions' },
        { name: 'totalRevenue' },
      ],
      dimensionFilter: utmSource
        ? {
            filter: {
              fieldName: 'sessionSource',
              stringFilter: {
                matchType: 'EXACT',
                value: utmSource,
              },
            },
          }
        : undefined,
    });

    const data: GATrafficData[] = [];

    if (response.rows) {
      for (const row of response.rows) {
        const dimensionValues = row.dimensionValues || [];
        const metricValues = row.metricValues || [];

        data.push({
          date: dimensionValues[0]?.value || '',
          source: dimensionValues[1]?.value || '',
          medium: dimensionValues[2]?.value || '',
          campaign: dimensionValues[3]?.value || '',
          city: dimensionValues[4]?.value || '',
          country: dimensionValues[5]?.value || '',
          sessions: parseInt(metricValues[0]?.value || '0'),
          users: parseInt(metricValues[1]?.value || '0'),
          pageViews: parseInt(metricValues[2]?.value || '0'),
          bounceRate: parseFloat(metricValues[3]?.value || '0'),
          avgSessionDuration: parseFloat(metricValues[4]?.value || '0'),
          conversions: parseInt(metricValues[5]?.value || '0'),
          revenue: parseFloat(metricValues[6]?.value || '0'),
        });
      }
    }

    return data;
  } catch (error) {
    console.error('Error fetching Google Analytics data:', error);
    throw error;
  }
}

export async function getTrafficByInfluencer(
  influencerUtmSources: string[],
  startDate: string,
  endDate: string
): Promise<Map<string, GATrafficData[]>> {
  const trafficMap = new Map<string, GATrafficData[]>();

  for (const utmSource of influencerUtmSources) {
    const data = await getTrafficBySource(startDate, endDate, utmSource);
    trafficMap.set(utmSource, data);
  }

  return trafficMap;
}
