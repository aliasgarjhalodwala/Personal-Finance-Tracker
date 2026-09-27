import { Router } from 'express';
import { z } from 'zod';
import { CategoryController } from '../controllers/category.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';

const router = Router();

const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(50),
  icon: z.string().min(1, 'Icon identifier is required'),
  color: z.string().min(1, 'Color is required'),
  type: z.enum(['expense', 'income'])
});

const updateCategorySchema = z.object({
  name: z.string().min(1).max(50).optional(),
  icon: z.string().min(1).optional(),
  color: z.string().min(1).optional(),
  type: z.enum(['expense', 'income']).optional()
});

router.use(authenticate);
router.get('/', CategoryController.list);
router.post('/', validate(createCategorySchema), CategoryController.create);
router.put('/:id', validate(updateCategorySchema), CategoryController.update);
router.delete('/:id', CategoryController.delete);

export default router;
