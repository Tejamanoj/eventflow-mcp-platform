import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.middleware.js';
import * as eventService from '../services/event.service.js';
import * as registrationService from '../services/registration.service.js';

export const publicRouter = Router();

const publicRegistrationSchema = z.object({
  participantName: z.string().min(2, 'Full name is required').max(120),
  participantEmail: z.string().email('Valid email address is required'),
  participantPhone: z.string().max(25).optional().or(z.literal('')),
  affiliation: z.string().max(160).optional().or(z.literal('')),
});

publicRouter.get('/events/:slugOrId', async (req, res, next) => {
  try {
    const event = await eventService.getPublicEvent(String(req.params.slugOrId));
    res.json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
});

publicRouter.post(
  '/events/:slugOrId/register',
  validateBody(publicRegistrationSchema),
  async (req, res, next) => {
    try {
      const registration = await registrationService.registerParticipantForPublicEvent(
        String(req.params.slugOrId),
        req.body,
      );
      res.status(201).json({ success: true, data: registration });
    } catch (err) {
      next(err);
    }
  },
);
