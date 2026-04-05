const { z } = require('zod');

function isValidCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
  .refine(isValidCalendarDate, 'Date must be a valid calendar date');

const loginSchema = z.object({
  email: z.string().email('Email must be a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const createUserSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters long')
    .max(100, 'Name must be at most 100 characters long'),
  email: z.string().email('Email must be a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/\d/, 'Password must contain at least one digit'),
  role: z.enum(['viewer', 'analyst', 'admin']).optional().default('viewer'),
});

const updateUserSchema = z
  .object({
    name: z
      .string()
      .min(2, 'Name must be at least 2 characters long')
      .max(100, 'Name must be at most 100 characters long')
      .optional(),
    role: z.enum(['viewer', 'analyst', 'admin']).optional(),
    status: z.enum(['active', 'inactive']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

const createTransactionSchema = z.object({
  amount: z
    .number({
      invalid_type_error: 'Amount must be a number',
      required_error: 'Amount is required',
    })
    .positive('Amount must be greater than 0')
    .multipleOf(0.01, 'Amount must have at most 2 decimal places'),
  type: z.enum(['income', 'expense']),
  category: z
    .string()
    .min(1, 'Category is required')
    .max(50, 'Category must be at most 50 characters long'),
  date: dateStringSchema,
  notes: z
    .string()
    .max(500, 'Notes must be at most 500 characters long')
    .nullable()
    .optional(),
});

const updateTransactionSchema = z
  .object({
    amount: z
      .number({ invalid_type_error: 'Amount must be a number' })
      .positive('Amount must be greater than 0')
      .multipleOf(0.01, 'Amount must have at most 2 decimal places')
      .optional(),
    type: z.enum(['income', 'expense']).optional(),
    category: z
      .string()
      .min(1, 'Category is required')
      .max(50, 'Category must be at most 50 characters long')
      .optional(),
    date: dateStringSchema.optional(),
    notes: z
      .string()
      .max(500, 'Notes must be at most 500 characters long')
      .nullable()
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

const transactionQuerySchema = z
  .object({
    type: z.enum(['income', 'expense']).optional(),
    category: z.string().optional(),
    startDate: dateStringSchema.optional(),
    endDate: dateStringSchema.optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .refine(
    (data) =>
      !data.startDate || !data.endDate || data.startDate <= data.endDate,
    {
      message: 'startDate cannot be after endDate',
      path: ['startDate'],
    }
  );

const dashboardQuerySchema = z
  .object({
    startDate: dateStringSchema.optional(),
    endDate: dateStringSchema.optional(),
    limit: z.coerce.number().int().min(1).max(50).optional(),
  })
  .refine(
    (data) =>
      !data.startDate || !data.endDate || data.startDate <= data.endDate,
    {
      message: 'startDate cannot be after endDate',
      path: ['startDate'],
    }
  );

module.exports = {
  loginSchema,
  createUserSchema,
  updateUserSchema,
  createTransactionSchema,
  updateTransactionSchema,
  transactionQuerySchema,
  dashboardQuerySchema,
};
