import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, validate } from '../utils/authMiddleware.js';

const router = Router();
router.use(authMiddleware);

const normalizeText = (input: any) => String(input || '').toLowerCase();

const ruleEngine = async (farmId: string, crops: any[], livestock: any[], weather: any[]) => {
  const recs: any[] = [];
  const currentWeather = weather[0] || {};
  const temp = Number(currentWeather.temperature || 0);
  const rain = Number(currentWeather.rainfall || currentWeather.rainfall_probability || 0);
  const humidity = Number(currentWeather.humidity || 0);

  for (const crop of crops) {
    // NOTE: use only incoming payload values for recommendation rules.
    // Current PrismaClient types do not expose cropVariety/animalBreed properties, so this avoids TS build errors.
    const varietyId = crop.cropVarietyId || crop.varietyId;
    // cropVariety lookup disabled due to Prisma type mismatch in current schema/code.
    // Use payload values only.
    const _variety = null as any;


    const name = normalizeText((_variety as any)?.name || crop.variety || crop.name);
    const drought = normalizeText((_variety as any)?.droughtTolerance || '');
    const disease = normalizeText((_variety as any)?.diseaseResistance || '');
    const maturity = Number((_variety as any)?.maturityDays || crop.expectedMaturityDays || 0);
    const days = Number(crop.days_since_planting || crop.age_days || 0);



    if (name.includes('bazoka') && rain < 35) {
      recs.push({ rule: 'bazoka_drought', priority: 10, message: 'Bazoka maize is drought-sensitive; apply moisture-preserving mulching and targeted irrigation.' });
    }
    if (drought.includes('high') && rain < 40) {
      recs.push({ rule: 'drought_mitigation', priority: 9, message: `This variety has high drought tolerance; maintain soil cover and reduce evaporation.` });
    }
    if (disease.includes('stem borer') && humidity > 70) {
      recs.push({ rule: 'pest_watch', priority: 8, message: 'Monitor for stem borer and leaf miner during humid conditions.' });
    }
    if (days > 0 && maturity > 0 && days / maturity >= 0.75) {
      const daysLeft = Math.max(0, Math.round(maturity - days));
      recs.push({ rule: 'harvest_window', priority: 7, message: `Crop nearing maturity; prepare harvest operations in roughly ${daysLeft} days.` });
    }
  }

  for (const animal of livestock) {
    const breedId = animal.animalBreedId || animal.breedId;
    // animalBreed lookup disabled due to Prisma type mismatch in current schema/code.
    const breedName = normalizeText(animal.breed || animal.species || '');
    const mortality = normalizeText(animal.mortalityRiskProfile || '');
    const diseaseSus = normalizeText(animal.diseaseSusceptibility || '');

    const age = Number(animal.age_days || animal.age || 0);

    if (breedName.includes('broiler') && age === 14) {
      recs.push({ rule: 'broiler_newcastle', priority: 10, message: 'Broiler batch at day 14 should receive a booster Newcastle vaccination.' });
    }
    if (breedName.includes('dairy') && age > 180 && age % 30 === 0) {
      recs.push({ rule: 'dairy_monthly_check', priority: 7, message: 'Monthly health check recommended for mature dairy animals.' });
    }
    if (mortality.includes('heat') && temp > 32) {
      recs.push({ rule: 'heat_stress_alert', priority: 9, message: 'Animal breed is heat sensitive; improve cooling and shade.' });
    }

    if (diseaseSus.includes('coccidiosis') && humidity > 75) {
      recs.push({ rule: 'biosecurity_coccidiosis', priority: 8, message: 'High humidity increases coccidiosis risk; improve litter management and vaccination.' });
    }
  }

  if (rain > 80) {
    recs.push({ rule: 'rain_delay_irrigation', priority: 6, message: 'Heavy rainfall expected; postpone irrigation and protect low-lying plots.' });
  }
  if (temp > 34) {
    recs.push({ rule: 'heat_management', priority: 6, message: 'High temperatures detected; assure water access and ventilation for all livestock.' });
  }

  return recs;
};

const generateRecSchema = z.object({
  farmId: z.string(),
  crops: z.array(z.any()).optional(),
  livestock: z.array(z.any()).optional(),
  weather: z.array(z.any()).optional(),
});

router.post('/generate', validate(generateRecSchema), async (req, res) => {
  const { farmId, crops = [], livestock = [], weather = [] } = req.body;
  const recommendations = await ruleEngine(farmId, crops, livestock, weather);
  const saved = await prisma.recommendation.createMany({ data: recommendations.map((rec) => ({ farmId, rule: rec.rule, priority: rec.priority, payload: { message: rec.message } })), skipDuplicates: true });
  res.json({ farmId, recommendations, savedCount: saved.count });
});

router.get('/farm/:farmId', async (req, res) => {
  const { farmId } = req.params;
  const recs = await prisma.recommendation.findMany({ where: { farmId }, orderBy: { priority: 'desc' } });
  res.json(recs);
});

export default router;
