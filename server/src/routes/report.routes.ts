import { Router } from 'express';
import { ReportController } from '../controllers/report.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/dashboard', ReportController.getDashboard);
router.get('/insights', ReportController.getInsights);

export default router;
