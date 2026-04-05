const express = require('express');
const authenticate = require('../middleware/auth');
const { requireActive, requireRole } = require('../middleware/rbac');
const validate = require('../middleware/validate');
const {
  createTransactionSchema,
  updateTransactionSchema,
  transactionQuerySchema,
} = require('../validators/schemas');
const TransactionService = require('../services/transaction.service');
const { sendSuccess, sendCreated } = require('../utils/response');

const router = express.Router();
const baseGuard = [authenticate, requireActive()];
const writeGuard = [...baseGuard, requireRole(['admin'])];

router.get(
  '/',
  baseGuard,
  validate(transactionQuerySchema, 'query'),
  async (req, res, next) => {
    try {
      const result = await TransactionService.listTransactions(req.query);
      return sendSuccess(res, result.records, 200, result.pagination);
    } catch (error) {
      return next(error);
    }
  }
);

router.post(
  '/',
  writeGuard,
  validate(createTransactionSchema),
  async (req, res, next) => {
    try {
      const result = await TransactionService.createTransaction(
        req.body,
        req.user.id
      );
      return sendCreated(res, result);
    } catch (error) {
      return next(error);
    }
  }
);

router.get('/:id', baseGuard, async (req, res, next) => {
  try {
    const result = await TransactionService.getTransaction(req.params.id);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
});

router.patch(
  '/:id',
  writeGuard,
  validate(updateTransactionSchema),
  async (req, res, next) => {
    try {
      const result = await TransactionService.updateTransaction(
        req.params.id,
        req.body
      );
      return sendSuccess(res, result);
    } catch (error) {
      return next(error);
    }
  }
);

router.delete('/:id', writeGuard, async (req, res, next) => {
  try {
    const result = await TransactionService.deleteTransaction(req.params.id);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
