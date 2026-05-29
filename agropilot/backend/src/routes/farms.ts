import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../utils/authMiddleware';

const router = Router();

router.use(authMiddleware);

router.post('/', requireRole(['FARM_OWNER','SUPER_ADMIN','FARM_MANAGER']), async (req, res) => {
  const { name, sizeInHa, location } = req.body;
  const ownerId = req.user.userId;
  const farm = await prisma.farm.create({ data: { name, sizeInHa, location, ownerId } });
  res.json(farm);
});

router.get('/', async (req, res) => {
  const farms = await prisma.farm.findMany({ include: { sections: true } });
  res.json(farms);
});

router.post('/:farmId/sections', requireRole(['FARM_OWNER','SUPER_ADMIN','FARM_MANAGER']), async (req, res) => {
  const { farmId } = req.params;
  const { name, size, gps, capacity, managerId } = req.body;
  const section = await prisma.farmSection.create({ data: { name, size, gps, capacity, managerId, farmId } });
  res.json(section);
});

export default router;
