import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware } from '../utils/authMiddleware';

const router = Router();
router.use(authMiddleware);

router.post('/log', async (req, res) => {
  const { farmId, data, source } = req.body;
  const log = await prisma.weatherLog.create({ data: { farmId, data, source } });
  res.json(log);
});

router.get('/farm/:farmId', async (req, res) => {
  const { farmId } = req.params;
  const logs = await prisma.weatherLog.findMany({ where: { farmId }, orderBy: { createdAt: 'desc' } });

  res.json(logs);
});

router.get('/forecast/:city', async (req, res) => {
  const key = process.env.OPENWEATHER_API_KEY;
  const city = req.params.city;
  if (!key) return res.status(400).json({ error: 'Missing OPENWEATHER_API_KEY' });
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${key}`;
  const response = await fetch(url);
  const data = await response.json();
  res.json(data);
});

export default router;
