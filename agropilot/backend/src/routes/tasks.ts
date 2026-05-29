import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../utils/authMiddleware';

const router = Router();
router.use(authMiddleware);

router.post('/', requireRole(['FARM_OWNER','FARM_MANAGER']), async (req, res) => {
  const { title, description, farmId, assignedToId, dueDate, attachments } = req.body;
  const task = await prisma.task.create({ data: { title, description, farmId, assignedToId, dueDate: dueDate ? new Date(dueDate) : null, attachments } });
  res.json(task);
});

router.get('/farm/:farmId', async (req, res) => {
  const { farmId } = req.params;
  const tasks = await prisma.task.findMany({ where: { farmId } });
  res.json(tasks);
});

router.patch('/:id/status', requireRole(['FARM_OWNER','FARM_MANAGER','WORKER']), async (req, res) => {
  const { id } = req.params; const { status } = req.body;
  const updated = await prisma.task.update({ where: { id }, data: { status } });
  res.json(updated);
});

router.get('/user/:userId', async (req, res) => {
  const { userId } = req.params;
  const tasks = await prisma.task.findMany({ where: { assignedToId: userId } });
  res.json(tasks);
});

export default router;
