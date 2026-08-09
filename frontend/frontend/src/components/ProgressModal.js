import { useState, useEffect } from 'react';

export default function ProgressModal({ isOpen, onClose, onSubmit, initialData }) {
  const [weight, setWeight] = useState('');
  const [water, setWater] = useState('');
  const [sleep, setSleep] = useState('');
  const [workoutCompleted, setWorkoutCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill form if data exists for today
  useEffect(() => {
    queueMicrotask(() => {
      if (initialData) {
        setWeight(initialData.weight || '');
        setWater(initialData.water || '');
        setSleep(initialData.sleep || '');
        setWorkoutCompleted(initialData.workoutCompleted || false);
      } else {
        setWeight('');
        setWater('');
        setSleep('');
        setWorkoutCompleted(false);
      }
      setError('');
    });
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const date = new Date().toISOString().split('T')[0]; // Current date YYYY-MM-DD

    try {
      await onSubmit({
        date,
        weight: weight ? Number(weight) : undefined,
        water: water ? Number(water) : 0,
        sleep: sleep ? Number(sleep) : 0,
        workoutCompleted
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save progress.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(15, 17, 23, 0.8)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
    }}>
      <div className="auth-card animate-fade-up" style={{ width: '100%', maxWidth: 450, padding: '2.5rem' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>Log Today&apos;s Progress</h2>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.5rem', lineHeight: 1 }}>
            &times;
          </button>
        </div>

        {error && <div className="error-banner" style={{ marginBottom: '1.5rem' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div>
            <label className="form-label">Weight (kg / lb)</label>
            <input
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="form-input"
              placeholder="e.g. 75"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="form-label">💧 Water (Glasses)</label>
              <input
                type="number"
                min="0"
                value={water}
                onChange={(e) => setWater(e.target.value)}
                className="form-input"
                placeholder="e.g. 8"
              />
            </div>
            <div>
              <label className="form-label">😴 Sleep (Hours)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="24"
                value={sleep}
                onChange={(e) => setSleep(e.target.value)}
                className="form-input"
                placeholder="e.g. 7.5"
              />
            </div>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.75rem', border: '1px solid var(--border)'
          }}>
            <label style={{ color: 'var(--text-primary)', fontWeight: 500, cursor: 'pointer' }} htmlFor="workoutToggle">
              🏋️ Workout Completed?
            </label>
            <input
              type="checkbox"
              id="workoutToggle"
              checked={workoutCompleted}
              onChange={(e) => setWorkoutCompleted(e.target.checked)}
              style={{ width: '1.25rem', height: '1.25rem', accentColor: 'var(--accent)', cursor: 'pointer' }}
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ marginTop: '1rem' }}>
            {loading ? <span className="spinner" style={{ width: 20, height: 20 }} /> : 'Save Progress'}
          </button>
        </form>

      </div>
    </div>
  );
}
