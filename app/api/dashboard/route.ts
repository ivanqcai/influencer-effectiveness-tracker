import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/client';
import { DashboardData, InfluencerMetrics } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const startDate = searchParams.get('startDate') || '30daysAgo';
    const endDate = searchParams.get('endDate') || 'today';

    // Get all influencers with their metrics
    const { data: influencers, error: influencersError } = await supabaseAdmin
      .from('influencers')
      .select(`
        *,
        traffic_data(
          date,
          sessions,
          users,
          page_views,
          bounce_rate,
          avg_session_duration,
          conversions,
          revenue,
          location_id,
          locations(*)
        )
      `);

    if (influencersError) throw influencersError;

    // Calculate metrics for each influencer
    const influencerMetrics: InfluencerMetrics[] = (influencers || []).map((inf: any) => {
      const trafficData = inf.traffic_data || [];

      const totalSessions = trafficData.reduce((sum: number, t: any) => sum + (t.sessions || 0), 0);
      const totalUsers = trafficData.reduce((sum: number, t: any) => sum + (t.users || 0), 0);
      const totalPageViews = trafficData.reduce((sum: number, t: any) => sum + (t.page_views || 0), 0);
      const totalRevenue = trafficData.reduce((sum: number, t: any) => sum + (parseFloat(t.revenue) || 0), 0);
      const totalConversions = trafficData.reduce((sum: number, t: any) => sum + (t.conversions || 0), 0);
      const avgSessionDuration = trafficData.length > 0
        ? trafficData.reduce((sum: number, t: any) => sum + (t.avg_session_duration || 0), 0) / trafficData.length
        : 0;

      // Group by location
      const locationMap = new Map();
      trafficData.forEach((t: any) => {
        if (t.locations) {
          const locId = t.location_id;
          if (!locationMap.has(locId)) {
            locationMap.set(locId, {
              location: t.locations,
              sessions: 0,
              users: 0,
              revenue: 0,
              conversions: 0,
            });
          }
          const loc = locationMap.get(locId);
          loc.sessions += t.sessions || 0;
          loc.users += t.users || 0;
          loc.revenue += parseFloat(t.revenue) || 0;
          loc.conversions += t.conversions || 0;
        }
      });

      return {
        influencer: {
          id: inf.id,
          name: inf.name,
          platform: inf.platform,
          handle: inf.handle,
          utmSource: inf.utm_source,
          createdAt: inf.created_at,
          updatedAt: inf.updated_at,
        },
        totalSessions,
        totalUsers,
        totalPageViews,
        totalRevenue,
        conversionRate: totalSessions > 0 ? (totalConversions / totalSessions) * 100 : 0,
        avgSessionDuration,
        locationBreakdown: Array.from(locationMap.values()),
        timeSeriesData: trafficData.map((t: any) => ({
          influencerId: inf.id,
          locationId: t.location_id,
          date: t.date,
          sessions: t.sessions,
          users: t.users,
          pageViews: t.page_views,
          bounceRate: t.bounce_rate,
          avgSessionDuration: t.avg_session_duration,
          conversions: t.conversions,
          revenue: parseFloat(t.revenue),
          source: inf.utm_source || '',
        })),
      };
    });

    // Calculate overview metrics
    const overview = {
      totalInfluencers: influencers?.length || 0,
      totalSessions: influencerMetrics.reduce((sum, inf) => sum + inf.totalSessions, 0),
      totalRevenue: influencerMetrics.reduce((sum, inf) => sum + inf.totalRevenue, 0),
      avgConversionRate: influencerMetrics.length > 0
        ? influencerMetrics.reduce((sum, inf) => sum + inf.conversionRate, 0) / influencerMetrics.length
        : 0,
    };

    // Get top performers (by revenue)
    const topPerformers = [...influencerMetrics]
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 5);

    const dashboardData: DashboardData = {
      overview,
      influencerMetrics,
      topPerformers,
      dateRange: {
        start: startDate,
        end: endDate,
      },
    };

    return NextResponse.json(dashboardData);
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}
