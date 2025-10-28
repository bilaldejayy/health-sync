'use client';

import { useState } from 'react';
import Link from 'next/link';
import AuthForm from '@/components/AuthForm';

export default function LoginPage() {
  return (
    <div className="container">
      <div className="welcome-section">
        <h1>Welcome to Health Sync!</h1>
        <p>Sync your health data across all devices and access personalized health insights anytime, anywhere.</p>
        <ul className="features">
          <li><i className="fas fa-heartbeat"></i> Track your health metrics</li>
          <li><i className="fas fa-chart-line"></i> Personalized insights</li>
          <li><i className="fas fa-shield-alt"></i> Secure data protection</li>
          <li><i className="fas fa-sync"></i> Sync across all devices</li>
        </ul>
        <p style={{ marginTop: '20px' }}>
          Don&apos;t have an account? <br />
          <Link href="/auth/signup" style={{ color: 'white', textDecoration: 'underline' }}>
            Create one here
          </Link>
        </p>
      </div>
      <div className="form-section">
        <div className="form-container">
          <AuthForm type="login" />
        </div>
      </div>
    </div>
  );
}