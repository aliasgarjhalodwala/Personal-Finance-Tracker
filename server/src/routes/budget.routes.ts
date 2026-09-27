import { Router } from 'express';
import { z } from 'zod';
import { BudgetController } from '../controllers/budget.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';

const router = Router();

const createBudgetSchema = z.object({
  categoryId: z.string().min(1, 'Category is required'),
  amount: z.number().positive('Amount must be positive').optional(),
  amountInMinorUnits: z.number().int().positive().optional(),
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be YYYY-MM').optional(),
  alertThreshold: z.number().min(1).max(100).optional()
}).refine(data => data.amount !== undefined || data.amountInMinorUnits !== undefined, {
  message: 'Either amount or amountInMinorUnits must be provided'
});

const updateBudgetSchema = z.object({
  categoryId: z.string().min(1).optional(),
  amount: z.number().positive().optional(),
  amountInMinorUnits: z.number().int().positive().optional(),
  alertThreshold: z.number().min(1).max(100).optional()
});

router.use(authenticate);
router.get('/', BudgetController.list);
router.post('/', validate(createBudgetSchema), BudgetController.create);
router.put('/:id', validate(updateBudgetSchema), BudgetController.update);
router.delete('/:id', BudgetController.delete);

export default router;
