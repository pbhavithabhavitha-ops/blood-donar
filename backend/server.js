require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const { connectDB } = require('./config/db');
const errorHandler = require('./middleware/errorMiddleware');
const { generalLimiter } = require('./middleware/rateLimiter');

// Import routes
const authRoutes = require('./routes/authRoutes');
const donorRoutes = require('./routes/donorRoutes');
const bloodRequestRoutes = require('./routes/bloodRequestRoutes');
const searchRoutes = require('./routes/searchRoutes');
const adminRoutes = require('./routes/adminRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();

// Frontend root – one level up from /backend
const FRONTEND_DIR = path.join(__dirname, '..');

// Security middleware – relaxed CSP so local HTML/JS/CSS loads without issues
app.use(helmet({
    contentSecurityPolicy: false // disable strict CSP for local development
}));

// CORS – allow same-origin (no origin header) and any listed origins
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5000').split(',').map(o => o.trim());
app.use(cors({ 
    origin: (origin, callback) => !origin || allowedOrigins.includes(origin) ? callback(null, true) : callback(new Error('CORS origin not allowed')),
    credentials: true
}));

app.use(generalLimiter);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));

// ─── Serve static frontend files ────────────────────────────────────────────
app.use(express.static(FRONTEND_DIR));

// Health check
app.get('/health', (req, res) => res.json({ 
    success: true, 
    message: 'Blood Donor Finder API is running',
    environment: process.env.NODE_ENV,
    uptime: process.uptime()
}));

// ─── API Routes ──────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/donors', donorRoutes);
app.use('/api/v1/blood-requests', bloodRequestRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/analytics', analyticsRoutes);

// ─── Catch-all: serve index.html for any non-API route ──────────────────────
app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({ success: false, message: 'Route not found' });
    }
    res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

// Error handler
app.use(errorHandler);

const port = process.env.PORT || 5000;
async function start() {
  try { 
      await connectDB(); 
      app.listen(port, () => console.log(`BloodLink API listening on port ${port} in ${process.env.NODE_ENV} mode`)); 
  }
  catch (error) { 
      console.error(`Unable to start API: ${error.message}`); 
      process.exit(1); 
  }
}
start();
