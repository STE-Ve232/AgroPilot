import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../utils/authMiddleware';

const router = Router();
router.use(authMiddleware);

router.post('/', requireRole(['FARM_OWNER','FARM_MANAGER','SUPER_ADMIN']), async (req, res) => {
  const { name, species, breed, animalBreedId, batchSize, sectionId, birthDate, vaccinationSchedule } = req.body;
  const batch = await prisma.livestockBatch.create({ data: { name, species, breed, animalBreedId, batchSize, sectionId, birthDate: birthDate ? new Date(birthDate) : null, vaccinationSchedule } });
  res.json(batch);
});

router.get('/section/:sectionId', async (req, res) => {
  const { sectionId } = req.params;
  const list = await prisma.livestockBatch.findMany({ where: { sectionId }, include: { animalBreed: true } });
  res.json(list);
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const batch = await prisma.livestockBatch.findUnique({ where: { id }, include: { animalBreed: true } });
  if (!batch) return res.status(404).json({ error: 'Not found' });
  res.json(batch);
});

router.patch('/:id', requireRole(['FARM_OWNER','FARM_MANAGER','SUPER_ADMIN']), async (req, res) => {
  const { id } = req.params;
  const data = req.body;
  const updated = await prisma.livestockBatch.update({ where: { id }, data });
  res.json(updated);
});

router.delete('/:id', requireRole(['SUPER_ADMIN','FARM_OWNER']), async (req, res) => {
  const { id } = req.params;
  await prisma.livestockBatch.delete({ where: { id } });
  res.json({ ok: true });
});

export default router;
