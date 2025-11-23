import { Response } from 'express';
import { ChildModel } from '../models/ChildModel';
import { BadgeModel } from '../models/BadgeModel';
import { asyncHandler } from '../core/asyncHandler';
import { AuthRequest } from '../core/authMiddleware';
import { getTenantId } from '../core/tenantMiddleware';
import Joi from 'joi';
import { validate, validationSchemas } from '../core/validation';

const createSchema = Joi.object({
  display_name: validationSchemas.name,
  avatar_url: Joi.string().uri().optional(),
  pin_code: Joi.string().length(4).pattern(/^\d+$/).optional(),
  linked_parent_user_id: validationSchemas.id.optional(),
  linked_teacher_user_id: validationSchemas.id.optional(),
});

const updateSchema = Joi.object({
  display_name: Joi.string().min(2).max(255),
  avatar_url: Joi.string().uri(),
  pin_code: Joi.string().length(4).pattern(/^\d+$/),
  linked_parent_user_id: validationSchemas.id,
  linked_teacher_user_id: validationSchemas.id,
});

export const ChildController = {
  // Create child
  create: [
    validate(createSchema),
    asyncHandler(async (req: AuthRequest, res: Response) => {
      const tenantId = getTenantId(req);
      if (!tenantId) {
        return res.status(400).json({ success: false, error: 'Tenant ID required' });
      }

      const { display_name, avatar_url, pin_code, linked_parent_user_id, linked_teacher_user_id } = req.body;

      const child = await ChildModel.create(
        tenantId,
        display_name,
        avatar_url,
        pin_code,
        linked_parent_user_id,
        linked_teacher_user_id
      );

      res.status(201).json({
        success: true,
        data: child,
        message: 'Child created successfully',
      });
    }),
  ],

  // Get all children
  getAll: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    if (!tenantId) {
      return res.status(400).json({ success: false, error: 'Tenant ID required' });
    }

    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    let children;

    // If parent, get only their children
    if (req.user?.role === 'parent') {
      children = await ChildModel.findByParent(req.user.id, tenantId);
    }
    // If teacher, optionally filter by their classes
    else if (req.user?.role === 'teacher' && req.query.my_classes === 'true') {
      children = await ChildModel.findByTeacher(req.user.id, tenantId);
    }
    // Otherwise get all children in tenant
    else {
      children = await ChildModel.findByTenantId(tenantId, limit, offset);
    }

    res.json({
      success: true,
      data: children,
    });
  }),

  // Get child by ID
  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    if (!tenantId) {
      return res.status(400).json({ success: false, error: 'Tenant ID required' });
    }

    const child = await ChildModel.findById(parseInt(req.params.id), tenantId);

    if (!child) {
      return res.status(404).json({ success: false, error: 'Child not found' });
    }

    // Get child's badges
    const badges = await BadgeModel.getChildBadges(child.id, tenantId);

    res.json({
      success: true,
      data: {
        ...child,
        badges,
      },
    });
  }),

  // Update child
  update: [
    validate(updateSchema),
    asyncHandler(async (req: AuthRequest, res: Response) => {
      const tenantId = getTenantId(req);
      if (!tenantId) {
        return res.status(400).json({ success: false, error: 'Tenant ID required' });
      }

      const child = await ChildModel.update(parseInt(req.params.id), tenantId, req.body);

      if (!child) {
        return res.status(404).json({ success: false, error: 'Child not found' });
      }

      res.json({
        success: true,
        data: child,
        message: 'Child updated successfully',
      });
    }),
  ],

  // Delete child
  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    if (!tenantId) {
      return res.status(400).json({ success: false, error: 'Tenant ID required' });
    }

    const deleted = await ChildModel.delete(parseInt(req.params.id), tenantId);

    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Child not found' });
    }

    res.json({
      success: true,
      message: 'Child deleted successfully',
    });
  }),
};
