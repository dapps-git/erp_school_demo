const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middlewares/errorHandler');
const User = require('./models/User');

// Load environment variables
dotenv.config();

const ensureDefaultAdmin = async () => {
  const adminEmail = (process.env.ADMIN_EMAIL || 'school@erpsolution.com').toLowerCase();
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
  if (!adminPasswordHash) return;

  const existing = await User.findOne({ email: adminEmail });
  if (!existing) {
    await User.create({
      name: 'Admin',
      email: adminEmail,
      password: adminPasswordHash,
      role: 'admin',
    });
    console.log(`[Auth] Default admin ensured in MongoDB: ${adminEmail}`);
  }
};

const app = express();

// Middlewares
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map((o) => o.trim())
  : '*';
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Support cPanel / Passenger subpath deployments (e.g. tweaki.pw/school_erp)
const basePath = process.env.BASE_PATH || '/school_erp';
app.use((req, res, next) => {
  if (basePath && req.url.startsWith(basePath)) {
    req.url = req.url.slice(basePath.length) || '/';
  }
  next();
});

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/classes', require('./routes/classRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/staff', require('./routes/staffRoutes'));
app.use('/api/salaries', require('./routes/salaryRoutes'));
app.use('/api/finance', require('./routes/financeRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));

// Root & Health check endpoints
app.get('/', (req, res) => {
  res.json({ status: 'OK', app: 'School CRM API' });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    app: 'School CRM API',
    time: new Date().toISOString(),
  });
});

// Central Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await ensureDefaultAdmin();
  app.listen(PORT, () => {
    console.log(`[Server] School CRM API Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
};

startServer();
