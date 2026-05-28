import { Router, Request, Response } from 'express';
import { User } from '../models/User';
import { WorkerProfile } from '../models/WorkerProfile';
import { generateToken } from '../middleware/auth';

import bcrypt from 'bcryptjs';

// This is called by the Next.js frontend after Google OAuth succeeds
const router = Router();

// Helper function to generate unique 6-digit SORINA ID
async function generateUniqueSorinaId(): Promise<string> {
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
  return code;
}

// POST /api/auth/register — Traditional Signup
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password and role are required' });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already in use' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate unique 6-digit SORINA ID
    const sorinaId = await generateUniqueSorinaId();

    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: role || 'worker',
      sorinaId
    });

    // Auto-create empty worker profile if they are a worker
    if (user.role === 'worker') {
      await WorkerProfile.create({ userId: user._id });
    }

    const token = generateToken(user._id.toString());
    return res.status(201).json({ token, user });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login — Traditional Signin
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user || !user.password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user._id.toString());
    return res.json({ token, user });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/google-signin', async (req: Request, res: Response) => {
  try {
    const { googleId, email, name, avatar, role } = req.body;

    if (!googleId || !email) {
      return res.status(400).json({ error: 'googleId and email are required' });
    }

    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (user) {
      // Update profile picture if changed
      if (avatar && user.avatar !== avatar) {
        user.avatar = avatar;
        await user.save();
      }
    } else {
      // New user — create account
      const sorinaId = await generateUniqueSorinaId();
      user = await User.create({
        googleId,
        email,
        name,
        avatar,
        role: role || 'worker',
        sorinaId
      });
      // Auto-create empty worker profile if worker
      if (user.role === 'worker') {
        await WorkerProfile.create({ userId: user._id });
      }
    }

    const token = generateToken(user._id.toString());
    return res.json({ token, user });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
