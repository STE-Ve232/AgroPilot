import { Router } from 'express';
import { prisma } from '../index';
import { authMiddleware, requireRole } from '../utils/authMiddleware';

const router = Router();
router.use(authMiddleware);

router.post('/', requireRole(['FARM_OWNER','FARM_MANAGER','SUPER_ADMIN']), async (req, res) => {
  const { name, category, quantity, unit, minThreshold, unitPrice, supplier, farmId } = req.body;
  const item = await prisma.inventory.create({ data: { name, category, quantity: Number(quantity || 0), unit, minThreshold: minThreshold ? Number(minThreshold) : null, unitPrice: unitPrice ? Number(unitPrice) : null, supplier, farmId } });
  res.json(item);
});

router.get('/farm/:farmId', async (req, res) => {
  const { farmId } = req.params;
  const items = await prisma.inventory.findMany({ where: { farmId } });
  res.json(items);
});

router.post('/:id/adjust', requireRole(['FARM_OWNER','FARM_MANAGER']), async (req, res) => {
  const { id } = req.params;
  const { delta, note, userId } = req.body;
  const item = await prisma.inventory.findUnique({ where: { id } });
  if (!item) return res.status(404).json({ error: 'Not found' });

  // Use atomic increment to prevent race conditions and merge redundant updates
  const updatedItem = await prisma.inventory.update({
    where: { id },
    data: {
      quantity: { increment: Number(delta || 0) },
      usageLogs: {
        create: {
          quantityUsed: Number(delta || 0),
          usagePurpose: note,
          usedBy: userId,
        },
      },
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
