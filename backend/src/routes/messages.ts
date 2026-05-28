import { Router, Response } from 'express';
import { Message } from '../models/Message';
import { protect, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/messages — Get all thread summaries for the logged-in user
router.get('/', protect, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user._id.toString();
    // Get last message from each thread
    const threads = await Message.aggregate([
      { $match: { threadId: { $regex: userId } } },
      { $sort: { createdAt: -1 } },
      { $group: { _id: '$threadId', lastMessage: { $first: '$$ROOT' } } },
      { $replaceRoot: { newRoot: '$lastMessage' } },
      { $lookup: { from: 'users', localField: 'senderId', foreignField: '_id', as: 'sender' } },
      { $lookup: { from: 'users', localField: 'receiverId', foreignField: '_id', as: 'receiver' } },
      { $unwind: '$sender' },
      { $unwind: '$receiver' },
    ]);
    return res.json(threads);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/messages/:threadId — Get messages in a specific thread
router.get('/:threadId', protect, async (req: AuthRequest, res: Response) => {
  try {
    const messages = await Message.find({ threadId: req.params.threadId })
      .populate('senderId', 'name avatar')
      .sort({ createdAt: 1 });

    // Mark all as read
    await Message.updateMany(
      { threadId: req.params.threadId, receiverId: req.user._id, read: false },
      { read: true }
    );

    return res.json(messages);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/messages/send — Send a new message
router.post('/send', protect, async (req: AuthRequest, res: Response) => {
  try {
    const { receiverId, content } = req.body;
    const senderId = req.user._id.toString();
    // Create consistent threadId (sorted pair)
    const threadId = [senderId, receiverId].sort().join('_');

    const message = await Message.create({
      senderId: req.user._id,
      receiverId,
      threadId,
      content,
    });

    return res.status(201).json({ success: true, message });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
