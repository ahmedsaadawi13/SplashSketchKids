import { Response } from 'express';
import { ClassModel } from '../models/ClassModel';
import { ChildModel } from '../models/ChildModel';
import { asyncHandler } from '../core/asyncHandler';
import { AuthRequest } from '../core/authMiddleware';
import { getTenantId } from '../core/tenantMiddleware';
import Joi from 'joi';
import { validate, validationSchemas } from '../core/validation';

const createSchema = Joi.object({
  name: validationSchemas.name,
  description: validationSchemas.description.optional(),
  teacher_user_id: validationSchemas.id,
});

const updateSchema = Joi.object({
  name: Joi.string().min(2).max(255),
  description: validationSchemas.description,
  teacher_user_id: validationSchemas.id,
});

const addChildSchema = Joi.object({
  child_id: validationSchemas.id,
});

export const ClassController = {
  // Create class
  create: [
    validate(createSchema),
    asyncHandler(async (req: AuthRequest, res: Response) => {
      const tenantId = getTenantId(req);
      if (!tenantId) {
        return res.status(400).json({ success: false, error: 'Tenant ID required' });
      }

      const { name, description, teacher_user_id } = req.body;

      const classObj = await ClassModel.create(tenantId, name, teacher_user_id, description);

      res.status(201).json({
        success: true,
        data: classObj,
        message: 'Class created successfully',
      });
    }),
  ],

  // Get all classes
  getAll: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    if (!tenantId) {
      return res.status(400).json({ success: false, error: 'Tenant ID required' });
    }

    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    let classes;

    // If teacher, get only their classes
    if (req.user?.role === 'teacher' && req.query.my_classes === 'true') {
      classes = await ClassModel.findByTeacher(req.user.id, tenantId);
    } else {
      classes = await ClassModel.findByTenantId(tenantId, limit, offset);
    }

    res.json({
      success: true,
      data: classes,
    });
  }),

  // Get class by ID
  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    if (!tenantId) {
      return res.status(400).json({ success: false, error: 'Tenant ID required' });
    }

    const classObj = await ClassModel.findById(parseInt(req.params.id), tenantId);

    if (!classObj) {
      return res.status(404).json({ success: false, error: 'Class not found' });
    }

    // Get children in this class
    const children = await ChildModel.findByClassId(classObj.id, tenantId);

    res.json({
      success: true,
      data: {
        ...classObj,
        children,
      },
    });
  }),

  // Update class
  update: [
    validate(updateSchema),
    asyncHandler(async (req: AuthRequest, res: Response) => {
      const tenantId = getTenantId(req);
      if (!tenantId) {
        return res.status(400).json({ success: false, error: 'Tenant ID required' });
      }

      const classObj = await ClassModel.update(parseInt(req.params.id), tenantId, req.body);

      if (!classObj) {
        return res.status(404).json({ success: false, error: 'Class not found' });
      }

      res.json({
        success: true,
        data: classObj,
        message: 'Class updated successfully',
      });
    }),
  ],

  // Delete class
  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    if (!tenantId) {
      return res.status(400).json({ success: false, error: 'Tenant ID required' });
    }

    const deleted = await ClassModel.delete(parseInt(req.params.id), tenantId);

    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Class not found' });
    }

    res.json({
      success: true,
      message: 'Class deleted successfully',
    });
  }),

  // Add child to class
  addChild: [
    validate(addChildSchema),
    asyncHandler(async (req: AuthRequest, res: Response) => {
      const tenantId = getTenantId(req);
      if (!tenantId) {
        return res.status(400).json({ success: false, error: 'Tenant ID required' });
      }

      const classId = parseInt(req.params.id);
      const { child_id } = req.body;

      await ClassModel.addChild(classId, child_id, tenantId);

      res.json({
        success: true,
        message: 'Child added to class successfully',
      });
    }),
  ],

  // Remove child from class
  removeChild: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    if (!tenantId) {
      return res.status(400).json({ success: false, error: 'Tenant ID required' });
    }

    const classId = parseInt(req.params.id);
    const childId = parseInt(req.params.child_id);

    const removed = await ClassModel.removeChild(classId, childId, tenantId);

    if (!removed) {
      return res.status(404).json({ success: false, error: 'Child not found in class' });
    }

    res.json({
      success: true,
      message: 'Child removed from class successfully',
    });
  }),
};
