import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { samsungHealthService } from '@/lib/samsung-health';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Generate state parameter for security
    const state = Math.random().toString(36).substring(2);
    
    const authUrl = samsungHealthService.getAuthorizationUrl(state);
    
    // Store state in session or database for validation
    // For now, we'll return it to the client
    return NextResponse.json({ 
      authUrl,
      state 
    });
    
  } catch (error) {
    console.error('Samsung Health connect error:', error);
    return NextResponse.json(
      { error: 'Failed to initiate Samsung Health connection' },
      { status: 500 }
    );
  }
}