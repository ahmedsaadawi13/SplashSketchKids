import { Router } from 'express';
import { AIController } from '../controllers/AIController';
import { authenticate } from '../core/authMiddleware';

const router = Router();

// All AI routes require authentication
router.use(authenticate);

router.get('/ideas', AIController.getIdeas);
router.get('/color-suggestions', AIController.getColorSuggestions);

export default router;
