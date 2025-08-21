import React, { useState, useEffect } from 'react';
import { createGoal, getGoals, updateGoal, deleteGoal } from '../utils/api';

function GoalTracker() {
  const [goals, setGoals] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const categories = [
    { value: 'health', emoji: '💪', label: 'Health & Fitness' },
    { value: 'career', emoji: '💼', label: 'Career & Work' },
    { value: 'personal', emoji: '🌱', label: 'Personal Growth' },
    { value: 'relationships', emoji: '❤️', label: 'Relationships' },
    { value: 'learning', emoji: '📚', label: 'Learning & Skills' },
    { value: 'finance', emoji: '💰', label: 'Financial' },
    { value: 'creativity', emoji: '🎨', label: 'Creative' },
    { value: 'other', emoji: '🎯', label: 'Other' }
  ];

  useEffect(() => {
    getGoals()
      .then(res => setGoals(res.data))
      .catch(() => setError('Failed to fetch goals.'));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) return setError('Goal title is required!');
    
    setLoading(true);
    try {
      const res = await createGoal({ title, description, deadline, category });
      setGoals([res.data, ...goals]);
      setTitle('');
      setDescription('');
      setDeadline('');
      setCategory('');
    } catch {
      setError('Failed to add goal.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id, completed) => {
    try {
      const res = await updateGoal(id, { completed: !completed });
      setGoals(goals.map(goal => goal._id === id ? res.data : goal));
    } catch {
      setError('Failed to update goal.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this goal?')) return;
    
    try {
      await deleteGoal(id);
      setGoals(goals.filter(goal => goal._id !== id));
    } catch {
      setError('Failed to delete goal.');
    }
  };

  const filteredGoals = goals.filter(goal => {
    if (filter === 'completed') return goal.completed;
    if (filter === 'pending') return !goal.completed;
    if (filter === 'all') return true;
    return goal.category === filter;
  });

  const completedCount = goals.filter(goal => goal.completed).length;
  const pendingCount = goals.length - completedCount;

  const getGoalStatus = (goal) => {
    if (goal.completed) return { status: 'completed', color: '#10b981', text: 'Completed' };
    if (!goal.deadline) return { status: 'active', color: '#6366f1', text: 'Active' };
    
    const daysUntilDeadline = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysUntilDeadline < 0) return { status: 'overdue', color: '#ef4444', text: 'Overdue' };
    if (daysUntilDeadline <= 7) return { status: 'urgent', color: '#f97316', text: 'Due Soon' };
    return { status: 'active', color: '#6366f1', text: 'Active' };
  };

  const getCategoryData = (categoryValue) => {
    return categories.find(cat => cat.value === categoryValue) || categories[categories.length - 1];
  };

  const getCategoryStats = () => {
    const stats = {};
    categories.forEach(cat => {
      const categoryGoals = goals.filter(goal => goal.category === cat.value);
      const completed = categoryGoals.filter(goal => goal.completed).length;
      stats[cat.value] = { total: categoryGoals.length, completed, category: cat };
    });
    return stats;
  };

  const categoryStats = getCategoryStats();

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">🎯 Goal Tracker</h2>
          <p className="card-subtitle">Set, track, and achieve your life goals</p>
        </div>
        
        <form onSubmit={handleAdd} className="form">
          <div className="form-group">
            <label className="form-label">Goal Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What do you want to achieve?"
              className="form-input"
              required
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="form-select"
              required
            >
              <option value="">Select a category</option>
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>
                  {cat.emoji} {cat.label}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your goal in detail, including specific milestones..."
              className="form-textarea"
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Target Deadline (Optional)</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="form-input"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          
          {error && <div className="alert alert-error">{error}</div>}
          
          <button 
            type="submit" 
            className="btn btn-primary btn-lg"
            disabled={loading}
          >
            {loading ? '🔄 Creating Goal...' : '🚀 Create Goal'}
          </button>
        </form>
      </div>

      {/* Goal Statistics */}
      <div className="card" style={{ marginTop: '1rem' }}>
        <div 
          className="stats-grid"
          style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
            gap: '1rem' 
          }}
        >
          <div 
            className="stats-card"
            style={{ 
              textAlign: 'center',
              padding: '1rem',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: 'white',
              borderRadius: 'var(--border-radius)',
            }}
          >
            <div className="stats-number" style={{ fontSize: '2rem', fontWeight: 'bold' }}>{completedCount}</div>
            <div className="stats-label" style={{ fontSize: '0.875rem', opacity: 0.9 }}>Completed Goals</div>
          </div>
          <div 
            className="stats-card"
            style={{ 
              textAlign: 'center',
              padding: '1rem',
              background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
              color: 'white',
              borderRadius: 'var(--border-radius)',
            }}
          >
            <div className="stats-number" style={{ fontSize: '2rem', fontWeight: 'bold' }}>{pendingCount}</div>
            <div className="stats-label" style={{ fontSize: '0.875rem', opacity: 0.9 }}>Active Goals</div>
          </div>
          <div 
            className="stats-card"
            style={{ 
              textAlign: 'center',
              padding: '1rem',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: 'white',
              borderRadius: 'var(--border-radius)',
            }}
          >
            <div className="stats-number" style={{ fontSize: '2rem', fontWeight: 'bold' }}>
              {goals.length > 0 ? Math.round((completedCount / goals.length) * 100) : 0}%
            </div>
            <div className="stats-label" style={{ fontSize: '0.875rem', opacity: 0.9 }}>Success Rate</div>
          </div>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="card" style={{ marginTop: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontWeight: '500', marginRight: '0.5rem' }}>Filter by:</span>
          {['all', 'pending', 'completed'].map(filterType => (
            <button
              key={filterType}
              onClick={() => setFilter(filterType)}
              className={`btn btn-sm ${filter === filterType ? 'btn-primary' : 'btn-secondary'}`}
            >
              {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            </button>
          ))}
          {categories.map(cat => (
            <button
              key={cat.value}
              onClick={() => setFilter(cat.value)}
              className={`btn btn-sm ${filter === cat.value ? 'btn-primary' : 'btn-secondary'}`}
              style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}
            >
              {cat.emoji} {cat.label}
              {categoryStats[cat.value]?.total > 0 && (
                <span style={{ 
                  background: 'rgba(255,255,255,0.3)', 
                  borderRadius: '50%',
                  padding: '0.125rem 0.375rem',
                  fontSize: '0.75rem',
                  marginLeft: '0.25rem'
                }}>
                  {categoryStats[cat.value].total}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Goals List */}
      <div className="card" style={{ marginTop: '1rem' }}>
        {filteredGoals.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎯</div>
            <p>
              {filter === 'completed' 
                ? 'No completed goals yet. Keep working towards your dreams!' 
                : filter === 'pending'
                ? 'No active goals. Create your first goal above!' 
                : filter === 'all'
                ? 'No goals yet. Start your journey by creating your first goal!'
                : `No goals in the ${getCategoryData(filter).label} category yet.`}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredGoals.map(goal => {
              const status = getGoalStatus(goal);
              const categoryData = getCategoryData(goal.category);
              
              return (
                <div 
                  key={goal._id}
                  style={{
                    padding: '1.5rem',
                    background: goal.completed ? 'var(--bg-secondary)' : 'var(--bg-primary)',
                    borderRadius: 'var(--border-radius-lg)',
                    border: `2px solid ${status.color}`,
                    borderLeftWidth: '6px',
                    opacity: goal.completed ? 0.8 : 1,
                    transition: 'var(--transition)',
                    position: 'relative'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                    <input
                      type="checkbox"
                      checked={goal.completed}
                      onChange={() => handleToggle(goal._id, goal.completed)}
                      style={{
                        width: '24px',
                        height: '24px',
                        marginTop: '0.25rem',
                        accentColor: status.color,
                        cursor: 'pointer'
                      }}
                    />
                    
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>{categoryData.emoji}</span>
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          color: 'white',
                          background: status.color,
                          padding: '0.25rem 0.5rem',
                          borderRadius: '12px'
                        }}>
                          {status.text}
                        </span>
                        <span style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-secondary)',
                          background: 'var(--bg-secondary)',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '12px'
                        }}>
                          {categoryData.label}
                        </span>
                      </div>
                      
                      <h3 style={{
                        fontSize: '1.25rem',
                        fontWeight: '600',
                        textDecoration: goal.completed ? 'line-through' : 'none',
                        color: goal.completed ? 'var(--text-secondary)' : 'var(--text-primary)',
                        marginBottom: '0.5rem'
                      }}>
                        {goal.title}
                      </h3>
                      
                      {goal.description && (
                        <p style={{
                          color: 'var(--text-secondary)',
                          lineHeight: '1.5',
                          marginBottom: '0.75rem',
                          textDecoration: goal.completed ? 'line-through' : 'none'
                        }}>
                          {goal.description}
                        </p>
                      )}
                      
                      {goal.deadline && (
                        <div style={{
                          fontSize: '0.875rem',
                          color: status.color,
                          fontWeight: '500',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}>
                          📅 Target: {new Date(goal.deadline).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                      )}
                    </div>
                    
                    <button 
                      onClick={() => handleDelete(goal._id)}
                      className="btn btn-danger btn-sm"
                    >
                      🗑️
                    </button>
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

export default GoalTracker;