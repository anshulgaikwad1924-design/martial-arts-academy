require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const branchRoutes = require('./routes/branches');
const instructorRoutes = require('./routes/instructors');
const attendanceRoutes = require('./routes/attendance');
const feeRoutes = require('./routes/fees');
const scheduleRoutes = require('./routes/schedule');
const notificationRoutes = require('./routes/notifications');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded photos
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Root health check
app.get('/', (req, res) => {
  res.json({
    name: 'Martial Arts Academy Management API',
    version: '1.0.0',
    status: 'running',
    docs: {
      health: '/api/health',
      auth: '/api/auth/login',
      students: '/api/students',
      branches: '/api/branches',
      instructors: '/api/instructors',
      attendance: '/api/attendance/:date',
      fees: '/api/fees/pending',
      schedule: '/api/schedule',
      today: '/api/schedule/today',
      notifications: '/api/notifications/whatsapp',
      dashboard: '/api/dashboard/stats',
    },
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/instructors', instructorRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found', path: req.path });
});

// Error handler
app.use((err, req, res, _next) => {
  console.error('❌ Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🥋 Martial Arts Academy API running on http://localhost:${PORT}`);
  console.log(`📖 API docs at http://localhost:${PORT}/`);
});
