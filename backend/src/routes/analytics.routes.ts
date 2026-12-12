import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import * as analyticsService from '../services/analytics.service.js';

export const analyticsRouter = Router();

analyticsRouter.use(requireAuth);

analyticsRouter.get('/overview', async (req, res, next) => {
  try {
    const overview = await analyticsService.getDashboardOverview(req.authContext!.organizationId);
    res.json({ success: true, data: overview });
  } catch (err) {
    next(err);
  }
});

analyticsRouter.get('/events/:eventId', async (req, res, next) => {
  try {
    const analytics = await analyticsService.getEventAnalytics(
      req.authContext!.organizationId,
      String(req.params.eventId),
    );
    res.json({ success: true, data: analytics });
  } catch (err) {
    next(err);
  }
});
