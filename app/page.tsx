import Link from 'next/link';

export default function Home() {
  return (
    <div className="container">
      <div className="welcome-section">
        <h1>Health Sync</h1>
        <p>Your comprehensive health tracking and synchronization platform. Monitor, analyze, and improve your health journey.</p>
        <ul className="features">
          <li><i className="fas fa-heartbeat"></i> Real-time health monitoring</li>
          <li><i className="fas fa-chart-pie"></i> Detailed analytics</li>
          <li><i className="fas fa-mobile-alt"></i> Cross-platform sync</li>
          <li><i className="fas fa-user-md"></i> Professional insights</li>
        </ul>
      </div>
      <div className="form-section">
        <div className="form-container">
          <div style={{ textAlign: 'center' }}>
            <h2>Get Started</h2>
            <p>Join thousands of users managing their health with Health Sync</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '30px' }}>
              <Link href="/auth/login" className="btn">
                Sign In
              </Link>
              <Link href="/auth/signup" className="btn" style={{ background: 'transparent', color: '#ff6b6b', border: '2px solid #ff6b6b' }}>
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}