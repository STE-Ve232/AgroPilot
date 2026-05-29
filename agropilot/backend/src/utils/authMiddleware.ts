import { Request, Response, NextFunction } from 'express';
import { z, ZodError, ZodIssue } from 'zod';
import { prisma } from '../lib/prisma.js';
import { auth } from '../lib/firebase.js';

export interface UserPayload {
  userId: string;
  role: string;
  farmId?: string;
}

export interface AuthRequest extends Request {
  user?: UserPayload;
}

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decodedToken = await auth.verifyIdToken(token);
    const user = await prisma.user.findUnique({ where: { id: decodedToken.uid } });

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = { userId: user.id, role: user.role };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

export const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const userRole = req.user?.role;
    if (!userRole || !roles.includes(userRole)) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
};

/**
 * Higher-order middleware to validate request bodies against a Zod schema.
 */
export const validate = (schema: z.ZodTypeAny) => 
  (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: error.issues.map((e: ZodIssue) => ({ path: e.path, message: e.message })) 
        });
      }
      next(error);
    }
  };

/**
 * Verifies if the authenticated user belongs to the requested farm.
 * Prevents Cross-Tenant Data Leaks.
 */
export const validateFarmAccess = async (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user?.userId) return res.status(401).json({ error: 'Authentication required' });
  
  const userId = req.user.userId;
  const farmId = req.params.farmId || req.body.farmId;

  if (!farmId) return next(); // Skip if no farmId in request

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const farm = await prisma.farm.findUnique({ where: { id: farmId } });

    if (user?.role === 'SUPER_ADMIN') return next();
    if (farm?.ownerId === userId) return next();

    // Logic for workers/managers can be expanded here based on FarmMembership model
    return res.status(403).json({ error: 'Access denied to this farm entity' });
  } catch (error) {
    console.error('Error validating farm access:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
