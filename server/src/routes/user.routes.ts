import { Router } from 'express';
import { z } from 'zod';
import { UserController } from '../controllers/user.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';

const router = Router();

const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  avatar: z.string().nullable().optional(),
  currency: z.string().max(10).optional(),
  language: z.string().max(10).optional(),
  notificationsEnabled: z.boolean().optional(),
  budgetAlertThreshold: z.number().min(1).max(100).optional()
});

router.use(authenticate);
router.get('/profile', UserController.getProfile);
router.put('/profile', validate(updateProfileSchema), UserController.updateProfile);

export default router;
