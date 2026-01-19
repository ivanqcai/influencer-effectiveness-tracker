import { NextRequest, NextResponse } from 'next/server';
import { syncInfluencersFromNotion, syncTrafficDataFromGA } from '@/lib/services/data-sync';

export async function POST(request: NextRequest) {
  try {
    const { startDate, endDate } = await request.json();

    // Validate dates
    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'startDate and endDate are required' },
        { status: 400 }
      );
    }

    // Sync influencers from Notion
    const influencersResult = await syncInfluencersFromNotion();

    // Sync traffic data from Google Analytics
    const trafficResult = await syncTrafficDataFromGA(startDate, endDate);

    return NextResponse.json({
      success: true,
      influencers: influencersResult,
      traffic: trafficResult,
    });
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json(
      { error: 'Failed to sync data', details: error },
      { status: 500 }
    );
  }
}
