import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';
import { ForbiddenError } from './AppError';
import { UserRole } from '@splashsketch/shared';

// Check if user has required role
export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ForbiddenError('User not authenticated'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError(`Access denied. Required role: ${allowedRoles.join(' or ')}`));
    }

    next();
  };
};

// Check if user is platform admin
export const requirePlatformAdmin = requireRole('platform_admin');

// Check if user is tenant admin or platform admin
export const requireTenantAdmin = requireRole('platform_admin', 'tenant_admin');

// Check if user is teacher, tenant admin, or platform admin
export const requireTeacher = requireRole('platform_admin', 'tenant_admin', 'teacher');

// Check if user is parent, teacher, tenant admin, or platform admin
export const requireParent = requireRole('platform_admin', 'tenant_admin', 'teacher', 'parent');
