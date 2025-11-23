import { Router } from 'express';
import { ChildController } from '../controllers/ChildController';
import { authenticate } from '../core/authMiddleware';
import { requireParent } from '../core/roleMiddleware';
import { enforceTenantIsolation } from '../core/tenantMiddleware';

const router = Router();

// All routes require authentication and tenant isolation
router.use(authenticate);
router.use(enforceTenantIsolation);

router.post('/', requireParent, ChildController.create);
router.get('/', ChildController.getAll);
router.get('/:id', ChildController.getById);
router.put('/:id', requireParent, ChildController.update);
router.delete('/:id', requireParent, ChildController.delete);

export default router;
