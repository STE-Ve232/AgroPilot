import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware } from '../utils/authMiddleware';

const router = Router();
router.use(authMiddleware);

router.get('/me', async (req, res) => {
  const userId = req.user?.userId;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true, role: true } });
  res.json(user);
});

router.get('/', async (req, res) => {
  const users = await prisma.user.findMany({ select: { id: true, email: true, name: true, role: true } });
  res.json(users);
});

export default router;
