import { Response } from 'express';
import { ChallengeModel } from '../models/ChallengeModel';
import { asyncHandler } from '../core/asyncHandler';
import { AuthRequest } from '../core/authMiddleware';
import { getTenantId } from '../core/tenantMiddleware';
import Joi from 'joi';
import { validate, validationSchemas } from '../core/validation';

const createSchema = Joi.object({
  title: validationSchemas.name,
  description: validationSchemas.description,
  start_date: validationSchemas.date,
  end_date: validationSchemas.date,
  difficulty: validationSchemas.difficulty,
  tenant_id: validationSchemas.tenantId.optional(),
});

const submitSchema = Joi.object({
  child_id: validationSchemas.id,
  drawing_id: validationSchemas.id,
});

const reviewSchema = Joi.object({
  status: Joi.string().valid('approved', 'rejected').required(),
  feedback_text: Joi.string().max(500).optional(),
});

export const ChallengeController = {
  // Create challenge
  create: [
    validate(createSchema),
    asyncHandler(async (req: AuthRequest, res: Response) => {
      const tenantId = getTenantId(req);

      const { title, description, start_date, end_date, difficulty, tenant_id } = req.body;

      // Use specified tenant_id if platform admin, otherwise use user's tenant
      const finalTenantId = req.user?.role === 'platform_admin' && tenant_id ? tenant_id : tenantId;

      const challenge = await ChallengeModel.create(
        title,
        description,
        new Date(start_date),
        new Date(end_date),
        difficulty,
        finalTenantId,
        req.user?.id
      );

      res.status(201).json({
        success: true,
        data: challenge,
        message: 'Challenge created successfully',
      });
    }),
  ],

  // Get all challenges
  getAll: asyncHandler(async (req: AuthRequest, res: Response) => {
    const tenantId = getTenantId(req);
    const status = req.query.status as any;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const challenges = await ChallengeModel.findAll(status, tenantId, limit, offset);

    res.json({
      success: true,
      data: challenges,
    });
  }),

  // Get challenge by ID
  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const challenge = await ChallengeModel.findById(parseInt(req.params.id));

    if (!challenge) {
      return res.status(404).json({ success: false, error: 'Challenge not found' });
    }

    res.json({
      success: true,
      data: challenge,
    });
  }),

  // Submit drawing to challenge
  submit: [
    validate(submitSchema),
    asyncHandler(async (req: AuthRequest, res: Response) => {
      const tenantId = getTenantId(req);
      if (!tenantId) {
        return res.status(400).json({ success: false, error: 'Tenant ID required' });
      }

      const challengeId = parseInt(req.params.id);
      const { child_id, drawing_id } = req.body;

      const submission = await ChallengeModel.submitDrawing(
        challengeId,
        child_id,
        drawing_id,
        tenantId
      );

      res.status(201).json({
        success: true,
        data: submission,
        message: 'Drawing submitted to challenge successfully',
      });
    }),
  ],

  // Get challenge submissions
  getSubmissions: asyncHandler(async (req: AuthRequest, res: Response) => {
    const challengeId = parseInt(req.params.id);
    const status = req.query.status as string;

    const submissions = await ChallengeModel.getSubmissions(challengeId, status);

    res.json({
      success: true,
      data: submissions,
    });
  }),

  // Review submission
  reviewSubmission: [
    validate(reviewSchema),
    asyncHandler(async (req: AuthRequest, res: Response) => {
      const submissionId = parseInt(req.params.submission_id);
      const { status, feedback_text } = req.body;

      if (!req.user) {
        return res.status(401).json({ success: false, error: 'Unauthorized' });
      }

      const submission = await ChallengeModel.reviewSubmission(
        submissionId,
        status,
        req.user.id,
        feedback_text
      );

      res.json({
        success: true,
        data: submission,
        message: 'Submission reviewed successfully',
      });
    }),
  ],

  // Delete challenge
  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    const deleted = await ChallengeModel.delete(parseInt(req.params.id));

    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Challenge not found' });
    }

    res.json({
      success: true,
      message: 'Challenge deleted successfully',
    });
  }),
};
