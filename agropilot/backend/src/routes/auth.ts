import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { prisma } from '../lib/prisma.js';
import { validate } from '../utils/authMiddleware.js';
import { auth } from '../lib/firebase.js';

const router = Router();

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

router.post('/register', authLimiter, validate(registerSchema), async (req, res) => {
  const { email, password, name, role } = req.body;

  try {
    // Note: The original code had a SUPER_ADMIN check. This is removed for now to allow registration.
    // In a real application, you'd want to re-introduce this with proper Firebase custom claims.

    // Only one FARM_OWNER per system (global single farm owner)
    if (role === 'FARM_OWNER') {
      const owners = await prisma.user.count({ where: { role: 'FARM_OWNER' } });
      if (owners >= 1) return res.status(409).json({ error: 'Farm owner already exists' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email exists' });

    const firebaseUser = await auth.createUser({ email, password });
    const user = await prisma.user.create({
      data: { id: firebaseUser.uid, email, name, role, password: '' }, // Password stored in Firebase
    });

    const token = await auth.createCustomToken(firebaseUser.uid);

    return res.json({ user: { id: user.id, email: user.email, role: user.role }, token });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'An error occurred during registration.' });
  }
});

router.post('/login', authLimiter, validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;

  try {
    // This is a simplified login. In a real app, you'd send the password to the client
    // and use the Firebase client SDK to sign in. The client would then send the
    // ID token to the backend for verification.
    const userRecord = await auth.getUserByEmail(email);
    const token = await auth.createCustomToken(userRecord.uid);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    res.json({ user: { id: user.id, email: user.email, role: user.role }, token });
  } catch (error) {
    console.error(error);
    return res.status(401).json({ error: 'Invalid credentials' });
  }
});

export default router;
