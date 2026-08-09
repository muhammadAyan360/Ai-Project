'use client';

import { useAuth } from '@/context/AuthContext';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { planApi, progressApi } from '@/lib/api';
import ProgressModal from '@/components/ProgressModal';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function DashboardPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [plan, setPlan] = useState(null);
  const [planLoading, setPlanLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  // Progress state
  const [progressLogs, setProgressLogs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const generatePlan = useCallback(async () => {
    setGenerating(true);
    setError('');
    try {
      const response = await planApi.generatePlan();
      setPlan(response.data);
    } catch (err) {
      setError(err.message || 'Failed to generate plan.');
    } finally {
      setGenerating(false);
    }
  }, []);

  const fetchPlan = useCallback(async () => {
    try {
      const response = await planApi.getPlan();
      if (response.data) {
        setPlan(response.data);
      } else {
        generatePlan();
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch plan.');
    } finally {
      setPlanLoading(false);
    }
  }, [generatePlan]);

  const fetchProgress = useCallback(async () => {
    try {
      const response = await progressApi.getLogs();
      setProgressLogs(response.data || []);
    } catch (err) {
      console.error('Failed to fetch progress logs:', err);
    }
  }, []);

  useEffect(() => {
    async function loadDashboard() {
      if (user?.isOnboarded) {
        await Promise.all([fetchPlan(), fetchProgress()]);
      } else if (!user) {
        router.replace('/login');
      }
    }

    if (!authLoading) loadDashboard();
  }, [authLoading, user, router, fetchPlan, fetchProgress]);

  const handleSaveProgress = async (data) => {
    await progressApi.logProgress(data);
    await fetchProgress(); // Refresh logs after saving
  };

  // Calculate streaks and today's status
  const { streak, todayLog, chartData } = useMemo(() => {
    let currentStreak = 0;
    const todayStr = new Date().toISOString().split('T')[0];
    const todayLog = progressLogs.find(log => log.date === todayStr);

    // Sort logs descending for streak calculation
    const sortedLogs = [...progressLogs].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Check if yesterday or today exists to start the streak
    let d = new Date();
    if (!todayLog) {
      d.setDate(d.getDate() - 1); // If no log today, check yesterday
    }
    
    for (let log of sortedLogs) {
      const logDate = new Date(log.date);
      const expectedDateStr = d.toISOString().split('T')[0];
      const logDateStr = logDate.toISOString().split('T')[0];
      
      if (logDateStr === expectedDateStr) {
        currentStreak++;
        d.setDate(d.getDate() - 1);
      } else if (logDate < d) {
        break; // Streak broken
      }
    }

    // Prepare chart data (last 7 days of weight)
    const chartData = sortedLogs
      .filter(l => l.weight)
      .slice(0, 7)
      .reverse()
      .map(l => ({
        date: new Date(l.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
        weight: l.weight
      }));

    return { streak: currentStreak, todayLog, chartData };
  }, [progressLogs]);


  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
        <span className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
      </div>
    );
  }

  if (!user) return null;

  if (user && !user.isOnboarded) {
    router.replace('/onboarding');
    return null;
  }

  return (
    <div className="app-shell" style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse 80% 60% at 20% 0%, rgba(99,102,241,0.12) 0%, transparent 60%), var(--bg-base)',
      padding: '2rem',
      paddingBottom: '6rem' // Space for scroll
    }}>
      {/* Nav */}
      <nav className="app-nav" style={{
        maxWidth: 1000, margin: '0 auto 3rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.5rem' }}>🏋️</span>
          <span style={{ fontWeight: 700, fontSize: '1.125rem', color: 'var(--text-primary)' }}>
            AI Fitness Coach
          </span>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {user?.role === 'admin' && (
            <button
              onClick={() => router.push('/admin')}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--border)',
                borderRadius: '0.5rem',
                padding: '0.5rem 1.125rem',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: 600,
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
            >
              🛡️ Admin
            </button>
          )}
          <button
            onClick={() => router.push('/chat')}
            style={{
              background: 'var(--accent)',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem 1.125rem',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: 600,
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            💬 Chat with AI
          </button>
          <button
            id="logout-btn"
            onClick={logout}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--border)',
              borderRadius: '0.5rem',
              padding: '0.5rem 1.125rem',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: 500,
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
          >
            Sign out
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main style={{ maxWidth: 1000, margin: '0 auto' }}>
        
        {/* Welcome & Streaks */}
        <div className="dashboard-header" style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
          <div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
              Stay consistent. Every day counts.
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="auth-card" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ fontSize: '2rem' }}>🔥</div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Current Streak</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>{streak} Days</h3>
              </div>
            </div>
            
            <button
              onClick={() => setIsModalOpen(true)}
              className="btn-primary animate-fade-in"
              style={{ padding: '0 2rem', borderRadius: '1rem' }}
            >
              {todayLog ? '✏️ Edit Today' : '✅ Log Today'}
            </button>
          </div>
        </div>

        {error && <div className="error-banner animate-fade-in" style={{ marginBottom: '2rem' }}>{error}</div>}

        {/* Progress Overview */}
        <div className="dashboard-grid animate-fade-up" style={{ display: 'grid', gap: '1.5rem', marginBottom: '3rem' }}>
          {/* Weight Chart */}
          <div className="auth-card" style={{ padding: '1.5rem', gridColumn: 'span 2' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Weight Trend</h3>
            {chartData.length > 0 ? (
              <div style={{ height: 250, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                    <Tooltip 
                      contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '0.5rem', color: 'var(--text-primary)' }}
                      itemStyle={{ color: 'var(--accent)' }}
                    />
                    <Line type="monotone" dataKey="weight" stroke="var(--accent)" strokeWidth={3} dot={{ fill: 'var(--bg-base)', stroke: 'var(--accent)', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                Not enough data yet. Log your weight to see trends.
              </div>
            )}
          </div>
          
          {/* Today's Habits Summary */}
          {todayLog && (
            <div className="auth-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Today&apos;s Log</h3>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.75rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>💧 Water</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{todayLog.water} glasses</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.75rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>😴 Sleep</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{todayLog.sleep} hours</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: todayLog.workoutCompleted ? 'rgba(52, 211, 153, 0.1)' : 'rgba(255,255,255,0.03)', borderRadius: '0.75rem', border: todayLog.workoutCompleted ? '1px solid rgba(52, 211, 153, 0.3)' : 'none' }}>
                <span style={{ color: todayLog.workoutCompleted ? 'var(--success)' : 'var(--text-secondary)', fontWeight: todayLog.workoutCompleted ? 600 : 400 }}>🏋️ Workout</span>
                <span style={{ color: todayLog.workoutCompleted ? 'var(--success)' : 'var(--text-primary)', fontWeight: 600 }}>{todayLog.workoutCompleted ? 'Done!' : 'Pending'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Loading / Generating State */}
        {(planLoading || generating) && !plan && !error && (
          <div className="auth-card animate-fade-in" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
            <span className="spinner" style={{ width: 48, height: 48, borderWidth: 4, margin: '0 auto 1.5rem', display: 'block', borderColor: 'rgba(99,102,241,0.2)', borderTopColor: 'var(--accent)' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              {generating ? "Generating Your Perfect Plan..." : "Loading Your Plan..."}
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              {generating ? "Our AI is analyzing your profile to build a custom diet and workout routine." : "Just a moment."}
            </p>
          </div>
        )}

        {/* Generated Plan Display */}
        {plan && !generating && (
          <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ height: 1, flex: 1, background: 'var(--border)' }}></div>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Your AI Plan</h2>
              <div style={{ height: 1, flex: 1, background: 'var(--border)' }}></div>
            </div>

            {/* Calories Overview */}
            <div className="auth-card" style={{ padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(135deg, rgba(24, 28, 39, 0.75) 0%, rgba(99, 102, 241, 0.1) 100%)' }}>
              <div>
                <p style={{ fontSize: '0.875rem', color: 'var(--accent)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                  Daily Target
                </p>
                <h3 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                  {plan.calorieTarget} <span style={{ fontSize: '1.125rem', fontWeight: 500, color: 'var(--text-secondary)' }}>kcal</span>
                </h3>
              </div>
              <div style={{ fontSize: '3rem' }}>🎯</div>
            </div>

            <div className="plan-grid" style={{ display: 'grid', gap: '2rem' }}>
              
              {/* Diet Plan */}
              <div className="auth-card" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '1.5rem' }}>🥗</span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>Diet Plan</h3>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {plan.dietPlan?.map((meal, idx) => (
                    <div key={idx} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: '0.75rem', padding: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <h4 style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{meal.mealName}</h4>
                        <span style={{ fontSize: '0.875rem', color: 'var(--accent)', fontWeight: 600 }}>{meal.calories} kcal</span>
                      </div>
                      <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.5 }}>
                        {meal.description}
                      </p>
                      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                        <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem' }}>P: {meal.protein}g</span>
                        <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem' }}>C: {meal.carbs}g</span>
                        <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem' }}>F: {meal.fat}g</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Workout Plan */}
              <div className="auth-card" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '1.5rem' }}>💪</span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>Workout Routine</h3>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '600px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                  {plan.workoutPlan?.map((workout, idx) => (
                    <div key={idx} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: '0.75rem', padding: '1.25rem' }}>
                      <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                        {workout.day}
                      </h4>
                      <p style={{ fontSize: '0.875rem', color: 'var(--accent)', fontWeight: 500, marginBottom: '1rem' }}>
                        {workout.focus}
                      </p>
                      
                      {workout.exercises?.length > 0 ? (
                        <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', margin: 0, padding: 0, listStyle: 'none' }}>
                          {workout.exercises.map((ex, eIdx) => (
                            <li key={eIdx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', borderTop: eIdx !== 0 ? '1px solid rgba(255,255,255,0.05)' : 'none', paddingTop: eIdx !== 0 ? '0.75rem' : 0 }}>
                              <span style={{ color: 'var(--text-secondary)' }}>{ex.name}</span>
                              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                                {ex.sets > 0 ? `${ex.sets}x ` : ''}{ex.reps}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Rest day</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}
      </main>

      <ProgressModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveProgress}
        initialData={todayLog}
      />
    </div>
  );
}
