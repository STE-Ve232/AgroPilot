import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware } from '../utils/authMiddleware';

const router = Router();
router.use(authMiddleware);

router.get('/user/:userId', async (req, res) => {
  const { userId } = req.params;
  const notifications = await prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  res.json(notifications);
});

router.patch('/:id/read', async (req, res) => {
  const { id } = req.params;
  const updated = await prisma.notification.update({ where: { id }, data: { read: true } });
  res.json(updated);
});

router.post('/', async (req, res) => {
  const { userId, farmId, type, payload } = req.body;
  const note = await prisma.notification.create({ data: { userId, farmId, type, payload, read: false } });
  res.json(note);
});

export default router;
