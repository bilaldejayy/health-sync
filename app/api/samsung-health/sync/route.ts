import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { samsungHealthService } from '@/lib/samsung-health';
import User from '@/models/user';
import HealthData from '@/models/HealthData';
import { connectToDatabase } from '@/lib/mongodb';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    // Find user with Samsung Health connection
    const user = await User.findOne({ email: session.user.email });
    
    if (!user || !user.samsungHealth?.isConnected) {
      return NextResponse.json({ error: 'Samsung Health not connected' }, { status: 400 });
    }

    // Check if token needs refresh
    let accessToken = user.samsungHealth.accessToken;
    if (new Date() > new Date(user.samsungHealth.tokenExpiry)) {
      const newTokens = await samsungHealthService.refreshTokens(user.samsungHealth.refreshToken);
      accessToken = newTokens.access_token;
      
      // Update user with new tokens
      await samsungHealthService.updateUserConnection(user._id, {
        accessToken: newTokens.access_token,
        refreshToken: newTokens.refresh_token,
        tokenExpiry: new Date(Date.now() + newTokens.expires_in * 1000),
      });
    }

    // Calculate date range (last 7 days)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    const dateFormat = (date: Date) => date.toISOString().split('T')[0];

    // Sync different types of health data
    const dataTypes = ['heart_rate', 'steps', 'sleep', 'calories'];
    let syncedDataCount = 0;

    for (const dataType of dataTypes) {
      try {
        const healthData = await samsungHealthService.getHealthData(
          accessToken,
          dataType,
          dateFormat(startDate),
          dateFormat(endDate)
        );

        // Process and store health data
        if (healthData && healthData.data) {
          for (const item of healthData.data) {
            await HealthData.findOneAndUpdate(
              {
                userId: user._id,
                dataType,
                timestamp: new Date(item.dateTime),
              },
              {
                userId: user._id,
                dataType,
                value: item.value,
                unit: item.unit,
                timestamp: new Date(item.dateTime),
                source: 'samsung_watch',
              },
              { upsert: true, new: true }
            );
          }
          syncedDataCount += healthData.data.length;
        }
      } catch (error) {
        console.error(`Error syncing ${dataType}:`, error);
        // Continue with other data types
      }
    }

    // Update last synced time
    await User.findByIdAndUpdate(user._id, {
      'samsungHealth.lastSynced': new Date(),
    });

    return NextResponse.json({
      success: true,
      message: `Successfully synced ${syncedDataCount} health data points`,
      syncedCount: syncedDataCount,
    });
    
  } catch (error) {
    console.error('Samsung Health sync error:', error);
    return NextResponse.json(
      { error: 'Failed to sync health data' },
      { status: 500 }
    );
  }
}