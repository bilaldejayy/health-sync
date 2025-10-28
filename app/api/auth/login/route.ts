import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';
import { verifyPassword } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const { email, password } = await request.json();

    console.log('🔐 Login attempt for email:', email);

    // Validate input
    if (!email || !password) {
      console.log('❌ Missing email or password');
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find user
    const user = await User.findOne({ email });
    console.log('👤 User found:', user ? 'Yes' : 'No');
    
    if (!user) {
      console.log('❌ User not found for email:', email);
      return NextResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    console.log('🔍 User details:', {
      id: user._id,
      email: user.email,
      hasPassword: !!user.password,
      provider: user.provider,
      emailVerified: user.emailVerified
    });

    // Handle password verification for both credential and google users with passwords
    if (user.password) {
      console.log('🔑 Verifying password...');
      const isValidPassword = await verifyPassword(password, user.password);
      console.log('✅ Password valid:', isValidPassword);
      
      if (!isValidPassword) {
        console.log('❌ Invalid password for user:', email);
        return NextResponse.json(
          { message: 'Invalid email or password' },
          { status: 401 }
        );
      }
    } else {
      console.log('❌ No password set for user. Please use Google login or reset password.');
      return NextResponse.json(
        { message: 'Please use Google login or reset your password' },
        { status: 401 }
      );
    }

    // Check if email is verified for credential users
    if (user.provider === 'credentials' && !user.emailVerified) {
      console.log('❌ Email not verified for user:', email);
      return NextResponse.json(
        { message: 'Please verify your email before logging in' },
        { status: 401 }
      );
    }

    console.log('✅ Login successful for user:', email);

    return NextResponse.json(
      { 
        message: 'Login successful', 
        user: { 
          id: user._id, 
          name: user.name, 
          email: user.email,
          emailVerified: user.emailVerified 
        } 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('❌ Login error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}