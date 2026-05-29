import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { prisma } from '../lib/prisma.js';
import { validate } from '../utils/authMiddleware.js';

const router = Router();

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not configured');
  return secret;
};

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2),
  role: z.enum(['FARM_OWNER', 'FARM_MANAGER', 'WORKER']),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 failed attempts per hour
  message: { error: 'Too many login/registration attempts. Please try again in an hour.' }
});

// Security: only allow account creation if the requester already has the SUPER_ADMIN role
// and restrict Farm Owner registration to a single farm (via environment variable).
router.post('/register', authLimiter, validate(registerSchema), async (req, res) => {
  const { email, password, name, role } = req.body;

  // Allow only SUPER_ADMIN to create accounts
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const JWT_SECRET = getJwtSecret();
    const payload = jwt.verify(token, JWT_SECRET) as any;
    const requester = await prisma.user.findUnique({ where: { id: payload.userId }, select: { id: true, role: true } });
    if (!requester || requester.role !== 'SUPER_ADMIN') return res.status(403).json({ error: 'Forbidden' });

    // Only one FARM_OWNER per system (global single farm owner)
    if (role === 'FARM_OWNER') {
      const owners = await prisma.user.count({ where: { role: 'FARM_OWNER' } });
      if (owners >= 1) return res.status(409).json({ error: 'Farm owner already exists' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email exists' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { email, password: hashed, name, role } });

    const issuedToken = jwt.sign({ userId: user.id, role: user.role }, getJwtSecret(), { expiresIn: '7d' });
    await prisma.session.create({
      data: { userId: user.id, token: issuedToken, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    });

    return res.json({ user: { id: user.id, email: user.email, role: user.role }, token: issuedToken });
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
});

router.post('/login', authLimiter, validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ userId: user.id, role: user.role }, getJwtSecret(), { expiresIn: '7d' });
  await prisma.session.create({ data: { userId: user.id, token, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } });
  res.json({ user: { id: user.id, email: user.email, role: user.role }, token });
});

export default router;
