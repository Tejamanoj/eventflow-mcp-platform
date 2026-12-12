import { Router } from 'express';
import { ActivitySource, EventStatus } from '@prisma/client';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import * as eventService from '../services/event.service.js';

export const eventsRouter = Router();

eventsRouter.use(requireAuth);

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

const createEventSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(160),
  description: z.string().min(10, 'Description must be at least 10 characters').max(5000),
  category: z.string().min(2, 'Category is required').max(60),
  date: z.string().min(8, 'Event date is required'),
  startTime: z.string().regex(timeRegex, 'Start time must be HH:MM (24-hour)'),
  endTime: z.string().regex(timeRegex, 'End time must be HH:MM (24-hour)'),
  venue: z.string().min(2, 'Venue is required').max(250),
  registrationDeadline: z.string().min(8, 'Registration deadline is required'),
  capacity: z.coerce.number().int().min(1, 'Capacity must be at least 1').max(100000),
  registrationFeeInr: z.coerce.number().int().min(0, 'Fee cannot be negative').max(1000000).default(0),
  bannerUrl: z.string().url('Banner URL must be a valid URL').optional().or(z.literal('')).nullable(),
  status: z.nativeEnum(EventStatus).optional(),
});

const updateEventSchema = createEventSchema.partial();

eventsRouter.get('/', async (req, res, next) => {
  try {
    const statusParam = typeof req.query.status === 'string' ? req.query.status.toUpperCase() : undefined;
    const status =
      statusParam && statusParam in EventStatus
        ? (statusParam as EventStatus)
        : undefined;
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;

    const events = await eventService.listEvents(req.authContext!.organizationId, {
      status,
      category,
      search,
    });
    res.json({ success: true, data: events });
  } catch (err) {
    next(err);
  }
});

eventsRouter.post('/', validateBody(createEventSchema), async (req, res, next) => {
  try {
    const created = await eventService.createEvent(
      {
        userId: req.authContext!.userId,
        organizationId: req.authContext!.organizationId,
        source: ActivitySource.DASHBOARD,
      },
      req.body,
    );
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

eventsRouter.get('/:eventId', async (req, res, next) => {
  try {
    const event = await eventService.getEventById(
      req.authContext!.organizationId,
      String(req.params.eventId),
    );
    res.json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
});

eventsRouter.patch('/:eventId', validateBody(updateEventSchema), async (req, res, next) => {
  try {
    const updated = await eventService.updateEvent(
      {
        userId: req.authContext!.userId,
        organizationId: req.authContext!.organizationId,
        source: ActivitySource.DASHBOARD,
      },
      String(req.params.eventId),
      req.body,
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

eventsRouter.post('/:eventId/publish', async (req, res, next) => {
  try {
    const updated = await eventService.setEventStatus(
      {
        userId: req.authContext!.userId,
        organizationId: req.authContext!.organizationId,
        source: ActivitySource.DASHBOARD,
      },
      String(req.params.eventId),
      EventStatus.PUBLISHED,
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

eventsRouter.post('/:eventId/unpublish', async (req, res, next) => {
  try {
    const updated = await eventService.setEventStatus(
      {
        userId: req.authContext!.userId,
        organizationId: req.authContext!.organizationId,
        source: ActivitySource.DASHBOARD,
      },
      String(req.params.eventId),
      EventStatus.DRAFT,
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

eventsRouter.post('/:eventId/duplicate', async (req, res, next) => {
  try {
    const duplicated = await eventService.duplicateEvent(
      {
        userId: req.authContext!.userId,
        organizationId: req.authContext!.organizationId,
        source: ActivitySource.DASHBOARD,
      },
      String(req.params.eventId),
    );
    res.status(201).json({ success: true, data: duplicated });
  } catch (err) {
    next(err);
  }
});

eventsRouter.delete('/:eventId', async (req, res, next) => {
  try {
    const deleted = await eventService.deleteEvent(
      {
        userId: req.authContext!.userId,
        organizationId: req.authContext!.organizationId,
        source: ActivitySource.DASHBOARD,
      },
      String(req.params.eventId),
    );
    res.json({ success: true, data: deleted });
  } catch (err) {
    next(err);
  }
});
