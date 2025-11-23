import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { authenticate } from '../core/authMiddleware';

const router = Router();

router.post('/register-tenant', AuthController.register);
router.post('/login', AuthController.login);
router.post('/logout', authenticate, AuthController.logout);
router.get('/me', authenticate, AuthController.me);

export default router;
