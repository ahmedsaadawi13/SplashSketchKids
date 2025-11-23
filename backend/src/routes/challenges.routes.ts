import { Router } from 'express';
import { ChallengeController } from '../controllers/ChallengeController';
import { authenticate, optionalAuth } from '../core/authMiddleware';
import { requireTeacher } from '../core/roleMiddleware';

const router = Router();

// Public routes
router.get('/', optionalAuth, ChallengeController.getAll);
router.get('/:id', optionalAuth, ChallengeController.getById);

// Protected routes
router.use(authenticate);

router.post('/', requireTeacher, ChallengeController.create);
router.delete('/:id', requireTeacher, ChallengeController.delete);
router.post('/:id/submit', ChallengeController.submit);
router.get('/:id/submissions', requireTeacher, ChallengeController.getSubmissions);
router.post('/submissions/:submission_id/review', requireTeacher, ChallengeController.reviewSubmission);

export default router;
