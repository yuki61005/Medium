const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check (browser-friendly)
app.get('/api', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.json({
    ok: dbConnected,
    database: dbConnected ? 'connected' : 'disconnected',
    message: 'Medium Clone API',
    endpoints: ['/api/articles', '/api/auth'],
  });
});

// Reject API calls until MongoDB is ready
app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  res.status(503).json({
    message: 'Database not connected. Start MongoDB (see README) or set MONGO_URI in backend/.env',
  });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/articles', require('./routes/articles'));
app.use('/api/users', require('./routes/users'));
app.use('/api/library', require('./routes/library'));

// Connect DB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medium-clone';
mongoose
  .connect(MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    console.error('→ Install: brew tap mongodb/brew && brew install mongodb-community');
    console.error('→ Start:  brew services start mongodb-community');
  });

const PORT = process.env.PORT || 5001; // 5000 is used by macOS AirPlay Receiver
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
