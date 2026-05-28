import { Router, Request, Response } from 'express';
import { Verification } from '../models/Verification';
import { protect, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/verifications — Submit a new verification (public, no auth)
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      workerId,
      verifierName,
      verifierEmail,
      verifierType,
      companyName,
      position,
      workProvided,
      behaviorNote,
      skillsNote,
      rating,
      paidAmount,
      paymentMethod,
      paymentPhone,
    } = req.body;

    if (!workerId || !verifierName || !verifierEmail || !workProvided || !behaviorNote || !skillsNote || !rating) {
      return res.status(400).json({ error: 'All required fields must be filled' });
    }

    let sorinaCommission = 0;
    let workerReceivedAmount = 0;
    if (paidAmount && Number(paidAmount) > 0) {
      sorinaCommission = Number(paidAmount) * 0.05;
      workerReceivedAmount = Number(paidAmount) - sorinaCommission;
    }

    const verification = await Verification.create({
      workerId,
      verifierName,
      verifierEmail,
      verifierType,
      companyName,
      position,
      workProvided,
      behaviorNote,
      skillsNote,
      rating: Number(rating),
      paidAmount: paidAmount ? Number(paidAmount) : undefined,
      paymentMethod,
      paymentPhone,
      sorinaCommission: paidAmount ? sorinaCommission : undefined,
      workerReceivedAmount: paidAmount ? workerReceivedAmount : undefined,
      status: paymentMethod === 'sorina_momo' ? 'approved' : 'pending',
    });

    return res.status(201).json({ success: true, verification });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/verifications — Get verifications for the logged-in worker or client
router.get('/', protect, async (req: AuthRequest, res: Response) => {
  try {
    const query = req.user.role === 'client' 
      ? { verifierEmail: req.user.email } 
      : { workerId: req.user._id };
    const verifications = await Verification.find(query).sort({ createdAt: -1 });
    return res.json(verifications);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/verifications/:id/approve — Admin approves a verification
router.patch('/:id/approve', protect, async (req: AuthRequest, res: Response) => {
  try {
    const verification = await Verification.findById(req.params.id);
    if (!verification) return res.status(404).json({ error: 'Verification not found' });

    verification.status = 'approved';
    await verification.save(); // triggers trust score recalc hook

    return res.json({ success: true, verification });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/verifications/:id/settle — Settle the 5% platform commission to approve the verification
router.patch('/:id/settle', protect, async (req: AuthRequest, res: Response) => {
  try {
    const verification = await Verification.findById(req.params.id);
    if (!verification) return res.status(404).json({ error: 'Verification not found' });

    if (verification.workerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You are not authorized to settle this commission' });
    }

    verification.status = 'approved';
    verification.paymentMethod = 'sorina_momo';
    await verification.save(); // triggers post-save hook to recalculate trust score

    return res.json({ success: true, verification });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
