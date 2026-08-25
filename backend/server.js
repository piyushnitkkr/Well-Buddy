require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');

const connectDB = require('./config/db');
const ChatLog = require('./models/ChatLog');
const { initFirebase } = require('./config/firebase');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const ocrRoutes = require('./routes/ocrRoutes');
const healthRoutes = require('./routes/healthRoutes');
const chatRoutes = require('./routes/chatRoutes');
const errorHandler = require('./middleware/errorHandler');

// Initialize Firebase Admin
initFirebase();

// Connect to MongoDB
connectDB();

// ─── Cron Jobs ───────────────────────────────────────────────────────────────
// Clear chat logs older than 24 hours every hour
const cleanupOldChatLogs = async () => {
  try {
    if (require('mongoose').connection.readyState !== 1) return;
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const result = await ChatLog.deleteMany({ updatedAt: { $lt: twentyFourHoursAgo } });
    if (result.deletedCount > 0) {
      console.log(`🧹 Cron: Deleted ${result.deletedCount} chat logs older than 24 hours.`);
    }
  } catch (err) {
    console.error('❌ Cron: Error deleting old chat logs:', err.message);
  }
};
cron.schedule('0 * * * *', cleanupOldChatLogs);


const app = express();

// ─── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting: 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
app.use('/api', limiter);

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Logging ──────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'WellBuddy API is running 🚀',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/medicines', medicineRoutes);
app.use('/api/v1/ocr', ocrRoutes);
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/chat', chatRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start Cron Jobs ─────────────────────────────────────────────────────────
require('./jobs/reminderJob');

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n✅ WellBuddy API running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`🌿 Environment: ${process.env.NODE_ENV}\n`);
});

module.exports = app;
