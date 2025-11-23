import { Response } from 'express';
import { DrawingModel } from '../models/DrawingModel';
import { asyncHandler } from '../core/asyncHandler';
import { AuthRequest } from '../core/authMiddleware';
import { getTenantId } from '../core/tenantMiddleware';
import { uploadImage } from '../utils/fileUpload';
import Joi from 'joi';
import { validate, validationSchemas } from '../core/validation';

const createSchema = Joi.object({
  child_id: validationSchemas.id,
  template_id: validationSchemas.id.optional(),
  title: validationSchemas.name,
  is_public_in_class: validationSchemas.boolean.optional(),
  json_data: Joi.string().optional(),
});

const updateSchema = Joi.object({
  title: Joi.string().min(2).max(255),
  is_public_in_class: validationSchemas.boolean,
  is_public_global: validationSchemas.boolean,
});

export const DrawingController = {
  // Create drawing (with file upload)
  create: [
    uploadImage.single('image'),
    asyncHandler(async (req: AuthRequest, res: Response) => {
      const tenantId = getTenantId(req);
      if (!tenantId) {
        return res.status(400).json({ success: false, error: 'Tenant ID required' });
      }

      if (!req.file) {
        return res.status(400).json({ success: false, error: 'Image file is required' });
      }

      const { child_id, template_id, title, is_public_in_class, json_data } = req.body;

      const imagePath = req.file.path.replace(process.cwd(), '');

      const drawing = await DrawingModel.create(
        tenantId,
        parseInt(child_id),
        title,
        imagePath,
        template_id ? parseInt(template_id) : undefined,
        imagePath, // Use same as thumbnail for now
        is_public_in_class === 'true',
        false
      );

      // Save canvas JSON data if provided
      if (json_data) {
        await DrawingModel.saveLayerData(drawing.id, tenantId, JSON.parse(json_data));
      }

      res.status(201).json({
        success: true,
        data: drawing,
        message: 'Drawing created successfully',
      });
    }),
  ],

  // Get all drawings
  getAll: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    let drawings;

    if (req.query.child_id) {
      if (!tenantId) {
        return res.status(400).json({ success: false, error: 'Tenant ID required' });
      }
      drawings = await DrawingModel.findByChildId(parseInt(req.query.child_id as string), tenantId, limit, offset);
    } else if (req.query.public_global === 'true') {
      drawings = await DrawingModel.findPublicGlobal(limit, offset);
    } else if (req.query.public_in_class === 'true' && tenantId) {
      drawings = await DrawingModel.findPublicInClass(tenantId, limit, offset);
    } else if (tenantId) {
      drawings = await DrawingModel.findByTenantId(tenantId, limit, offset);
    } else {
      return res.status(400).json({ success: false, error: 'Tenant ID required' });
    }

    res.json({
      success: true,
      data: drawings,
    });
  }),

  // Get drawing by ID
  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    if (!tenantId) {
      return res.status(400).json({ success: false, error: 'Tenant ID required' });
    }

    const drawing = await DrawingModel.findById(parseInt(req.params.id), tenantId);

    if (!drawing) {
      return res.status(404).json({ success: false, error: 'Drawing not found' });
    }

    // Get canvas layer data
    const layerData = await DrawingModel.getLayerData(drawing.id, tenantId);

    res.json({
      success: true,
      data: {
        ...drawing,
        layer_data: layerData,
      },
    });
  }),

  // Update drawing
  update: [
    validate(updateSchema),
    asyncHandler(async (req: AuthRequest, res: Response) => {
      const tenantId = getTenantId(req);
      if (!tenantId) {
        return res.status(400).json({ success: false, error: 'Tenant ID required' });
      }

      const drawing = await DrawingModel.update(parseInt(req.params.id), tenantId, req.body);

      if (!drawing) {
        return res.status(404).json({ success: false, error: 'Drawing not found' });
      }

      res.json({
        success: true,
        data: drawing,
        message: 'Drawing updated successfully',
      });
    }),
  ],

  // Delete drawing
  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    if (!tenantId) {
      return res.status(400).json({ success: false, error: 'Tenant ID required' });
    }

    const deleted = await DrawingModel.delete(parseInt(req.params.id), tenantId);

    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Drawing not found' });
    }

    res.json({
      success: true,
      message: 'Drawing deleted successfully',
    });
  }),
};
