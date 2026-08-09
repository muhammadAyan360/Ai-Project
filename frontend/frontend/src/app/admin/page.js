'use client';

import { useAuth } from '@/context/AuthContext';
import { useEffect, useState, useCallback } from 'react';
import { adminApi } from '@/lib/api';
import Link from 'next/link';

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [plansList, setPlansList] = useState([]);
  const [chatsList, setChatsList] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, plansRes, chatsRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getUsers(),
        adminApi.getPlans(),
        adminApi.getChats(),
      ]);
      setStats(statsRes.data);
      setUsersList(usersRes.data || []);
      setPlansList(plansRes.data || []);
      setChatsList(chatsRes.data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function loadAdminData() {
      if (user?.role === 'admin') await fetchAdminData();
    }

    if (!authLoading) loadAdminData();
  }, [authLoading, user, fetchAdminData]);

  if (authLoading || (loading && !stats)) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
        <span className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
      </div>
    );
  }

  // Security fallback if proxy fails
  if (!user || user.role !== 'admin') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', color: 'var(--error)' }}>
        <h1>403 Forbidden - Admin Access Required</h1>
      </div>
    );
  }

  return (
    <div className="app-shell" style={{
      minHeight: '100vh',
      background: 'var(--bg-base)',
      display: 'flex',
    }}>
      {/* Sidebar */}
      <aside style={{
        width: '250px',
        background: 'var(--bg-surface)',
        borderRight: '1px solid var(--border)',
        padding: '2rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem'
      }}>
        <div style={{ padding: '0 1rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>🛡️</span> Admin Panel
          </h2>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {[
            { id: 'overview', icon: '📊', label: 'Overview' },
            { id: 'users', icon: '👥', label: 'User Management' },
            { id: 'plans', icon: '📄', label: 'AI Plans' },
            { id: 'chats', icon: '💬', label: 'Chat Logs' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.75rem 1rem',
                background: activeTab === tab.id ? 'rgba(99,102,241,0.1)' : 'transparent',
                color: activeTab === tab.id ? 'var(--accent)' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                textAlign: 'left',
                fontWeight: 500,
                transition: 'all 0.2s',
              }}
            >
              <span>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', padding: '0 1rem' }}>
          <Link href="/dashboard" style={{
            display: 'block', padding: '0.75rem', textAlign: 'center',
            background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)',
            borderRadius: '0.5rem', textDecoration: 'none', fontSize: '0.875rem'
          }}>
            ← Back to App
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '3rem', overflowY: 'auto' }}>
        {error && <div className="error-banner" style={{ marginBottom: '2rem' }}>{error}</div>}

        {activeTab === 'overview' && stats && (
          <div className="animate-fade-up">
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '2rem' }}>Dashboard Overview</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              
              <div className="auth-card" style={{ padding: '1.5rem' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase' }}>Total Users</p>
                <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{stats.totalUsers}</h3>
              </div>
              
              <div className="auth-card" style={{ padding: '1.5rem' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase' }}>Onboarded Users</p>
                <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--success)' }}>{stats.onboardedUsers}</h3>
              </div>

              <div className="auth-card" style={{ padding: '1.5rem' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase' }}>AI Plans Generated</p>
                <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent)' }}>{stats.totalPlans}</h3>
              </div>

              <div className="auth-card" style={{ padding: '1.5rem' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase' }}>Total Chat Sessions</p>
                <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#f59e0b' }}>{stats.totalChats}</h3>
              </div>

            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="animate-fade-up">
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '2rem' }}>User Management</h1>
            <div className="auth-card" style={{ overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border)' }}>
                  <tr>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Name</th>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Email</th>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Role</th>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Onboarded</th>
                    <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map(u => (
                    <tr key={u._id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '1rem', color: 'var(--text-primary)' }}>{u.name}</td>
                      <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ 
                          background: u.role === 'admin' ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.1)', 
                          color: u.role === 'admin' ? 'var(--accent)' : 'var(--text-secondary)', 
                          padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' 
                        }}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {u.isOnboarded ? '✅' : '❌'}
                      </td>
                      <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'plans' && (
          <div className="animate-fade-up">
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '2rem' }}>AI Plans Monitioring</h1>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {plansList.map(plan => (
                <div key={plan._id} className="auth-card" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div>
                      <h3 style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{plan.user?.name || 'Unknown User'}</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{plan.user?.email}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '1.25rem' }}>{plan.calorieTarget} kcal</p>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Generated: {new Date(plan.generatedAt).toLocaleString()}</p>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '0.5rem' }}>
                      <p style={{ color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.5rem' }}>Diet Snippet</p>
                      <pre style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>
                        {JSON.stringify(plan.dietPlan?.[0], null, 2)}
                      </pre>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '0.5rem' }}>
                      <p style={{ color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.5rem' }}>Workout Snippet</p>
                      <pre style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>
                        {JSON.stringify(plan.workoutPlan?.[0], null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              ))}
              {plansList.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No plans generated yet.</p>}
            </div>
          </div>
        )}

        {activeTab === 'chats' && (
          <div className="animate-fade-up">
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '2rem' }}>Chat Moderation</h1>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {chatsList.map(chat => (
                <div key={chat._id} className="auth-card" style={{ padding: '1.5rem' }}>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                    <h3 style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{chat.user?.name || 'Unknown User'}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{chat.user?.email}</p>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '300px', overflowY: 'auto' }}>
                    {(chat.messages || []).slice(-6).map((msg, idx) => (
                       <div key={idx} style={{ 
                         alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                         background: msg.role === 'user' ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)',
                         padding: '0.75rem 1rem',
                         borderRadius: '0.5rem',
                         maxWidth: '80%',
                         color: 'var(--text-primary)',
                         fontSize: '0.875rem'
                       }}>
                         <strong>{msg.role === 'user' ? 'User: ' : 'AI: '}</strong>
                         {msg.content}
                       </div>
                    ))}
                    <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Showing last 6 messages</p>
                  </div>
                </div>
              ))}
              {chatsList.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No chat history available.</p>}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
