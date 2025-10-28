'use client';

import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface SamsungStatus {
  isConnected: boolean;
  lastSynced: string | null;
  user: {
    name: string;
    email: string;
  };
}

interface HealthData {
  _id: string;
  dataType: string;
  value: any;
  unit: string;
  timestamp: string;
  source: string;
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [samsungStatus, setSamsungStatus] = useState<SamsungStatus | null>(null);
  const [healthData, setHealthData] = useState<HealthData[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [activeTab, setActiveTab] = useState('home');
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);

  const [userData, setUserData] = useState({
    name: 'Bilal Asghar',
    gender: 'Male',
    age: 45,
    contact: '1234567890'
  });

  useEffect(() => {
    if (status === 'authenticated') {
      fetchSamsungStatus();
      fetchHealthData();
    }
  }, [status]);

  const fetchSamsungStatus = async () => {
    try {
      const response = await fetch('/api/samsung-health/status');
      const data = await response.json();
      setSamsungStatus(data);
    } catch (error) {
      console.error('Error fetching Samsung status:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHealthData = async () => {
    try {
      const response = await fetch('/api/health-data?days=7');
      const data = await response.json();
      if (data.success) setHealthData(data.data);
    } catch (error) {
      console.error('Error fetching health data:', error);
    }
  };

  const connectSamsungHealth = async () => {
    try {
      const response = await fetch('/api/samsung-health/connect');
      const data = await response.json();
      if (data.authUrl) window.location.href = data.authUrl;
    } catch (error) {
      console.error('Error connecting Samsung Health:', error);
    }
  };

  const syncHealthData = async () => {
    setSyncing(true);
    try {
      const response = await fetch('/api/samsung-health/sync', { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        alert(`✅ Synced ${data.syncedCount} data points!`);
        fetchHealthData();
        fetchSamsungStatus();
      } else alert('❌ Sync failed: ' + data.error);
    } catch (error) {
      console.error('Error syncing:', error);
    } finally {
      setSyncing(false);
    }
  };

  const disconnectSamsungHealth = async () => {
    if (confirm('Are you sure you want to disconnect Samsung Health?')) {
      try {
        const response = await fetch('/api/samsung-health/disconnect', { method: 'POST' });
        const data = await response.json();
        if (data.success) {
          setSamsungStatus(null);
          setHealthData([]);
          alert('Samsung Health disconnected successfully');
        }
      } catch (error) {
        console.error('Error disconnecting Samsung Health:', error);
      }
    }
  };

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push('/auth/login');
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <div>Initializing Health Dashboard...</div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/auth/login');
    return null;
  }

  const groupedData = healthData.reduce((acc, item) => {
    if (!acc[item.dataType]) acc[item.dataType] = [];
    acc[item.dataType].push(item);
    return acc;
  }, {} as Record<string, HealthData[]>);

  return (
<div className="ultimate-dashboard bg-linear-to-br from-purple-900 to-blue-900 text-white">
      {/* Sidebar */}
      <div
        className={`magic-sidebar ${isSidebarHovered ? 'expanded' : 'collapsed'}`}
        onMouseEnter={() => setIsSidebarHovered(true)}
        onMouseLeave={() => setIsSidebarHovered(false)}
      >
        <div className="sidebar-content">
          <div className="logo-section">
            <div className="logo">
              <div className="logo-icon">⌚</div>
              <span className="logo-text"> HealthSync</span>
            </div>
          </div>

          <div className="user-profile">
            <div className="user-avatar">👤</div>
            <div className="user-info">
              <h3>{session?.user?.name || 'Bilal Asghar'}</h3>
              <p>Premium Member</p>
            </div>
          </div>

          <nav className="sidebar-nav">
            {['home', 'analytics', 'reports', 'settings'].map((item) => (
              <button
                key={item}
                className={`nav-item ${activeTab === item ? 'active' : ''}`}
                onClick={() => setActiveTab(item)}
              >
                {item === 'home' ? '🏠' : item === 'analytics' ? '📊' : item === 'reports' ? '📋' : '⚙️'}{' '}
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </nav>

          <button
            onClick={
              samsungStatus?.isConnected ? syncHealthData : connectSamsungHealth
            }
            className="connect-device-btn"
          >
            {samsungStatus?.isConnected
              ? syncing
                ? 'Syncing...'
                : 'Sync Samsung Health'
              : 'Connect Samsung Health'}
          </button>

          {samsungStatus?.isConnected && (
            <button onClick={disconnectSamsungHealth} className="disconnect-btn">
              Disconnect
            </button>
          )}

          <button onClick={handleLogout} className="logout-btn">🚪 Logout</button>
        </div>
      </div>

      {/* Main Dashboard */}
      <div className="dashboard-main px-8 py-8">
        <header className="dashboard-header mb-8">
          <h1 className="text-3xl font-bold">Welcome Back, {userData.name}! 👋</h1>
          <p>Your personalized health overview</p>
        </header>

        {/* Samsung Health Status */}
        {samsungStatus && (
          <div className="bg-white/10 rounded-xl p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Samsung Health Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-gray-300">Connection Status</p>
                <p className={`font-semibold ${samsungStatus.isConnected ? 'text-green-400' : 'text-red-400'}`}>
                  {samsungStatus.isConnected ? 'Connected' : 'Not Connected'}
                </p>
              </div>
              <div>
                <p className="text-gray-300">Last Synced</p>
                <p>{samsungStatus.lastSynced ? new Date(samsungStatus.lastSynced).toLocaleString() : 'Never'}</p>
              </div>
              <div>
                <p className="text-gray-300">Data Points</p>
                <p>{healthData.length}</p>
              </div>
            </div>
          </div>
        )}

        {/* Health Data Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.entries(groupedData).map(([type, items]) => {
            const latest = items[0];
            return (
              <div key={type} className="bg-white/10 rounded-xl p-6 backdrop-blur-md">
                <h3 className="text-lg font-semibold mb-2 capitalize">{type.replace('_', ' ')}</h3>
                <p className="text-2xl font-bold text-blue-300">
                  {latest.value} {latest.unit}
                </p>
                <p className="text-sm text-gray-300">
                  {new Date(latest.timestamp).toLocaleDateString()}
                </p>
              </div>
            );
          })}
        </div>

        {/* Recent Health Data */}
        {healthData.length > 0 && (
          <div className="bg-white/10 mt-10 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">Recent Health Data</h2>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/20">
                  <th>Type</th>
                  <th>Value</th>
                  <th>Time</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {healthData.slice(0, 8).map((item) => (
                  <tr key={item._id} className="border-b border-white/10">
                    <td>{item.dataType.replace('_', ' ')}</td>
                    <td>{item.value} {item.unit}</td>
                    <td>{new Date(item.timestamp).toLocaleString()}</td>
                    <td>{item.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
