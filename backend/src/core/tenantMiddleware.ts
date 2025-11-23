import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';
import { ForbiddenError } from './AppError';

// Ensure all database operations are scoped to the authenticated user's tenant
export const enforceTenantIsolation = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new ForbiddenError('User not authenticated'));
  }

  // Platform admins can bypass tenant isolation
  if (req.user.role === 'platform_admin') {
    return next();
  }

  // For all other users, ensure tenant_id is set
  if (!req.user.tenant_id) {
    return next(new ForbiddenError('User has no associated tenant'));
  }

  next();
};

// Helper to get tenant ID from request (either from user or query/param)
export const getTenantId = (req: AuthRequest): number | null => {
  if (req.user?.role === 'platform_admin' && req.query.tenant_id) {
    return parseInt(req.query.tenant_id as string, 10);
  }
  return req.user?.tenant_id || null;
};
