import React, { useState, useEffect } from 'react';
import { logMood, getMoods } from '../utils/api';

const moodOptions = [
  { value: 'excellent', emoji: '🤩', label: 'Excellent', color: '#10b981' },
  { value: 'happy', emoji: '😊', label: 'Happy', color: '#22c55e' },
  { value: 'good', emoji: '🙂', label: 'Good', color: '#84cc16' },
  { value: 'neutral', emoji: '😐', label: 'Neutral', color: '#eab308' },
  { value: 'tired', emoji: '😴', label: 'Tired', color: '#f59e0b' },
  { value: 'sad', emoji: '😢', label: 'Sad', color: '#f97316' },
  { value: 'stressed', emoji: '😩', label: 'Stressed', color: '#ef4444' },
  { value: 'anxious', emoji: '😰', label: 'Anxious', color: '#dc2626' },
];

function MoodTracker() {
  const [mood, setMood] = useState('');
  const [note, setNote] = useState('');
  const [moods, setMoods] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getMoods()
      .then(res => setMoods(res.data))
      .catch(() => setError('Failed to load mood history.'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      await logMood({ mood, note });
      setSuccess('Mood logged successfully! 🎉');
      setMood('');
      setNote('');
      // Reload mood history
      const res = await getMoods();
      setMoods(res.data);
    } catch {
      setError('Failed to log mood. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getMoodData = (moodValue) => {
    return moodOptions.find(option => option.value === moodValue) || 
           { emoji: '❓', label: moodValue, color: '#6b7280' };
  };

  const getRecentMoodTrend = () => {
    if (moods.length < 2) return null;
    const recent = moods.slice(0, 5);
    const moodValues = {
      'excellent': 8, 'happy': 7, 'good': 6, 'neutral': 5,
      'tired': 4, 'sad': 3, 'stressed': 2, 'anxious': 1
    };
    
    const scores = recent.map(m => moodValues[m.mood] || 5);
    const avgRecent = scores.reduce((a, b) => a + b, 0) / scores.length;
    
    if (avgRecent > 6) return { trend: 'positive', message: 'Your mood has been trending positively! 📈' };
    if (avgRecent < 4) return { trend: 'concerning', message: 'Consider reaching out for support if needed. 💙' };
    return { trend: 'stable', message: 'Your mood has been relatively stable. 📊' };
  };

  const trendData = getRecentMoodTrend();

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">😊 Mood Tracker</h2>
          <p className="card-subtitle">Track your daily emotional well-being</p>
        </div>
        
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label className="form-label">How are you feeling right now?</label>
            <div 
              className="mood-grid"
              style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', 
                gap: '0.5rem',
                marginTop: '0.5rem'
              }}
            >
              {moodOptions.map((option) => (
                <label
                  key={option.value}
                  className="mood-option"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '1rem',
                    border: `2px solid ${mood === option.value ? option.color : 'var(--border-color)'}`,
                    borderRadius: 'var(--border-radius)',
                    background: mood === option.value ? `${option.color}15` : 'var(--bg-primary)',
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                    textAlign: 'center'
                  }}
                >
                  <input
                    type="radio"
                    name="mood"
                    value={option.value}
                    checked={mood === option.value}
                    onChange={(e) => setMood(e.target.value)}
                    style={{ display: 'none' }}
                  />
                  <div className="mood-emoji" style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>
                    {option.emoji}
                  </div>
                  <div 
                    className="mood-label"
                    style={{ 
                      fontSize: '0.875rem', 
                      fontWeight: '500',
                      color: mood === option.value ? option.color : 'var(--text-primary)'
                    }}
                  >
                    {option.label}
                  </div>
                </label>
              ))}
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Notes (Optional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What's on your mind? Describe your feelings or what contributed to this mood..."
              className="form-textarea"
            />
          </div>
          
          {success && <div className="alert alert-success">{success}</div>}
          {error && <div className="alert alert-error">{error}</div>}
          
          <button 
            type="submit" 
            className="btn btn-primary btn-lg"
            disabled={loading || !mood}
          >
            {loading ? '🔄 Logging Mood...' : '📝 Log Mood'}
          </button>
        </form>
      </div>

      {trendData && (
        <div className="card" style={{ 
          marginTop: '1rem',
          background: trendData.trend === 'positive' ? '#f0fdf4' : 
                     trendData.trend === 'concerning' ? '#fef2f2' : '#f8fafc'
        }}>
          <div style={{ textAlign: 'center', padding: '1rem' }}>
            <h3 style={{ 
              color: trendData.trend === 'positive' ? '#059669' :
                     trendData.trend === 'concerning' ? '#dc2626' : '#475569',
              marginBottom: '0.5rem'
            }}>
              Mood Trend
            </h3>
            <p style={{ 
              color: trendData.trend === 'positive' ? '#065f46' :
                     trendData.trend === 'concerning' ? '#991b1b' : '#334155'
            }}>
              {trendData.message}
            </p>
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: '1rem' }}>
        <div className="card-header">
          <h3 className="card-title">📊 Mood History</h3>
          <p className="card-subtitle">Your recent emotional journey</p>
        </div>
        
        {moods.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📈</div>
            <p>No mood entries yet. Start tracking your mood above!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {moods.slice(0, 10).map((m, i) => {
              const moodData = getMoodData(m.mood);
              return (
                <div 
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '1rem',
                    background: 'var(--bg-secondary)',
                    borderRadius: 'var(--border-radius)',
                    border: `1px solid ${moodData.color}20`
                  }}
                >
                  <div style={{
                    fontSize: '2rem',
                    marginRight: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '60px',
                    height: '60px',
                    background: `${moodData.color}15`,
                    borderRadius: '50%'
                  }}>
                    {moodData.emoji}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '0.25rem'
                    }}>
                      <strong style={{ color: moodData.color, fontSize: '1.1rem' }}>
                        {moodData.label}
                      </strong>
                      <span style={{ 
                        color: 'var(--text-secondary)', 
                        fontSize: '0.875rem' 
                      }}>
                        {new Date(m.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    {m.note && (
                      <p style={{ 
                        color: 'var(--text-secondary)', 
                        fontSize: '0.9rem',
                        fontStyle: 'italic',
                        margin: 0
                      }}>
                        "{m.note}"
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MoodTracker;