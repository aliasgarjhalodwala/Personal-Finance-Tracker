import { Router } from 'express';
import { z } from 'zod';
import { TransactionController } from '../controllers/transaction.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';

const router = Router();

const createTxSchema = z.object({
  type: z.enum(['expense', 'income']),
  amount: z.number().positive('Amount must be greater than zero').optional(),
  amountInMinorUnits: z.number().int().positive().optional(),
  title: z.string().min(1, 'Title is required').max(200),
  categoryId: z.string().min(1, 'Category is required'),
  paymentMethod: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD').optional(),
  time: z.string().optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
  receiptUrl: z.string().optional(),
  isRecurring: z.boolean().optional()
}).refine(data => data.amount !== undefined || data.amountInMinorUnits !== undefined, {
  message: 'Either amount or amountInMinorUnits must be provided'
});

const updateTxSchema = z.object({
  type: z.enum(['expense', 'income']).optional(),
  amount: z.number().positive().optional(),
  amountInMinorUnits: z.number().int().positive().optional(),
  title: z.string().min(1).max(200).optional(),
  categoryId: z.string().min(1).optional(),
  paymentMethod: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  time: z.string().optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
  receiptUrl: z.string().optional(),
  isRecurring: z.boolean().optional()
});

router.use(authenticate);
router.post('/', validate(createTxSchema), TransactionController.create);
router.get('/', TransactionController.list);
router.get('/:id', TransactionController.getById);
router.put('/:id', validate(updateTxSchema), TransactionController.update);
router.delete('/:id', TransactionController.delete);

export default router;
