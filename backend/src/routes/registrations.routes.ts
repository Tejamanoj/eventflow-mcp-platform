import { Router } from 'express';
import { ActivitySource, RegistrationStatus } from '@prisma/client';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import * as registrationService from '../services/registration.service.js';

export const registrationsRouter = Router();

registrationsRouter.use(requireAuth);

const updateStatusSchema = z.object({
  status: z.nativeEnum(RegistrationStatus),
});

registrationsRouter.get('/', async (req, res, next) => {
  try {
    const eventId = typeof req.query.eventId === 'string' ? req.query.eventId : undefined;
    const statusParam =
      typeof req.query.status === 'string' ? req.query.status.toUpperCase() : undefined;
    const status =
      statusParam && statusParam in RegistrationStatus
        ? (statusParam as RegistrationStatus)
        : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;

    const registrations = await registrationService.listRegistrations(req.authContext!.organizationId, {
      eventId,
      status,
      search,
    });
    res.json({ success: true, data: registrations });
  } catch (err) {
    next(err);
  }
});

registrationsRouter.patch(
  '/:registrationId/status',
  validateBody(updateStatusSchema),
  async (req, res, next) => {
    try {
      const updated = await registrationService.updateRegistrationStatus(
        {
          userId: req.authContext!.userId,
          organizationId: req.authContext!.organizationId,
          source: ActivitySource.DASHBOARD,
        },
        String(req.params.registrationId),
        req.body.status,
      );
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  },
);
