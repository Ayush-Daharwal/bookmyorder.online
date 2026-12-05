import express from 'express';
import cors from 'cors';
import compression from 'compression';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Robustly find and load .env or env
const envPaths = [
  path.resolve(__dirname, '../.env'),
  path.resolve(__dirname, '../env'),
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), 'backend/.env'),
  path.resolve(process.cwd(), 'env'),
  path.resolve(process.cwd(), 'backend/env')
];

for (const p of envPaths) {
  if (fs.existsSync(p)) {
    dotenv.config({ path: p });
    break;
  }
}
dotenv.config();

import connectDB, { ensureDbConnected } from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import providerRoutes from './routes/providerRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import aiRoutes from './routes/aiRoutes.js';

const app = express();
app.set('trust proxy', 1);
app.use(compression({ threshold: 1024 }));

const configuredOrigins = (process.env.CORS_ORIGIN || process.env.FRONTEND_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (
        configuredOrigins.length === 0 ||
        configuredOrigins.includes(cleanOrigin) ||
        /^https?:\/\/localhost(:\d+)?$/i.test(cleanOrigin) ||
        /^https?:\/\/127\.0\.0\.1(:\d+)?$/i.test(cleanOrigin) ||
        /^https:\/\/([a-z0-9-]+\.)?bookmyorder\.online$/i.test(cleanOrigin) ||
        /^https:\/\/([a-z0-9-]+\.)+(pages\.dev|workers\.dev|vercel\.app|netlify\.app|onrender\.com|koyeb\.app|railway\.app)$/i.test(cleanOrigin)
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// Lightweight Health Check Endpoints (Render, UptimeRobot, cron-job.org every 10 mins)
const healthPayload = () => ({
  status: 'online',
  app: 'bookmyorder.online API',
  tagline: 'Skip The Queue',
  dbState: mongoose.connection.readyState === 1 ? 'connected' : 'connecting',
  uptimeSeconds: Math.round(process.uptime()),
  timestamp: new Date().toISOString(),
});

app.get('/', (req, res) => res.status(200).json(healthPayload()));
app.get('/health', (req, res) => res.status(200).json(healthPayload()));
app.get('/api/health', (req, res) => res.status(200).json(healthPayload()));

// Ensure MongoDB connection is ready before handling DB-backed routes
app.use('/api', async (req, res, next) => {
  const ready = await ensureDbConnected();
  if (!ready) {
    return res.status(503).json({
      message: 'Database is warming up or temporarily unreachable. Please retry in a few seconds.',
    });
  }
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/provider', providerRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);

const PORT = process.env.PORT || 5000;

// Bind port immediately so cloud hosts (Render) detect the open port fast, while connecting MongoDB in parallel
connectDB().catch((err) => console.error('[Startup DB Error]:', err.message));

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` 🚀 bookmyorder.online Backend running on port ${PORT}`);
  console.log(` 💚 Health Endpoints: /health and /api/health`);
  console.log(`=======================================================`);
});
