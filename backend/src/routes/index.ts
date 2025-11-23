import { Router } from 'express';
import authRoutes from './auth.routes';
import tenantRoutes from './tenant.routes';
import childrenRoutes from './children.routes';
import drawingsRoutes from './drawings.routes';
import classesRoutes from './classes.routes';
import templatesRoutes from './templates.routes';
import challengesRoutes from './challenges.routes';
import aiRoutes from './ai.routes';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'SplashSketchKids API is running',
    timestamp: new Date().toISOString(),
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/tenant', tenantRoutes);
router.use('/children', childrenRoutes);
router.use('/drawings', drawingsRoutes);
router.use('/classes', classesRoutes);
router.use('/templates', templatesRoutes);
router.use('/challenges', challengesRoutes);
router.use('/ai', aiRoutes);

export default router;
