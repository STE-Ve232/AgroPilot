import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, requireRole, validate, validateFarmAccess } from '../utils/authMiddleware.js';

const router = Router();
router.use(authMiddleware);

const createInventorySchema = z.object({
  name: z.string().min(1),
  category: z.string(),
  quantity: z.coerce.number().default(0),
  unit: z.string(),
  minThreshold: z.coerce.number().nullable().optional(),
  unitPrice: z.coerce.number().nullable().optional(),
  supplier: z.string().optional(),
  farmId: z.string(),
});

router.post('/', requireRole(['FARM_OWNER','FARM_MANAGER','SUPER_ADMIN']), validate(createInventorySchema), validateFarmAccess, async (req, res) => {
  const { name, category, quantity, unit, minThreshold, unitPrice, supplier, farmId } = req.body;
  const qty = Number(quantity || 0);
  
  // Fix: usageLogs is a required JSON field. We initialize it with an opening stock entry.
  const item = await prisma.inventory.create({ 
    data: { 
      name, category, quantity: qty, unit, 
      minThreshold: minThreshold ? Number(minThreshold) : null, 
      unitPrice: unitPrice ? Number(unitPrice) : null, 
      supplier, farmId,
      usageLogs: qty > 0 ? [{ quantityUsed: qty, usagePurpose: 'Opening Stock', at: new Date().toISOString() }] : []
    } 
  });
  res.json(item);
});

router.get('/farm/:farmId', validateFarmAccess, async (req, res) => {
  const { farmId } = req.params;
  const items = await prisma.inventory.findMany({ where: { farmId } });
  res.json(items);
});

const adjustSchema = z.object({
  delta: z.number(),
  note: z.string().optional(),
  userId: z.string(),
});

router.post('/:id/adjust', requireRole(['FARM_OWNER','FARM_MANAGER']), validate(adjustSchema), async (req, res) => {
  const { id } = req.params;
  const { delta, note, userId } = req.body;
  const item = await prisma.inventory.findUnique({ where: { id } });
  if (!item) return res.status(404).json({ error: 'Not found' });

  // Since usageLogs is JSON, we must fetch, append, and update.
  const currentLogs = Array.isArray(item.usageLogs) ? item.usageLogs : [];
  const newLog = {
    quantityUsed: Number(delta || 0),
    usagePurpose: note || 'Manual Adjustment',
    usedBy: userId,
    at: new Date().toISOString()
  };

  const updatedItem = await prisma.inventory.update({
    where: { id },
    data: {
      quantity: { increment: Number(delta || 0) },
      usageLogs: [...currentLogs, newLog]
    },
  });

  // low stock alert
  if (updatedItem.minThreshold !== null && updatedItem.quantity < updatedItem.minThreshold) {
    await prisma.notification.create({ 
      data: { 
        userId: userId, 
        farmId: updatedItem.farmId, 
        type: 'low_stock', 
        payload: { itemId: id, name: updatedItem.name, quantity: updatedItem.quantity }, 
        read: false 
      } 
    });
  }

  res.json({ id, newQty: updatedItem.quantity });
});

export default router;
