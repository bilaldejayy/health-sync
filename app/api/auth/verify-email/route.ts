import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    console.log('🔐 Email verification attempt with token:', token);
    console.log('🔍 Token length:', token?.length);

    if (!token) {
      console.log('❌ No token provided');
      return NextResponse.json(
        { message: 'Verification token is required' },
        { status: 400 }
      );
    }

    // First, let's check if ANY user has this token (for debugging)
    const anyUserWithToken = await User.findOne({ verificationToken: token });
    console.log('🔍 Any user with this token:', anyUserWithToken ? 'Yes' : 'No');
    
    if (anyUserWithToken) {
      console.log('👤 User found with token:', {
        email: anyUserWithToken.email,
        emailVerified: anyUserWithToken.emailVerified,
        token: anyUserWithToken.verificationToken
      });
    }

    // Find user with this verification token (unverified)
    const user = await User.findOne({ 
      verificationToken: token,
      emailVerified: false 
    });

    console.log('👤 Unverified user found for verification:', user ? 'Yes' : 'No');
    
    if (user) {
      console.log('✅ Found unverified user:', user.email);
    }

    if (!user) {
      console.log('❌ No unverified user found with this token');
      
      // Check if user might already be verified
      const alreadyVerifiedUser = await User.findOne({ verificationToken: token });
      if (alreadyVerifiedUser && alreadyVerifiedUser.emailVerified) {
        console.log('ℹ️ User already verified:', alreadyVerifiedUser.email);
        return NextResponse.json(
          { message: 'Email already verified. You can now log in.' },
          { status: 400 }
        );
      }
      
      // For debugging: show all users with verification tokens
      console.log('🔍 Debug: Checking all users with verification tokens...');
      const allUsersWithTokens = await User.find({ 
        verificationToken: { $exists: true, $ne: null } 
      });
      
      console.log(`📊 Found ${allUsersWithTokens.length} users with tokens:`);
      allUsersWithTokens.forEach(u => {
        console.log(`   - ${u.email}: verified=${u.emailVerified}, token=${u.verificationToken?.substring(0, 20)}...`);
      });

      return NextResponse.json(
        { message: 'The verification link is invalid or has expired. Please try signing up again.' },
        { status: 400 }
      );
    }

    console.log('✅ Verifying user:', user.email);

    // Verify the user's email
    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      {
        emailVerified: true,
        verificationToken: null, // Clear the token after verification
      },
      { new: true } // Return the updated document
    );

    console.log('✅ Email verified successfully for:', updatedUser.email);
    console.log('🔍 After update - emailVerified:', updatedUser.emailVerified);
    console.log('🔍 After update - verificationToken:', updatedUser.verificationToken);

    return NextResponse.json(
      { message: 'Email verified successfully! You can now log in.' },
      { status: 200 }
    );

  } catch (error) {
    console.error('❌ Email verification error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}