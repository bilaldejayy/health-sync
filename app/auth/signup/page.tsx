'use client';

import Link from 'next/link';
import AuthForm from '@/components/AuthForm';

export default function SignupPage() {
  return (
    <div className="container">
      <div className="welcome-section">
        <h1>Join Health Sync!</h1>
        <p>Start your journey to better health with our comprehensive tracking and insights platform.</p>
        <ul className="features">
          <li><i className="fas fa-heartbeat"></i> Monitor vital signs</li>
          <li><i className="fas fa-utensils"></i> Track nutrition & diet</li>
          <li><i className="fas fa-running"></i> Activity monitoring</li>
          <li><i className="fas fa-calendar-alt"></i> Appointment scheduling</li>
        </ul>
        <p style={{ marginTop: '20px' }}>
          Already have an account? <br />
          <Link href="/auth/login" style={{ color: 'white', textDecoration: 'underline' }}>
            Sign in here
          </Link>
        </p>
      </div>
      <div className="form-section">
        <div className="form-container">
          <AuthForm type="signup" />
        </div>
      </div>
    </div>
  );
}