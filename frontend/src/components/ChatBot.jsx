import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/chatgpt';

function ChatBot() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I\'m your mental health companion. How are you feeling today? I\'m here to listen and support you. 💚'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    
    const userMessage = { role: 'user', content: input };
    setMessages((msgs) => [...msgs, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await axios.post(API_URL, { message: input });
      setMessages((msgs) => [...msgs, { role: 'assistant', content: data.reply }]);
    } catch (error) {
      setMessages((msgs) => [...msgs, { 
        role: 'assistant', 
        content: 'I\'m sorry, I\'m having trouble connecting right now. Please try again in a moment. 🤗' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="card" style={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
      <div className="card-header">
        <h2 className="card-title">💬 Mental Health Chat</h2>
        <p className="card-subtitle">Share your thoughts and feelings in a safe space</p>
      </div>
      
      <div 
        className="chat-messages" 
        style={{ 
          flex: 1, 
          overflowY: 'auto', 
          padding: '1rem', 
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--border-radius)',
          marginBottom: '1rem'
        }}
      >
        {messages.map((msg, i) => (
          <div 
            key={i} 
            className={`message ${msg.role}`}
            style={{
              display: 'flex',
              marginBottom: '1rem',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
            }}
          >
            <div
              style={{
                maxWidth: '70%',
                padding: '0.75rem 1rem',
                borderRadius: '1rem',
                background: msg.role === 'user' 
                  ? 'var(--primary-color)' 
                  : 'white',
                color: msg.role === 'user' 
                  ? 'white' 
                  : 'var(--text-primary)',
                boxShadow: 'var(--shadow-sm)',
                border: msg.role === 'assistant' 
                  ? '1px solid var(--border-color)' 
                  : 'none',
                borderTopRightRadius: msg.role === 'user' ? '0.25rem' : '1rem',
                borderTopLeftRadius: msg.role === 'assistant' ? '0.25rem' : '1rem'
              }}
            >
              <div style={{ 
                fontSize: '0.75rem', 
                opacity: 0.8, 
                marginBottom: '0.25rem',
                fontWeight: '500'
              }}>
                {msg.role === 'user' ? '👤 You' : '🤖 Assistant'}
              </div>
              <div style={{ lineHeight: '1.5' }}>
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '1rem' }}>
            <div
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '1rem',
                background: 'white',
                border: '1px solid var(--border-color)',
                borderTopLeftRadius: '0.25rem'
              }}
            >
              <div style={{ 
                fontSize: '0.75rem', 
                opacity: 0.8, 
                marginBottom: '0.25rem',
                fontWeight: '500'
              }}>
                🤖 Assistant
              </div>
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
                Thinking...
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      <div className="chat-input" style={{ display: 'flex', gap: '0.5rem' }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Share how you're feeling or ask me anything..."
          className="form-textarea"
          style={{ 
            flex: 1, 
            minHeight: '50px',
            resize: 'none',
            borderRadius: '25px',
            padding: '0.75rem 1rem'
          }}
          disabled={loading}
        />
        <button 
          onClick={sendMessage} 
          disabled={loading || !input.trim()}
          className="btn btn-primary"
          style={{ 
            borderRadius: '50%',
            width: '50px',
            height: '50px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0
          }}
        >
          {loading ? '⏳' : '📤'}
        </button>
      </div>
      
      <style jsx>{`
        .typing-indicator {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-style: italic;
        }
        
        .typing-indicator span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--primary-color);
          animation: typing 1.4s infinite ease-in-out;
        }
        
        .typing-indicator span:nth-child(1) {
          animation-delay: -0.32s;
        }
        
        .typing-indicator span:nth-child(2) {
          animation-delay: -0.16s;
        }
        
        @keyframes typing {
          0%, 80%, 100% {
            transform: scale(0);
            opacity: 0.5;
          }
          40% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

export default ChatBot;