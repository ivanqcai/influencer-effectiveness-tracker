import { supabaseAdmin } from '@/lib/supabase/client';
import { getInfluencersFromNotion } from '@/lib/notion/client';
import { getTrafficByInfluencer } from '@/lib/analytics/google-analytics';
import { TrafficData } from '@/types';

export async function syncInfluencersFromNotion() {
  try {
    const notionInfluencers = await getInfluencersFromNotion();

    for (const influencer of notionInfluencers) {
      const { error } = await supabaseAdmin
        .from('influencers')
        .upsert(
          {
            name: influencer.name,
            platform: influencer.platform,
            handle: influencer.handle,
            utm_source: influencer.utmSource,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: 'handle',
          }
        );

      if (error) {
        console.error(`Error syncing influencer ${influencer.name}:`, error);
      }
    }

    return { success: true, count: notionInfluencers.length };
  } catch (error) {
    console.error('Error syncing influencers from Notion:', error);
    throw error;
  }
}

export async function syncTrafficDataFromGA(
  startDate: string,
  endDate: string
) {
  try {
    // Get all influencers with UTM sources
    const { data: influencers, error: influencersError } = await supabaseAdmin
      .from('influencers')
      .select('id, utm_source')
      .not('utm_source', 'is', null);

    if (influencersError) throw influencersError;
    if (!influencers || influencers.length === 0) {
      return { success: true, message: 'No influencers with UTM sources found' };
    }

    const utmSources = influencers.map((i) => i.utm_source).filter(Boolean);
    const trafficMap = await getTrafficByInfluencer(
      utmSources as string[],
      startDate,
      endDate
    );

    let recordsInserted = 0;

    for (const influencer of influencers) {
      if (!influencer.utm_source) continue;

      const trafficData = trafficMap.get(influencer.utm_source);
      if (!trafficData) continue;

      // Get locations from Supabase to match with GA city data
      const { data: locations } = await supabaseAdmin
        .from('locations')
        .select('id, city');

      for (const traffic of trafficData) {
        // Try to match location by city
        const location = locations?.find(
          (loc) => loc.city.toLowerCase() === traffic.city?.toLowerCase()
        );

        const { error } = await supabaseAdmin.from('traffic_data').upsert(
          {
            influencer_id: influencer.id,
            location_id: location?.id || null,
            date: traffic.date,
            sessions: traffic.sessions,
            users: traffic.users,
            page_views: traffic.pageViews,
            bounce_rate: traffic.bounceRate,
            avg_session_duration: traffic.avgSessionDuration,
            conversions: traffic.conversions,
            revenue: traffic.revenue,
            source: traffic.source,
          },
          {
            onConflict: 'influencer_id,location_id,date,source',
          }
        );

        if (error) {
          console.error('Error inserting traffic data:', error);
        } else {
          recordsInserted++;
        }
      }
    }

    return { success: true, recordsInserted };
  } catch (error) {
    console.error('Error syncing traffic data from GA:', error);
    throw error;
  }
}

export async function getInfluencerMetrics(
  startDate: string,
  endDate: string
) {
  try {
    const { data, error } = await supabaseAdmin.rpc('get_influencer_metrics', {
      start_date: startDate,
      end_date: endDate,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error getting influencer metrics:', error);
    throw error;
  }
}
