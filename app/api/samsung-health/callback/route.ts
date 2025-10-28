import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { samsungHealthService } from '@/lib/samsung-health';
import User from '@/models/user';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');

    if (error) {
      console.error('Samsung Health OAuth error:', error);
      return NextResponse.redirect(new URL('/dashboard?error=samsung_connection_failed', request.url));
    }

    if (!code) {
      return NextResponse.redirect(new URL('/dashboard?error=invalid_code', request.url));
    }

    // Get tokens from Samsung Health
    const tokenData = await samsungHealthService.getTokens(code);
    
    // Get user profile to verify connection
    const userProfile = await samsungHealthService.getUserProfile(tokenData.access_token);
    
    // Find current user
    const user = await User.findOne({ email: session.user.email });
    
    if (!user) {
      return NextResponse.redirect(new URL('/dashboard?error=user_not_found', request.url));
    }

    // Update user with Samsung Health data
    await samsungHealthService.updateUserConnection(user._id, {
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      tokenExpiry: new Date(Date.now() + tokenData.expires_in * 1000),
      userId: userProfile.userId,
    });

    return NextResponse.redirect(new URL('/dashboard?success=samsung_connected', request.url));
    
  } catch (error) {
    console.error('Samsung Health callback error:', error);
    return NextResponse.redirect(new URL('/dashboard?error=connection_failed', request.url));
  }
}