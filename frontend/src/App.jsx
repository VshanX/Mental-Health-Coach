import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import ChatBot from './components/ChatBot';
import Register from './pages/Register';
import Login from './pages/Login';
import MoodTracker from './components/MoodTracker';
import TodoList from './components/TodoList';
import GoalTracker from './components/GoalTracker';
import './App.css'

function Navigation({ auth, logout }) {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          🧠 MindfulCoach
        </Link>
        <ul className="navbar-nav">
          {auth ? (
            <>
              <li>
                <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
                  💬 Chat
                </Link>
              </li>
              <li>
                <Link to="/moods" className={`nav-link ${location.pathname === '/moods' ? 'active' : ''}`}>
                  😊 Mood Tracker
                </Link>
              </li>
              <li>
                <Link to="/todos" className={`nav-link ${location.pathname === '/todos' ? 'active' : ''}`}>
                  ✅ To-Do List
                </Link>
              </li>
              <li>
                <Link to="/goals" className={`nav-link ${location.pathname === '/goals' ? 'active' : ''}`}>
                  🎯 Goals
                </Link>
              </li>
              <li>
                <button onClick={logout} className="logout-btn">
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login" className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}>
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className={`nav-link ${location.pathname === '/register' ? 'active' : ''}`}>
                  Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}

function App() {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('token');
    return token ? { token } : null;
  });

  const logout = () => {
    localStorage.removeItem('token');
    setAuth(null);
  };

  return (
    <Router>
      <div className="app">
        <Navigation auth={auth} logout={logout} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={auth ? <ChatBot /> : <Login setAuth={setAuth} />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login setAuth={setAuth} />} />
            <Route path="/moods" element={auth ? <MoodTracker /> : <Login setAuth={setAuth} />} />
            <Route path="/todos" element={auth ? <TodoList /> : <Login setAuth={setAuth} />} />
            <Route path="/goals" element={auth ? <GoalTracker /> : <Login setAuth={setAuth} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;