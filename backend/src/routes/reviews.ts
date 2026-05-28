import { Router, Response } from 'express';
import { Review } from '../models/Review';
import { Verification } from '../models/Verification';
import { protect, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/reviews — Get reviews for logged-in worker, including approved verifications
router.get('/', protect, async (req: AuthRequest, res: Response) => {
  try {
    // 1. Fetch manual reviews
    const dbReviews = await Review.find({ workerId: req.user._id })
      .populate('clientId', 'name avatar')
      .lean();

    // 2. Fetch approved verifications
    const verifications = await Verification.find({ 
      workerId: req.user._id, 
      status: 'approved' 
    }).lean();

    // 3. Map verifications into standard review formats
    const verificationReviews = verifications.map((v: any) => ({
      _id: v._id,
      clientId: {
        name: v.verifierName,
        avatar: null, // Verifier avatar is usually default/initial
      },
      rating: v.rating,
      comment: `Work Provided: ${v.workProvided}. Skills: ${v.skillsNote}. Behavior: ${v.behaviorNote}`,
      createdAt: v.createdAt,
    }));

    // 4. Merge and sort chronologically (newest first)
    const allReviews = [...dbReviews, ...verificationReviews].sort(
      (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const avgRating =
      allReviews.length > 0
        ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
        : 0;

    return res.json({ 
      reviews: allReviews, 
      avgRating: avgRating.toFixed(1), 
      total: allReviews.length 
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/reviews — Submit a review
router.post('/', protect, async (req: AuthRequest, res: Response) => {
  try {
    const { workerId, rating, comment, jobId } = req.body;
    const review = await Review.create({
      workerId,
      clientId: req.user._id,
      jobId,
      rating,
      comment,
    });
    return res.status(201).json({ success: true, review });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
