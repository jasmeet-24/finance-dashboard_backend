const express = require('express');
const authenticate = require('../middleware/auth');
const { requireActive, requireRole } = require('../middleware/rbac');
const validate = require('../middleware/validate');
const {
  createUserSchema,
  updateUserSchema,
} = require('../validators/schemas');
const UserService = require('../services/user.service');
const { sendSuccess, sendCreated } = require('../utils/response');

const router = express.Router();
const guard = [authenticate, requireActive(), requireRole(['admin'])];

router.get('/', guard, async (req, res, next) => {
  try {
    const result = await UserService.listUsers({
      role: req.query.role,
      status: req.query.status,
    });
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
});

router.post('/', guard, validate(createUserSchema), async (req, res, next) => {
  try {
    const result = await UserService.createUser(req.body);
    return sendCreated(res, result);
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', guard, async (req, res, next) => {
  try {
    const result = await UserService.getUser(req.params.id);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
});

router.patch(
  '/:id',
  guard,
  validate(updateUserSchema),
  async (req, res, next) => {
    try {
      const result = await UserService.updateUser(
        req.params.id,
        req.body,
        req.user.id
      );
      return sendSuccess(res, result);
    } catch (error) {
      return next(error);
    }
  }
);

router.delete('/:id', guard, async (req, res, next) => {
  try {
    const result = await UserService.deleteUser(req.params.id, req.user.id);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
