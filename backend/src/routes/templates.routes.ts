import { Router } from 'express';
import { TemplateController } from '../controllers/TemplateController';
import { authenticate, optionalAuth } from '../core/authMiddleware';
import { requireTeacher } from '../core/roleMiddleware';

const router = Router();

// Public routes
router.get('/', optionalAuth, TemplateController.getAll);
router.get('/:id', optionalAuth, TemplateController.getById);

// Protected routes
router.use(authenticate);
router.post('/', requireTeacher, TemplateController.create);
router.delete('/:id', requireTeacher, TemplateController.delete);

export default router;
