import nodemailer from 'nodemailer';

// Create transporter with Gmail
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, ''), // Remove any spaces
    },
  });
};

export async function sendVerificationEmail(email: string, token: string): Promise<boolean> {
  // For development, always log the verification link
  const verificationUrl = `${process.env.NEXTAUTH_URL}/auth/verify-email?token=${token}`;
  
  console.log('🔗 Verification URL for development:', verificationUrl);
  console.log('📧 Email would be sent to:', email);
  console.log('🔐 Token:', token);

  // If no email credentials, just log and return true for development
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    console.log('🚨 Email credentials not configured. Skipping actual email send.');
    console.log('📋 For production, configure GMAIL_USER and GMAIL_APP_PASSWORD in .env.local');
    return true;
  }

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Verify your Health Sync account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #ff6b6b;">Welcome to Health Sync!</h1>
        <p>Thank you for registering. Please verify your email address by clicking the button below:</p>
        <a href="${verificationUrl}" 
           style="background: #ff6b6b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0;">
          Verify Email
        </a>
        <p>Or copy and paste this link in your browser:</p>
        <p style="word-break: break-all; background: #f5f5f5; padding: 10px; border-radius: 5px;">${verificationUrl}</p>
        <p style="color: #666; font-size: 14px;">This link will expire in 24 hours.</p>
        <hr style="margin: 20px 0;">
        <p style="color: #999; font-size: 12px;">If you didn't create this account, please ignore this email.</p>
      </div>
    `,
  };

  try {
    const transporter = createTransporter();
    
    // Verify transporter configuration
    await transporter.verify();
    console.log('✅ Email transporter is ready');
    
    // Send email
    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Verification email sent to:', email);
    console.log('📨 Message ID:', result.messageId);
    
    return true;
  } catch (error: any) {
    console.error('❌ Error sending verification email:', error);
    
    // Log detailed error information
    if (error.code === 'EAUTH') {
      console.error('🔐 Authentication failed. Check your Gmail app password.');
      console.error('💡 Make sure:');
      console.error('   - 2FA is enabled on your Gmail account');
      console.error('   - You generated an App Password (16 characters)');
      console.error('   - There are no spaces in the app password');
    }
    
    // For development, don't fail - just log the verification URL
    console.log('🔗 DEVELOPMENT: Use this verification URL manually:');
    console.log(verificationUrl);
    
    return true; // Return true even if email fails for development
  }
}