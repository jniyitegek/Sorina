import { Router, Request, Response } from 'express';
import { Job } from '../models/Job';
import { protect, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/jobs — List all open jobs (filterable)
router.get('/', async (req: Request, res: Response) => {
  try {
    const { category, urgency, search, clientId } = req.query;
    const filter: any = {};

    if (clientId) {
      filter.clientId = clientId;
    } else {
      filter.status = 'open';
    }

    if (category && category !== 'All') filter.category = category;
    if (urgency) filter.urgency = urgency;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const jobs = await Job.find(filter)
      .populate('clientId', 'name avatar')
      .sort({ createdAt: -1 });

    return res.json(jobs);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/jobs/:id — Single job details
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const job = await Job.findById(req.params.id).populate('clientId', 'name avatar');
    if (!job) return res.status(404).json({ error: 'Job not found' });
    return res.json(job);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/jobs — Post a new job (auth required)
router.post('/', protect, async (req: AuthRequest, res: Response) => {
  try {
    const { title, location, budget, category, urgency, description } = req.body;
    const job = await Job.create({
      title,
      clientId: req.user._id,
      location,
      budget,
      category,
      urgency,
      description,
    });
    return res.status(201).json({ success: true, job });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
