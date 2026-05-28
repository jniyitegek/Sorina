import { Router, Response } from 'express';
import { User } from '../models/User';
import { WorkerProfile } from '../models/WorkerProfile';
import { Verification } from '../models/Verification';
import { Review } from '../models/Review';
import { protect, AuthRequest } from '../middleware/auth';
import { uploadFile } from '../services/fileUpload';
import jwt from 'jsonwebtoken';

const router = Router();

async function decorateProfileWithTrustStatus(profileObj: any) {
  const profile = profileObj.toObject ? profileObj.toObject() : profileObj;
  const userId = profile.userId?._id || profile.userId;
  if (!userId) return profile;

  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const overdueVerification = await Verification.findOne({
    workerId: userId,
    status: 'pending',
    createdAt: { $lt: twentyFourHoursAgo }
  });

  if (overdueVerification) {
    profile.trustScore = 0;
    profile.untrusted = true;
    profile.unsettledCommission = true;
  }
  return profile;
}

// GET /api/workers — List all public verified workers
router.get('/', async (req, res) => {
  try {
    const profiles = await WorkerProfile.find({ isPublicCV: true })
      .populate('userId', 'name avatar sorinaId')
      .sort({ trustScore: -1 });

    const decorated = [];
    for (const p of profiles) {
      decorated.push(await decorateProfileWithTrustStatus(p));
    }
    return res.json(decorated);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/workers/lookup/:sorinaId — Look up worker by 6-digit SORINA ID
router.get('/lookup/:sorinaId', async (req, res) => {
  try {
    const user = await User.findOne({ sorinaId: req.params.sorinaId, role: 'worker' }).select('name avatar email');
    if (!user) return res.status(404).json({ error: 'Worker not found with this SORINA ID' });

    const profile = await WorkerProfile.findOne({ userId: user._id }).select('specialization location verified');
    return res.json({ user, profile });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/workers/:id — Public profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-googleId -__v');
    if (!user) return res.status(404).json({ error: 'Worker not found' });

    const profile = await WorkerProfile.findOne({ userId: user._id });
    if (!profile) {
      return res.json({ user, profile: { specialization: 'Employer', location: 'Rwanda' } });
    }

    const decorated = await decorateProfileWithTrustStatus(profile);
    return res.json({ user, profile: decorated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// PUT /api/workers/:id — Update profile (auth required, own profile only)
router.put('/:id', protect, async (req: AuthRequest, res: Response) => {
  if (req.user._id.toString() !== req.params.id) {
    return res.status(403).json({ error: 'Not authorized to edit this profile' });
  }
  try {
    const { name, avatar, phone, email } = req.body;
    const { specialization, location, bio, skills, onboardingComplete, nationalIdNumber, nationalIdDocument } = req.body;

    const userUpdates: any = {};
    if (phone !== undefined) {
      if (phone.trim() === '') {
        return res.status(400).json({ error: 'Phone number is mandatory' });
      }
      userUpdates.phone = phone;
    }
    if (name) userUpdates.name = name;
    if (avatar) userUpdates.avatar = avatar;
    if (email) userUpdates.email = email;

    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(req.params.id, userUpdates);
    }
    
    // Build update object dynamically to only update provided fields
    const profileUpdates: any = { specialization, location, bio, skills };
    if (onboardingComplete !== undefined) profileUpdates.onboardingComplete = onboardingComplete;
    if (nationalIdNumber !== undefined) profileUpdates.nationalIdNumber = nationalIdNumber;
    
    if (nationalIdDocument !== undefined) {
      // If it is a base64 document, upload to Supabase and get public URL
      if (nationalIdDocument.startsWith('data:')) {
        const fileExt = nationalIdDocument.split(';')[0].split('/')[1] || 'png';
        const storagePath = `national-ids/${req.params.id}_id.${fileExt}`;
        profileUpdates.nationalIdDocument = await uploadFile(nationalIdDocument, storagePath);
      } else {
        profileUpdates.nationalIdDocument = nationalIdDocument;
      }
    }

    const updatedProfile = await WorkerProfile.findOneAndUpdate(
      { userId: req.params.id },
      profileUpdates,
      { new: true }
    );
    return res.json({ success: true, profile: updatedProfile });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/workers/:id/visibility — Toggle public CV
router.patch('/:id/visibility', protect, async (req: AuthRequest, res: Response) => {
  if (req.user._id.toString() !== req.params.id) {
    return res.status(403).json({ error: 'Not authorized' });
  }
  try {
    const profile = await WorkerProfile.findOne({ userId: req.params.id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    profile.isPublicCV = !profile.isPublicCV;
    await profile.save();
    return res.json({ isPublicCV: profile.isPublicCV });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/workers/:id/cv — Full SORINA CV (only if public OR self)
router.get('/:id/cv', async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.params.id).select('-googleId -__v');
    if (!user) return res.status(404).json({ error: 'Worker not found' });

    const profile = await WorkerProfile.findOne({ userId: user._id });
    if (!profile) return res.status(404).json({ error: 'Worker profile not found' });

    let isOwner = false;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      const token = req.headers.authorization.split(' ')[1];
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
        if (decoded.id === req.params.id) {
          isOwner = true;
        }
      } catch (e) {}
    }

    if (!profile.isPublicCV && !isOwner) {
      return res.status(403).json({ error: 'This CV is not public' });
    }

    const verifications = await Verification.find({
      workerId: user._id,
      status: 'approved',
    }).sort({ createdAt: -1 });

    const reviews = await Review.find({ workerId: user._id })
      .populate('clientId', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(5);

    const decorated = await decorateProfileWithTrustStatus(profile);
    return res.json({ user, profile: decorated, verifications, reviews });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
