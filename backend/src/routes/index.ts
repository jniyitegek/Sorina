import { Router } from 'express';
import authRoutes from './auth';
import workerRoutes from './workers';
import verificationRoutes from './verifications';
import jobRoutes from './jobs';
import reviewRoutes from './reviews';
import messageRoutes from './messages';
import applicationRoutes from './applications';

const router = Router();

router.use('/auth', authRoutes);
router.use('/workers', workerRoutes);
router.use('/verifications', verificationRoutes);
router.use('/jobs', jobRoutes);
router.use('/reviews', reviewRoutes);
router.use('/messages', messageRoutes);
router.use('/applications', applicationRoutes);

export default router;
