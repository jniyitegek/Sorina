import { Router, Response } from 'express';
import { Application } from '../models/Application';
import { Job } from '../models/Job';
import { protect, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/applications — Submit a new job application (worker only)
router.post('/', protect, async (req: AuthRequest, res: Response) => {
  try {
    const { jobId, message, proposedRate, phone } = req.body;
    if (!jobId || !message) {
      return res.status(400).json({ error: 'Job ID and message are required' });
    }

    // Verify job exists and is open
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    if (job.status !== 'open') {
      return res.status(400).json({ error: 'Job is no longer open for applications' });
    }

    // Prevent client applying to their own job
    if (job.clientId.toString() === req.user._id.toString()) {
      return res.status(400).json({ error: 'You cannot apply to your own job' });
    }

    // Check if worker has already applied
    const existing = await Application.findOne({ jobId, workerId: req.user._id });
    if (existing) {
      return res.status(400).json({ error: 'You have already applied for this job' });
    }

    const application = await Application.create({
      jobId,
      workerId: req.user._id,
      message,
      proposedRate,
      phone: phone || req.user.phone,
    });

    return res.status(201).json({ success: true, application });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/applications/job/:jobId — Get all applications for a specific job (poster only)
router.get('/job/:jobId', protect, async (req: AuthRequest, res: Response) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Verify that the logged-in user is the client who posted the job
    if (job.clientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You are not authorized to view applications for this job' });
    }

    const applications = await Application.find({ jobId: req.params.jobId })
      .populate({
        path: 'workerId',
        select: 'name avatar email phone sorinaId'
      })
      .sort({ createdAt: -1 });

    return res.json(applications);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/applications/my-applications — Get all applications submitted by the logged-in worker
router.get('/my-applications', protect, async (req: AuthRequest, res: Response) => {
  try {
    const applications = await Application.find({ workerId: req.user._id })
      .populate('jobId')
      .sort({ createdAt: -1 });
    return res.json(applications);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/applications/:id/status — Approve or reject an application
router.patch('/:id/status', protect, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body; // 'accepted' | 'rejected'
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const application = await Application.findById(req.params.id).populate('jobId');
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const job = application.jobId as any;
    if (!job) {
      return res.status(404).json({ error: 'Job associated with this application not found' });
    }

    // Verify that the logged-in user is the client who posted the job
    if (job.clientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You are not authorized to modify this application' });
    }

    application.status = status;
    await application.save();

    // If accepted, update the job status and link the assigned worker
    if (status === 'accepted') {
      await Job.findByIdAndUpdate(job._id, {
        status: 'active',
        assignedWorkerId: application.workerId,
      });

      // Optionally, reject all other pending applications for this job
      await Application.updateMany(
        { jobId: job._id, _id: { $ne: application._id }, status: 'pending' },
        { status: 'rejected' }
      );
    }

    return res.json({ success: true, application });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
