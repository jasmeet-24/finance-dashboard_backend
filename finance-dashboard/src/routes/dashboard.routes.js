const express = require('express');
const authenticate = require('../middleware/auth');
const { requireActive, requireMinRole } = require('../middleware/rbac');
const validate = require('../middleware/validate');
const { dashboardQuerySchema } = require('../validators/schemas');
const DashboardService = require('../services/dashboard.service');
const { sendSuccess } = require('../utils/response');

const router = express.Router();

router.use(
  authenticate,
  requireActive(),
  requireMinRole('analyst'),
  validate(dashboardQuerySchema, 'query')
);

router.get('/overview', async (req, res, next) => {
  try {
    const result = await DashboardService.getOverview(req.query);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
});

router.get('/summary', async (req, res, next) => {
  try {
    const result = await DashboardService.getSummary(req.query);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
});

router.get('/categories', async (req, res, next) => {
  try {
    const result = await DashboardService.getCategoryBreakdown(req.query);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
});

router.get('/trends/monthly', async (req, res, next) => {
  try {
    const result = await DashboardService.getMonthlyTrends(req.query);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
});

router.get('/trends/weekly', async (req, res, next) => {
  try {
    const result = await DashboardService.getWeeklyTrends(req.query);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
});

router.get('/recent', async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
    const result = await DashboardService.getRecentActivity(limit);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
