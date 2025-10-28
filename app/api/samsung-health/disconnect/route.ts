import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { samsungHealthService } from '@/lib/samsung-health';
import User from '@/models/user';
import { connectToDatabase } from '@/lib/mongodb';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const user = await User.findOne({ email: session.user.email });
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Disconnect Samsung Health
    await samsungHealthService.disconnectUser(user._id);

    return NextResponse.json({
      success: true,
      message: 'Samsung Health disconnected successfully',
    });
    
  } catch (error) {
    console.error('Samsung Health disconnect error:', error);
    return NextResponse.json(
      { error: 'Failed to disconnect Samsung Health' },
      { status: 500 }
    );
  }
}