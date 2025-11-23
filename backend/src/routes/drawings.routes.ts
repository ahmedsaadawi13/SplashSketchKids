import { Router } from 'express';
import { DrawingController } from '../controllers/DrawingController';
import { authenticate, optionalAuth } from '../core/authMiddleware';
import { enforceTenantIsolation } from '../core/tenantMiddleware';

const router = Router();

// Public routes (for viewing public gallery)
router.get('/', optionalAuth, DrawingController.getAll);

// Protected routes
router.use(authenticate);

router.post('/', enforceTenantIsolation, DrawingController.create);
router.get('/:id', enforceTenantIsolation, DrawingController.getById);
router.put('/:id', enforceTenantIsolation, DrawingController.update);
router.delete('/:id', enforceTenantIsolation, DrawingController.delete);

export default router;
