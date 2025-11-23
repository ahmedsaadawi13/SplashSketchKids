import { Response } from 'express';
import { TenantModel } from '../models/TenantModel';
import { UserModel } from '../models/UserModel';
import { ChildModel } from '../models/ChildModel';
import { DrawingModel } from '../models/DrawingModel';
import { ClassModel } from '../models/ClassModel';
import { asyncHandler } from '../core/asyncHandler';
import { AuthRequest } from '../core/authMiddleware';
import { getTenantId } from '../core/tenantMiddleware';
import Joi from 'joi';
import { validate, validationSchemas } from '../core/validation';

const updateSchema = Joi.object({
  name: Joi.string().min(2).max(255),
  type: validationSchemas.tenantType,
  contact_email: validationSchemas.email,
  status: Joi.string().valid('active', 'suspended', 'trial', 'inactive'),
});

export const TenantController = {
  // Get tenant info
  getTenant: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    if (!tenantId) {
      return res.status(400).json({ success: false, error: 'Tenant ID required' });
    }

    const tenant = await TenantModel.findById(tenantId);

    res.json({
      success: true,
      data: tenant,
    });
  }),

  // Update tenant
  updateTenant: [
    validate(updateSchema),
    asyncHandler(async (req: AuthRequest, res: Response) => {
      const tenantId = getTenantId(req);
      if (!tenantId) {
        return res.status(400).json({ success: false, error: 'Tenant ID required' });
      }

      const tenant = await TenantModel.update(tenantId, req.body);

      res.json({
        success: true,
        data: tenant,
        message: 'Tenant updated successfully',
      });
    }),
  ],

  // Get tenant dashboard summary
  getDashboard: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    if (!tenantId) {
      return res.status(400).json({ success: false, error: 'Tenant ID required' });
    }

    const [childrenCount, drawingsCount, classesCount, usersCount] = await Promise.all([
      ChildModel.count(tenantId),
      DrawingModel.count(tenantId),
      ClassModel.count(tenantId),
      UserModel.count(tenantId),
    ]);

    const recentDrawings = await DrawingModel.findByTenantId(tenantId, 10, 0);

    res.json({
      success: true,
      data: {
        summary: {
          children_count: childrenCount,
          drawings_count: drawingsCount,
          classes_count: classesCount,
          users_count: usersCount,
        },
        recent_drawings: recentDrawings,
      },
    });
  }),

  // Get all tenants (platform admin only)
  getAllTenants: asyncHandler(async (req: AuthRequest, res: Response) => {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const tenants = await TenantModel.getAll(limit, offset);

    res.json({
      success: true,
      data: tenants,
    });
  }),
};
