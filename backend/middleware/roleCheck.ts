// src/middleware/roleCheck.ts
import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

export const requireRole = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Allow main admins to bypass role checks
    if (req.user.isAdmin) {
      return next();
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden - insufficient permissions' });
    }

    next();
  };
};

export const requireApproval = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Allow main admins to bypass approval checks
  if (req.user.isAdmin) {
    return next();
  }

  const needsApproval = req.user.role === 'sponsor' || req.user.role === 'community_admin';
  
  if (needsApproval && !req.user.is_approved) {
    return res.status(403).json({ 
      error: 'Your account is pending approval',
      is_approved: false 
    });
  }

  next();
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};