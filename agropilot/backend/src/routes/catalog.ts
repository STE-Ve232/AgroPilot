import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../utils/authMiddleware';

const router = Router();
router.use(authMiddleware);

const buildFilter = (query: any) => {
  const where: any = { AND: [] };
  const q = String(query.q || '').trim();
  if (q) {
    where.AND.push({
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { purpose: { contains: q, mode: 'insensitive' } },
        { climateSuitability: { contains: q, mode: 'insensitive' } },
        { diseaseSusceptibility: { contains: q, mode: 'insensitive' } },
      ],
    });
  }
  if (query.categoryId) {
    where.AND.push({ categoryId: String(query.categoryId) });
  }
  if (query.minMaturity) {
    where.AND.push({ maturityDays: { gte: Number(query.minMaturity) } });
  }
  if (query.maxMaturity) {
    where.AND.push({ maturityDays: { lte: Number(query.maxMaturity) } });
  }
  if (query.purpose) {
    where.AND.push({ purpose: { contains: String(query.purpose), mode: 'insensitive' } });
  }
  return where.AND.length ? where : {};
};

router.get('/animals/categories', async (req, res) => {
  const categories = await prisma.animalCategory.findMany({ include: { breeds: true }, orderBy: { name: 'asc' } });
  res.json(categories);
});

router.get('/animals/categories/:categoryId/breeds', async (req, res) => {
  const { categoryId } = req.params;
  const breeds = await prisma.animalBreed.findMany({ where: { categoryId }, include: { category: true } });
  res.json(breeds);
});

router.get('/animals/breeds/:id', async (req, res) => {
  const { id } = req.params;
  const breed = await prisma.animalBreed.findUnique({ where: { id }, include: { category: true, healthGuides: true, vaccinations: true } });
  if (!breed) return res.status(404).json({ error: 'Breed not found' });
  res.json(breed);
});

router.post('/animals/categories', requireRole(['SUPER_ADMIN', 'FARM_OWNER']), async (req, res) => {
  const { name, description, regionData, localNames } = req.body;
  const category = await prisma.animalCategory.create({ data: { name, description, regionData, localNames } });
  res.json(category);
});

router.post('/animals/breeds', requireRole(['SUPER_ADMIN', 'FARM_OWNER']), async (req, res) => {
  const data = req.body;
  const breed = await prisma.animalBreed.create({ data });
  res.json(breed);
});

router.patch('/animals/breeds/:id', requireRole(['SUPER_ADMIN', 'FARM_OWNER']), async (req, res) => {
  const { id } = req.params;
  const updated = await prisma.animalBreed.update({ where: { id }, data: req.body });
  res.json(updated);
});

router.get('/animals/search', async (req, res) => {
  const where = buildFilter(req.query);
  const breeds = await prisma.animalBreed.findMany({ where, include: { category: true }, orderBy: { name: 'asc' } });
  res.json(breeds);
});

router.get('/crops/categories', async (req, res) => {
  const categories = await prisma.cropCategory.findMany({ include: { varieties: true }, orderBy: { name: 'asc' } });
  res.json(categories);
});

router.get('/crops/categories/:categoryId/varieties', async (req, res) => {
  const { categoryId } = req.params;
  const varieties = await prisma.cropVariety.findMany({ where: { categoryId }, include: { category: true } });
  res.json(varieties);
});

router.get('/crops/varieties/:id', async (req, res) => {
  const { id } = req.params;
  const variety = await prisma.cropVariety.findUnique({ where: { id }, include: { category: true, growthStages: true, fertilizerSchedules: true } });
  if (!variety) return res.status(404).json({ error: 'Variety not found' });
  res.json(variety);
});

router.post('/crops/categories', requireRole(['SUPER_ADMIN', 'FARM_OWNER']), async (req, res) => {
  const { name, description, regionData, localNames } = req.body;
  const category = await prisma.cropCategory.create({ data: { name, description, regionData, localNames } });
  res.json(category);
});

router.post('/crops/varieties', requireRole(['SUPER_ADMIN', 'FARM_OWNER']), async (req, res) => {
  const data = req.body;
  const variety = await prisma.cropVariety.create({ data });
  res.json(variety);
});

router.patch('/crops/varieties/:id', requireRole(['SUPER_ADMIN', 'FARM_OWNER']), async (req, res) => {
  const { id } = req.params;
  const updated = await prisma.cropVariety.update({ where: { id }, data: req.body });
  res.json(updated);
});

router.post('/crops/varieties/:id/growth-stages', requireRole(['SUPER_ADMIN', 'FARM_OWNER']), async (req, res) => {
  const { id } = req.params;
  const { stageName, startDay, endDay, description, progressPercent } = req.body;
  const stage = await prisma.cropGrowthStage.create({ data: { varietyId: id, stageName, startDay, endDay, description, progressPercent } });
  res.json(stage);
});

router.post('/crops/varieties/:id/fertilizer-schedules', requireRole(['SUPER_ADMIN', 'FARM_OWNER']), async (req, res) => {
  const { id } = req.params;
  const { stageName, fertilizerType, recommendedRate, notes } = req.body;
  const schedule = await prisma.fertilizerSchedule.create({ data: { varietyId: id, stageName, fertilizerType, recommendedRate, notes } });
  res.json(schedule);
});

router.get('/crops/search', async (req, res) => {
  const where: any = { AND: [] };
  const q = String(req.query.q || '').trim();
  if (q) {
    where.AND.push({
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { droughtTolerance: { contains: q, mode: 'insensitive' } },
        { diseaseResistance: { contains: q, mode: 'insensitive' } },
        { soilCompatibility: { contains: q, mode: 'insensitive' } },
      ],
    });
  }
  if (req.query.categoryId) {
    where.AND.push({ categoryId: String(req.query.categoryId) });
  }
  if (req.query.minMaturity) {
    where.AND.push({ maturityDays: { gte: Number(req.query.minMaturity) } });
  }
  if (req.query.maxMaturity) {
    where.AND.push({ maturityDays: { lte: Number(req.query.maxMaturity) } });
  }
  if (req.query.droughtTolerance) {
    where.AND.push({ droughtTolerance: { contains: String(req.query.droughtTolerance), mode: 'insensitive' } });
  }
  if (req.query.diseaseResistance) {
    where.AND.push({ diseaseResistance: { contains: String(req.query.diseaseResistance), mode: 'insensitive' } });
  }
  const varieties = await prisma.cropVariety.findMany({ where: where.AND.length ? where : {}, include: { category: true }, orderBy: { name: 'asc' } });
  res.json(varieties);
});

export default router;
