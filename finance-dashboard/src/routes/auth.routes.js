const express = require('express');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const { loginSchema } = require('../validators/schemas');
const AuthService = require('../services/auth.service');
const { sendSuccess } = require('../utils/response');

const router = express.Router();

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await AuthService.login(email, password);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    return sendSuccess(res, req.user);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
