import React, { useState } from 'react';
import { registerUser } from '../utils/api';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      await registerUser(form);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="card" style={{ maxWidth: '400px', margin: '2rem auto', textAlign: 'center' }}>
        <div style={{ padding: '2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
          <h2 className="card-title" style={{ color: 'var(--success-color)' }}>
            Registration Successful!
          </h2>
          <p className="card-subtitle">
            Redirecting you to login page...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: '400px', margin: '2rem auto' }}>
      <div className="card-header">
        <h2 className="card-title">Create Account</h2>
        <p className="card-subtitle">Join us to start your mental wellness journey</p>
      </div>
      
      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label className="form-label">Username</label>
          <input 
            name="username" 
            placeholder="Choose a username" 
            value={form.username} 
            onChange={handleChange} 
            className="form-input"
            required 
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input 
            name="email" 
            type="email" 
            placeholder="Enter your email" 
            value={form.email} 
            onChange={handleChange} 
            className="form-input"
            required 
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Password</label>
          <input 
            name="password" 
            type="password" 
            placeholder="Create a strong password" 
            value={form.password} 
            onChange={handleChange} 
            className="form-input"
            required 
          />
        </div>
        
        {error && <div className="alert alert-error">{error}</div>}
        
        <button 
          type="submit" 
          className="btn btn-primary btn-lg"
          disabled={loading}
        >
          {loading ? '🔄 Creating Account...' : '🚀 Create Account'}
        </button>
        
        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '500' }}>
              Sign in here
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}

export default Register;