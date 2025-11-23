import { Router } from 'express';
import { TenantController } from '../controllers/TenantController';
import { authenticate } from '../core/authMiddleware';
import { requireTenantAdmin, requirePlatformAdmin } from '../core/roleMiddleware';
import { enforceTenantIsolation } from '../core/tenantMiddleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', enforceTenantIsolation, TenantController.getTenant);
router.put('/', requireTenantAdmin, TenantController.updateTenant);
router.get('/dashboard', enforceTenantIsolation, TenantController.getDashboard);
router.get('/all', requirePlatformAdmin, TenantController.getAllTenants);

export default router;
