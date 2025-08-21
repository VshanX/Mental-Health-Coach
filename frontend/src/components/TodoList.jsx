import React, { useState, useEffect } from 'react';
import { createTodo, getTodos, updateTodo, deleteTodo } from '../utils/api';

function TodoList() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // all, pending, completed

  useEffect(() => {
    getTodos()
      .then(res => setTodos(res.data))
      .catch(() => setError('Failed to fetch tasks.'));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) return setError('Task title is required!');
    
    setLoading(true);
    try {
      const res = await createTodo({ title, dueDate });
      setTodos([res.data, ...todos]);
      setTitle('');
      setDueDate('');
    } catch {
      setError('Failed to add task.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id, completed) => {
    try {
      const res = await updateTodo(id, { completed: !completed });
      setTodos(todos.map(todo => todo._id === id ? res.data : todo));
    } catch {
      setError('Failed to update task.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await deleteTodo(id);
      setTodos(todos.filter(todo => todo._id !== id));
    } catch {
      setError('Failed to delete task.');
    }
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'completed') return todo.completed;
    if (filter === 'pending') return !todo.completed;
    return true;
  });

  const completedCount = todos.filter(todo => todo.completed).length;
  const pendingCount = todos.length - completedCount;

  const isOverdue = (date) => {
    if (!date) return false;
    return new Date(date) < new Date() && !todos.find(t => t.dueDate === date)?.completed;
  };

  const getTaskPriority = (todo) => {
    if (!todo.dueDate) return 'normal';
    const daysUntilDue = Math.ceil((new Date(todo.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysUntilDue < 0) return 'overdue';
    if (daysUntilDue <= 1) return 'urgent';
    if (daysUntilDue <= 3) return 'high';
    return 'normal';
  };

  const priorityColors = {
    overdue: '#ef4444',
    urgent: '#f97316',
    high: '#eab308',
    normal: '#6b7280'
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">✅ To-Do List</h2>
          <p className="card-subtitle">Organize your tasks and boost productivity</p>
        </div>
        
        <form onSubmit={handleAdd} className="form">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.5rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                className="form-input"
                required
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="form-input"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>
          
          {error && <div className="alert alert-error">{error}</div>}
          
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? '🔄 Adding...' : '➕ Add Task'}
          </button>
        </form>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '1rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ 
              background: 'var(--success-color)', 
              color: 'white',
              padding: '0.5rem 1rem',
              borderRadius: 'var(--border-radius)',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}>
              ✅ {completedCount} Done
            </div>
            <div style={{ 
              background: 'var(--warning-color)', 
              color: 'white',
              padding: '0.5rem 1rem',
              borderRadius: 'var(--border-radius)',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}>
              ⏳ {pendingCount} Pending
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['all', 'pending', 'completed'].map(filterType => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType)}
                className={`btn btn-sm ${filter === filterType ? 'btn-primary' : 'btn-secondary'}`}
              >
                {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {filteredTodos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
              {filter === 'completed' ? '🎉' : filter === 'pending' ? '📝' : '📋'}
            </div>
            <p>
              {filter === 'completed' 
                ? 'No completed tasks yet. Get started above!' 
                : filter === 'pending'
                ? 'No pending tasks. Great job!' 
                : 'No tasks yet. Add your first task above!'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {filteredTodos.map(todo => {
              const priority = getTaskPriority(todo);
              return (
                <div 
                  key={todo._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '1rem',
                    background: todo.completed ? 'var(--bg-secondary)' : 'var(--bg-primary)',
                    borderRadius: 'var(--border-radius)',
                    border: `2px solid ${todo.completed ? 'var(--success-color)' : priorityColors[priority]}`,
                    borderLeftWidth: '4px',
                    opacity: todo.completed ? 0.8 : 1,
                    transition: 'var(--transition)'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggle(todo._id, todo.completed)}
                    style={{
                      width: '20px',
                      height: '20px',
                      marginRight: '1rem',
                      accentColor: 'var(--success-color)',
                      cursor: 'pointer'
                    }}
                  />
                  
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: '1.1rem',
                      fontWeight: '500',
                      textDecoration: todo.completed ? 'line-through' : 'none',
                      color: todo.completed ? 'var(--text-secondary)' : 'var(--text-primary)',
                      marginBottom: '0.25rem'
                    }}>
                      {todo.title}
                    </div>
                    
                    {todo.dueDate && (
                      <div style={{
                        fontSize: '0.875rem',
                        color: priority === 'overdue' ? '#ef4444' : 
                               priority === 'urgent' ? '#f97316' :
                               priority === 'high' ? '#eab308' : 'var(--text-secondary)',
                        fontWeight: priority === 'overdue' || priority === 'urgent' ? '600' : '400'
                      }}>
                        {priority === 'overdue' && '🔴 Overdue: '}
                        {priority === 'urgent' && '🟠 Due soon: '}
                        {priority === 'high' && '🟡 Due: '}
                        {priority === 'normal' && '📅 Due: '}
                        {new Date(todo.dueDate).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </div>
                    )}
                  </div>
                  
                  <button 
                    onClick={() => handleDelete(todo._id)}
                    className="btn btn-danger btn-sm"
                    style={{ marginLeft: '1rem' }}
                  >
                    🗑️
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default TodoList;