'use client';

import { useAuth } from '@/context/AuthContext';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { chatApi } from '@/lib/api';
import Link from 'next/link';

export default function ChatPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  // Fetch initial chat history
  useEffect(() => {
    if (!authLoading && user?.isOnboarded) {
      const fetchHistory = async () => {
        try {
          const res = await chatApi.getHistory();
          setMessages(res.data || []);
        } catch (err) {
          setError('Failed to load chat history.');
        } finally {
          setFetching(false);
        }
      };
      fetchHistory();
    }
    if (!authLoading && !user) router.replace('/login');
  }, [authLoading, user, router]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setError('');
    
    // Optimistic UI update
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const res = await chatApi.sendMessage(userMessage);
      // Backend returns the full updated messages array
      setMessages(res.data);
    } catch (err) {
      setError(err.message || 'Failed to send message.');
      // Remove the optimistic message on error if we want, or just leave it and let user retry.
      // For simplicity, we just show the error banner.
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || (fetching && user)) {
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
    <div style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'radial-gradient(ellipse 80% 60% at 20% 0%, rgba(99,102,241,0.12) 0%, transparent 60%), var(--bg-base)',
    }}>
      
      {/* Top Nav */}
      <nav className="chat-nav" style={{
        padding: '1.5rem 2rem',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(24, 28, 39, 0.5)', backdropFilter: 'blur(10px)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.5rem' }}>🤖</span>
          <div>
            <h1 style={{ fontWeight: 700, fontSize: '1.125rem', color: 'var(--text-primary)' }}>AI Coach</h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>Always online</p>
          </div>
        </div>
        <Link href="/dashboard" style={{
          background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)',
          borderRadius: '0.5rem', padding: '0.5rem 1rem', color: 'var(--text-secondary)',
          fontSize: '0.875rem', fontWeight: 500, textDecoration: 'none', transition: 'all 0.2s'
        }}>
          Back to Dashboard
        </Link>
      </nav>

      {/* Error Banner */}
      {error && (
        <div style={{ padding: '1rem' }}>
          <div className="error-banner">{error}</div>
        </div>
      )}

      {/* Chat Messages Area */}
      <div className="chat-content" style={{
        flex: 1,
        overflowY: 'auto',
        padding: '2rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        maxWidth: 800,
        margin: '0 auto',
        width: '100%'
      }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-secondary)' }}>
            <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>👋</span>
            <h2 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginBottom: '0.5rem' }}>Welcome to your AI Coach</h2>
            <p style={{ fontSize: '0.9375rem' }}>Ask me about your diet, workouts, or general fitness advice!</p>
          </div>
        )}

        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          return (
            <div key={idx} style={{
              alignSelf: isUser ? 'flex-end' : 'flex-start',
              maxWidth: '80%',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.375rem'
            }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: isUser ? 'auto' : '0.5rem', marginRight: isUser ? '0.5rem' : 'auto' }}>
                {isUser ? 'You' : 'AI Coach'}
              </span>
              <div style={{
                background: isUser ? 'var(--accent)' : 'var(--bg-surface)',
                color: isUser ? '#fff' : 'var(--text-primary)',
                padding: '1rem 1.25rem',
                borderRadius: '1.25rem',
                borderBottomRightRadius: isUser ? '0.25rem' : '1.25rem',
                borderBottomLeftRadius: !isUser ? '0.25rem' : '1.25rem',
                border: isUser ? 'none' : '1px solid var(--border)',
                lineHeight: 1.5,
                fontSize: '0.9375rem',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}>
                {msg.content}
              </div>
            </div>
          );
        })}
        
        {loading && (
          <div style={{ alignSelf: 'flex-start', maxWidth: '80%', display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
             <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>AI Coach</span>
             <div style={{
                background: 'var(--bg-surface)',
                padding: '1rem 1.5rem',
                borderRadius: '1.25rem',
                borderBottomLeftRadius: '0.25rem',
                border: '1px solid var(--border)',
                display: 'flex',
                gap: '0.5rem',
                alignItems: 'center'
              }}>
                <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Thinking...</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="chat-composer" style={{
        padding: '1.5rem 2rem',
        background: 'rgba(24, 28, 39, 0.8)',
        borderTop: '1px solid var(--border)',
        backdropFilter: 'blur(20px)'
      }}>
        <form onSubmit={handleSubmit} style={{
          maxWidth: 800, margin: '0 auto', display: 'flex', gap: '1rem'
        }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything..."
            disabled={loading}
            className="form-input"
            style={{ flex: 1, borderRadius: '2rem', padding: '1rem 1.5rem', background: 'rgba(255,255,255,0.03)' }}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="btn-primary"
            style={{ width: 'auto', borderRadius: '2rem', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {loading ? <span className="spinner" style={{ width: 18, height: 18 }} /> : 'Send 🚀'}
          </button>
        </form>
      </div>

    </div>
  );
}
