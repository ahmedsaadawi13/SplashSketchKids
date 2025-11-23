import { Response } from 'express';
import { AIService } from '../services/AIService';
import { asyncHandler } from '../core/asyncHandler';
import { AuthRequest } from '../core/authMiddleware';

export const AIController = {
  // Get drawing ideas
  getIdeas: asyncHandler(async (req: AuthRequest, res: Response) => {
    const count = parseInt(req.query.count as string) || 3;

    const ideas = await AIService.getDrawingIdeas(count);

    res.json({
      success: true,
      data: {
        ideas,
      },
    });
  }),

  // Get color suggestions
  getColorSuggestions: asyncHandler(async (req: AuthRequest, res: Response) => {
    const drawingType = req.query.type as string;

    const suggestions = await AIService.getColorSuggestions(drawingType);

    res.json({
      success: true,
      data: suggestions,
    });
  }),
};
