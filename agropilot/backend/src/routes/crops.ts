import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../utils/authMiddleware';

const router = Router();
router.use(authMiddleware);

router.post('/', requireRole(['FARM_OWNER','FARM_MANAGER','SUPER_ADMIN']), async (req, res) => {
  try {
    const { name, sectionId, variety, cropVarietyId, plantingDate, expectedMaturityDays, fertilizerSchedule } = req.body;
    const crop = await prisma.cropCycle.create({ data: { name, sectionId, variety, cropVarietyId, plantingDate: new Date(plantingDate), expectedMaturityDays, fertilizerSchedule } });
    res.json(crop);
  } catch (err) { res.status(500).json({ error: 'Create failed', detail: err }); }
});

router.get('/section/:sectionId', async (req, res) => {
  const { sectionId } = req.params;
  const cycles = await prisma.cropCycle.findMany({ where: { sectionId }, include: { cropVariety: true } });
  res.json(cycles);
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const cycle = await prisma.cropCycle.findUnique({ where: { id }, include: { cropVariety: true } });
  if (!cycle) return res.status(404).json({ error: 'Not found' });
  res.json(cycle);
});

router.patch('/:id', requireRole(['FARM_OWNER','FARM_MANAGER','SUPER_ADMIN']), async (req, res) => {
  const { id } = req.params;
  const data = req.body;
  const updated = await prisma.cropCycle.update({ where: { id }, data });
  res.json(updated);
});

router.delete('/:id', requireRole(['SUPER_ADMIN','FARM_OWNER']), async (req, res) => {
  const { id } = req.params;
  await prisma.cropCycle.delete({ where: { id } });
  res.json({ ok: true });
});

export default router;
