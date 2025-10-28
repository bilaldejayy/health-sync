import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import HealthData from '@/models/HealthData';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const dataType = searchParams.get('type');
    const days = parseInt(searchParams.get('days') || '7');

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Build query - only get data for current user
    const query: any = {
      timestamp: { $gte: startDate, $lte: endDate },
    };

    // If specific data type requested
    if (dataType) {
      query.dataType = dataType;
    }

    // Get health data for current user only
    const healthData = await HealthData.find(query)
      .sort({ timestamp: -1 })
      .limit(1000); // Limit for performance

    return NextResponse.json({
      success: true,
      data: healthData,
      count: healthData.length,
    });
    
  } catch (error) {
    console.error('Health data fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch health data' },
      { status: 500 }
    );
  }
}