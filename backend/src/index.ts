import express, { Express, Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import passport from 'passport';
import path from 'path';
import fs from 'fs';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 5001;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(passport.initialize());

// Serve static uploads
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// ─── Routes ──────────────────────────────────────────────────
app.use('/api', routes);

// ─── Health Check ────────────────────────────────────────────
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    message: 'SORINA API is running',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// ─── Error Handler ───────────────────────────────────────────
app.use(errorHandler);

// ─── MongoDB Connection + Server Start ───────────────────────
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sorina');
    console.log('✅ MongoDB connected');

    // Retroactive migration to assign 6-digit SORINA IDs to any users without one
    const { User } = await import('./models/User');
    const usersWithoutId = await User.find({ $or: [{ sorinaId: { $exists: false } }, { sorinaId: null }] });
    if (usersWithoutId.length > 0) {
      console.log(`🔧 Found ${usersWithoutId.length} users without a SORINA ID. Generating retroactively...`);
      for (const u of usersWithoutId) {
        let isUnique = false;
        let code = '';
        while (!isUnique) {
          const randomNum = Math.floor(100000 + Math.random() * 900000);
          code = randomNum.toString();
          const existing = await User.findOne({ sorinaId: code });
          if (!existing) {
            isUnique = true;
          }
        }
        u.sorinaId = code;
        await u.save();
        console.log(`   Assigned SORINA ID ${code} to user: ${u.name}`);
      }
    }

    app.listen(port, () => {
      console.log(`⚡️ SORINA API running at http://localhost:${port}`);
      console.log(`   Health: http://localhost:${port}/health`);
    });
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB:', err);
    process.exit(1);
  }
};

startServer();
