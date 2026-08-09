'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { profileApi } from '@/lib/api';

export default function OnboardingPage() {
  const { user, updateAuthUser } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    age: '',
    gender: 'male',
    height: '',
    weight: '',
    fitnessGoal: 'lose-weight',
  });

  const [photos, setPhotos] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user?.isOnboarded) router.replace('/dashboard');
  }, [router, user]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files).slice(0, 3); // Max 3 photos
      setPhotos(filesArray);
    }
  };

  const nextStep = () => {
    setError('');
    // Validation for step 1
    if (step === 1) {
      if (!form.age || !form.height || !form.weight) {
        setError('Please fill out all fields.');
        return;
      }
    }
    setStep(step + 1);
  };

  const prevStep = () => {
    setError('');
    setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < 3) return;

    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('age', form.age);
      formData.append('gender', form.gender);
      formData.append('height', form.height);
      formData.append('weight', form.weight);
      formData.append('fitnessGoal', form.fitnessGoal);

      photos.forEach((photo) => {
        formData.append('photos', photo);
      });

      const response = await profileApi.submitOnboarding(formData);
      
      // Update the user context with the new isOnboarded status
      updateAuthUser(response.data.user);
      
      router.push('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to submit onboarding data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card animate-fade-up w-full max-w-lg p-8 sm:p-10">
      {/* Header */}
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.625rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.375rem' }}>
          Complete your profile
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          Step {step} of 3
        </p>
      </div>

      {error && <div className="error-banner" style={{ marginBottom: '1.25rem' }}>{error}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        
        {/* STEP 1: Basic Info */}
        {step === 1 && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label htmlFor="age" style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Age
              </label>
              <input
                id="age"
                type="number"
                name="age"
                value={form.age}
                onChange={handleChange}
                placeholder="25"
                min="13"
                required
                className="form-input"
              />
            </div>
            <div>
              <label htmlFor="gender" style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Gender
              </label>
              <select
                id="gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className="form-input"
                style={{ appearance: 'none', backgroundColor: 'rgba(255,255,255,0.04)' }}
              >
                <option value="male" style={{color: 'black'}}>Male</option>
                <option value="female" style={{color: 'black'}}>Female</option>
                <option value="other" style={{color: 'black'}}>Other</option>
                <option value="prefer-not-to-say" style={{color: 'black'}}>Prefer not to say</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label htmlFor="height" style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  Height (cm)
                </label>
                <input
                  id="height"
                  type="number"
                  name="height"
                  value={form.height}
                  onChange={handleChange}
                  placeholder="175"
                  min="50"
                  required
                  className="form-input"
                />
              </div>
              <div style={{ flex: 1 }}>
                <label htmlFor="weight" style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  Weight (kg)
                </label>
                <input
                  id="weight"
                  type="number"
                  name="weight"
                  value={form.weight}
                  onChange={handleChange}
                  placeholder="70"
                  min="20"
                  required
                  className="form-input"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Fitness Goal */}
        {step === 2 && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
             <div>
              <label style={{ display: 'block', marginBottom: '1rem', fontSize: '1rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                What is your primary fitness goal?
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  { id: 'lose-weight', label: 'Lose Weight' },
                  { id: 'build-muscle', label: 'Build Muscle' },
                  { id: 'maintain', label: 'Maintain Weight' },
                  { id: 'improve-endurance', label: 'Improve Endurance' },
                ].map((goal) => (
                  <label 
                    key={goal.id} 
                    style={{ 
                      display: 'flex', alignItems: 'center', padding: '1rem', 
                      background: form.fitnessGoal === goal.id ? 'var(--accent-glow)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${form.fitnessGoal === goal.id ? 'var(--accent)' : 'var(--border)'}`,
                      borderRadius: '0.625rem', cursor: 'pointer', transition: 'all 0.2s'
                    }}
                  >
                    <input
                      type="radio"
                      name="fitnessGoal"
                      value={goal.id}
                      checked={form.fitnessGoal === goal.id}
                      onChange={handleChange}
                      style={{ marginRight: '1rem', accentColor: 'var(--accent)' }}
                    />
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{goal.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Progress Photos */}
        {step === 3 && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
             <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '1rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                Upload Progress Photos (Optional)
              </label>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Upload up to 3 photos (front, side, back) to track your journey. You can skip this and add them later.
              </p>
              
              <div 
                style={{
                  border: '2px dashed var(--border)', borderRadius: '0.75rem', padding: '2rem',
                  textAlign: 'center', cursor: 'pointer', background: 'rgba(255,255,255,0.02)'
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>📸</span>
                <span style={{ color: 'var(--accent)', fontWeight: 500 }}>Click to select photos</span>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>JPG, PNG (Max 3 files)</p>
              </div>
              
              <input 
                type="file" 
                multiple 
                accept="image/jpeg, image/png" 
                ref={fileInputRef} 
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />

              {photos.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Selected files:</p>
                  <ul style={{ fontSize: '0.875rem', color: 'var(--text-primary)', paddingLeft: '1.5rem' }}>
                    {photos.map((p, i) => (
                      <li key={i}>{p.name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          {step > 1 && (
            <button
              type="button"
              onClick={prevStep}
              className="btn-primary"
              style={{ background: 'rgba(255,255,255,0.1)', color: 'var(--text-primary)' }}
            >
              Back
            </button>
          )}
          
          {step < 3 ? (
            <button
              type="button"
              onClick={nextStep}
              className="btn-primary"
              style={{ flex: 1 }}
            >
              Next Step
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ flex: 1 }}
            >
              {loading ? <><span className="spinner" /> Saving…</> : 'Complete Onboarding'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
