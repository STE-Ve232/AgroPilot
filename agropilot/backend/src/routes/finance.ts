import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../utils/authMiddleware';

const router = Router();
router.use(authMiddleware);

router.post('/expense', requireRole(['FARM_OWNER','FARM_MANAGER']), async (req, res) => {
  const { farmId, category, amount, notes, occurredAt } = req.body;
  const exp = await prisma.expense.create({
    data: {
      farmId,
      category,
      amount: Number(amount),
      notes,
      dateIncurred: occurredAt ? new Date(occurredAt) : undefined,
    },
  });

  res.json(exp);
});

router.post('/revenue', requireRole(['FARM_OWNER','FARM_MANAGER']), async (req, res) => {
  const { farmId, source, amount, occurredAt } = req.body;
  const rev = await prisma.revenue.create({
    data: {
      farmId,
      source,
      amount: Number(amount),
      dateOfSale: occurredAt ? new Date(occurredAt) : undefined,
    },
  });

  res.json(rev);
});

router.get('/summary/:farmId', async (req, res) => {
  const { farmId } = req.params;
  const expAgg = await prisma.expense.aggregate({ where: { farmId }, _sum: { amount: true } });
  const revAgg = await prisma.revenue.aggregate({ where: { farmId }, _sum: { amount: true } });
  const expense = expAgg._sum.amount || 0;
  const revenue = revAgg._sum.amount || 0;
  res.json({ farmId, expense, revenue, profit: revenue - expense });
});

export default router;
