import { Response } from 'express';
import { TemplateModel } from '../models/TemplateModel';
import { asyncHandler } from '../core/asyncHandler';
import { AuthRequest } from '../core/authMiddleware';
import { getTenantId } from '../core/tenantMiddleware';
import { uploadImage } from '../utils/fileUpload';
import Joi from 'joi';
import { validate, validationSchemas } from '../core/validation';

const createSchema = Joi.object({
  title: validationSchemas.name,
  category: validationSchemas.category,
  difficulty: validationSchemas.difficulty,
});

export const TemplateController = {
  // Create template (with image upload)
  create: [
    uploadImage.fields([{ name: 'preview', maxCount: 1 }, { name: 'svg', maxCount: 1 }]),
    asyncHandler(async (req: AuthRequest, res: Response) => {
      const tenantId = getTenantId(req);

      const files = req.files as { [fieldname: string]: Express.Multer.File[] };

      if (!files?.preview || files.preview.length === 0) {
        return res.status(400).json({ success: false, error: 'Preview image is required' });
      }

      const { title, category, difficulty } = req.body;

      const previewPath = files.preview[0].path.replace(process.cwd(), '');
      const svgPath = files?.svg ? files.svg[0].path.replace(process.cwd(), '') : undefined;

      const template = await TemplateModel.create(
        title,
        category,
        difficulty,
        previewPath,
        tenantId,
        svgPath,
        req.user?.id
      );

      res.status(201).json({
        success: true,
        data: template,
        message: 'Template created successfully',
      });
    }),
  ],

  // Get all templates
  getAll: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    const category = req.query.category as any;
    const difficulty = req.query.difficulty as any;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const templates = await TemplateModel.findAll(category, difficulty, tenantId, limit, offset);

    res.json({
      success: true,
      data: templates,
    });
  }),

  // Get template by ID
  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const template = await TemplateModel.findById(parseInt(req.params.id));

    if (!template) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    res.json({
      success: true,
      data: template,
    });
  }),

  // Delete template
  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    const deleted = await TemplateModel.delete(parseInt(req.params.id));

    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    res.json({
      success: true,
      message: 'Template deleted successfully',
    });
  }),
};
