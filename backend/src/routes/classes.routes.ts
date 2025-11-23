import { Router } from 'express';
import { ClassController } from '../controllers/ClassController';
import { authenticate } from '../core/authMiddleware';
import { requireTeacher } from '../core/roleMiddleware';
import { enforceTenantIsolation } from '../core/tenantMiddleware';

const router = Router();

// All routes require authentication and tenant isolation
router.use(authenticate);
router.use(enforceTenantIsolation);

router.post('/', requireTeacher, ClassController.create);
router.get('/', ClassController.getAll);
router.get('/:id', ClassController.getById);
router.put('/:id', requireTeacher, ClassController.update);
router.delete('/:id', requireTeacher, ClassController.delete);

router.post('/:id/children', requireTeacher, ClassController.addChild);
router.delete('/:id/children/:child_id', requireTeacher, ClassController.removeChild);

export default router;
