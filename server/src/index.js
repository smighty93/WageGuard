import './config/env.js';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import logRoutes from './routes/logRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);
app.use(express.json());

function requireDb(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: 'Database is not connected yet. Check server logs and MONGO_URI.',
    });
  }
  return next();
}

app.use('/api/health', healthRoutes);
app.use('/api/auth', requireDb, authRoutes);
app.use('/api/logs', requireDb, logRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.status ? err.message : 'Internal server error',
  });
});

connectDB();
app.listen(PORT, () => {
  console.log(`WageGuard server running on http://localhost:${PORT}`);
});
