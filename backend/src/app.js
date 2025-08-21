const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Import routes
const chatgptRoutes = require('./routes/chatgpt');
app.use('/api/chatgpt', chatgptRoutes);

// User routes
const userRoutes = require('./routes/user');
app.use('/api/users', userRoutes);

// Mood routes
const moodRoutes = require('./routes/moods');
app.use('/api/moods', moodRoutes);

// Todo routes
const todoRoutes = require('./routes/todos');
app.use('/api/todos', todoRoutes);

// Goal routes
const goalRoutes = require('./routes/goals');
app.use('/api/goals', goalRoutes);

// Health check
app.get('/', (req, res) => {
  res.send('Mental Health Coach API is running');
});

module.exports = app;