import { Router } from 'express';
import { ActivitySource } from '@prisma/client';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import * as sessionService from '../services/session.service.js';

export const sessionsRouter = Router({ mergeParams: true });

sessionsRouter.use(requireAuth);

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

const sessionSchema = z.object({
  title: z.string().min(2, 'Session title is required').max(160),
  description: z.string().min(3, 'Description is required').max(2000),
  startTime: z.string().regex(timeRegex, 'Start time must be HH:MM (24-hour)'),
  endTime: z.string().regex(timeRegex, 'End time must be HH:MM (24-hour)'),
  speaker: z.string().min(2, 'Speaker name is required').max(120),
  sortOrder: z.coerce.number().int().min(0).optional(),
});

const updateSessionSchema = sessionSchema.partial();

sessionsRouter.get('/', async (req, res, next) => {
  try {
    const eventId = String((req.params as Record<string, string>).eventId);
    const sessions = await sessionService.listEventSessions(
      req.authContext!.organizationId,
      eventId,
    );
    res.json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
});

sessionsRouter.post('/', validateBody(sessionSchema), async (req, res, next) => {
  try {
    const eventId = String((req.params as Record<string, string>).eventId);
    const session = await sessionService.createEventSession(
      {
        userId: req.authContext!.userId,
        organizationId: req.authContext!.organizationId,
        source: ActivitySource.DASHBOARD,
      },
      eventId,
      req.body,
    );
    res.status(201).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
});

sessionsRouter.patch('/:sessionId', validateBody(updateSessionSchema), async (req, res, next) => {
  try {
    const params = req.params as Record<string, string>;
    const session = await sessionService.updateEventSession(
      {
        userId: req.authContext!.userId,
        organizationId: req.authContext!.organizationId,
        source: ActivitySource.DASHBOARD,
      },
      String(params.eventId),
      String(params.sessionId),
      req.body,
    );
    res.json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
});

sessionsRouter.delete('/:sessionId', async (req, res, next) => {
  try {
    const params = req.params as Record<string, string>;
    const result = await sessionService.deleteEventSession(
      {
        userId: req.authContext!.userId,
        organizationId: req.authContext!.organizationId,
        source: ActivitySource.DASHBOARD,
      },
      String(params.eventId),
      String(params.sessionId),
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});
