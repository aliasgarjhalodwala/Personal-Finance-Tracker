import { Router } from 'express';
import { ExportController } from '../controllers/export.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/csv', ExportController.exportCSV);
router.get('/json', ExportController.exportJSON);

export default router;
