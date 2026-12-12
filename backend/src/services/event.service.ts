import { ActivitySource, EventStatus, PlanTier, Prisma, RegistrationStatus } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/error.middleware.js';
import { logActivity } from './activity.service.js';

const PLAN_LIMITS: Record<PlanTier, { maxEvents: number; maxCapacityPerEvent: number }> = {
  FREE: { maxEvents: 10, maxCapacityPerEvent: 500 },
  PRO: { maxEvents: 50, maxCapacityPerEvent: 5000 },
  BUSINESS: { maxEvents: 500, maxCapacityPerEvent: 50000 },
};

export interface ActorContext {
  userId: string;
  organizationId: string;
  source: ActivitySource;
}

export function buildPublicEventUrl(slug: string): string {
  return `${env.APP_BASE_URL.replace(/\/$/, '')}/e/${slug}`;
}

export function parseDateInput(value: string, endOfDay = false): Date {
  const trimmed = value.trim();
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(trimmed);
  const parsed = isDateOnly
    ? new Date(`${trimmed}T${endOfDay ? '23:59:59.000' : '00:00:00.000'}Z`)
    : new Date(trimmed);

  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(400, 'INVALID_DATE', `Invalid date value: "${value}". Use YYYY-MM-DD or ISO-8601.`);
  }
  return parsed;
}

function assertDeadlineValid(eventDate: Date, registrationDeadline: Date): void {
  const eventDay = eventDate.toISOString().slice(0, 10);
  const deadlineDay = registrationDeadline.toISOString().slice(0, 10);
  if (deadlineDay > eventDay) {
    throw new AppError(
      400,
      'INVALID_DEADLINE',
      'Registration deadline cannot be later than the event date.',
    );
  }
}

async function generateUniqueSlug(title: string): Promise<string> {
  const base =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'event';

  let candidate = base;
  let attempt = 0;
  while (attempt < 10) {
    const existing = await prisma.event.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing) {
      return candidate;
    }
    const suffix = Math.random().toString(36).slice(2, 6);
    candidate = `${base}-${suffix}`;
    attempt += 1;
  }
  return `${base}-${Date.now().toString(36)}`;
}

function serializeEvent<
  T extends {
    slug: string;
    _count?: { registrations?: number; sessions?: number };
    registrations?: { status: RegistrationStatus }[];
  },
>(event: T) {
  const { registrations, ...rest } = event;
  const activeRegistrationsCount = registrations
    ? registrations.filter((r) => r.status !== RegistrationStatus.CANCELLED).length
    : (event._count?.registrations ?? 0);

  return {
    ...rest,
    activeRegistrationsCount,
    publicUrl: buildPublicEventUrl(event.slug),
  };
}

export async function createEvent(
  actor: ActorContext,
  input: {
    title: string;
    description: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    venue: string;
    registrationDeadline: string;
    capacity: number;
    registrationFeeInr: number;
    bannerUrl?: string | null;
    status?: EventStatus;
  },
) {
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: actor.organizationId },
    select: { id: true, plan: true },
  });

  const limits = PLAN_LIMITS[org.plan];
  const currentEventCount = await prisma.event.count({
    where: { organizationId: actor.organizationId },
  });

  if (currentEventCount >= limits.maxEvents) {
    throw new AppError(
      403,
      'PLAN_EVENT_LIMIT_REACHED',
      `Your ${org.plan} plan supports up to ${limits.maxEvents} events. Upgrade in Settings to create more.`,
    );
  }

  if (input.capacity > limits.maxCapacityPerEvent) {
    throw new AppError(
      403,
      'PLAN_CAPACITY_LIMIT_EXCEEDED',
      `Your ${org.plan} plan allows up to ${limits.maxCapacityPerEvent} participants per event.`,
    );
  }

  const eventDate = parseDateInput(input.date, false);
  const registrationDeadline = parseDateInput(input.registrationDeadline, true);
  assertDeadlineValid(eventDate, registrationDeadline);

  const slug = await generateUniqueSlug(input.title);

  const event = await prisma.event.create({
    data: {
      organizationId: actor.organizationId,
      createdById: actor.userId,
      title: input.title.trim(),
      slug,
      description: input.description.trim(),
      category: input.category.trim(),
      eventDate,
      startTime: input.startTime.trim(),
      endTime: input.endTime.trim(),
      venue: input.venue.trim(),
      registrationDeadline,
      capacity: input.capacity,
      registrationFeeInr: input.registrationFeeInr,
      bannerUrl: input.bannerUrl?.trim() || null,
      status: input.status ?? EventStatus.DRAFT,
    },
    include: {
      _count: { select: { sessions: true, registrations: true } },
    },
  });

  await logActivity({
    organizationId: actor.organizationId,
    userId: actor.userId,
    eventId: event.id,
    source: actor.source,
    action: 'EVENT_CREATED',
    summary: `Created event "${event.title}" (${event.status})`,
    metadata: { capacity: event.capacity, feeInr: event.registrationFeeInr },
  });

  return serializeEvent(event);
}

export async function listEvents(
  organizationId: string,
  filters?: { status?: EventStatus; category?: string; search?: string },
) {
  const where: Prisma.EventWhereInput = {
    organizationId,
    ...(filters?.status ? { status: filters.status } : {}),
    ...(filters?.category
      ? { category: { equals: filters.category.trim(), mode: 'insensitive' } }
      : {}),
    ...(filters?.search
      ? {
          OR: [
            { title: { contains: filters.search.trim(), mode: 'insensitive' } },
            { venue: { contains: filters.search.trim(), mode: 'insensitive' } },
            { category: { contains: filters.search.trim(), mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const events = await prisma.event.findMany({
    where,
    orderBy: [{ eventDate: 'asc' }, { createdAt: 'desc' }],
    include: {
      _count: { select: { sessions: true } },
      registrations: { select: { status: true } },
    },
  });

  return events.map((event) => serializeEvent(event));
}

export async function getEventById(organizationId: string, eventId: string) {
  const event = await prisma.event.findFirst({
    where: { id: eventId, organizationId },
    include: {
      organization: {
        select: { id: true, name: true, contactEmail: true, contactPhone: true, website: true },
      },
      sessions: {
        orderBy: [{ startTime: 'asc' }, { sortOrder: 'asc' }],
      },
      registrations: {
        orderBy: { registeredAt: 'desc' },
      },
    },
  });

  if (!event) {
    throw new AppError(404, 'EVENT_NOT_FOUND', `Event with id "${eventId}" was not found.`);
  }

  const activeCount = event.registrations.filter(
    (r) => r.status !== RegistrationStatus.CANCELLED,
  ).length;

  return {
    ...event,
    activeRegistrationsCount: activeCount,
    remainingSeats: Math.max(0, event.capacity - activeCount),
    publicUrl: buildPublicEventUrl(event.slug),
  };
}

export async function updateEvent(
  actor: ActorContext,
  eventId: string,
  input: {
    title?: string;
    description?: string;
    category?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    venue?: string;
    registrationDeadline?: string;
    capacity?: number;
    registrationFeeInr?: number;
    bannerUrl?: string | null;
    status?: EventStatus;
  },
) {
  const existing = await prisma.event.findFirst({
    where: { id: eventId, organizationId: actor.organizationId },
    include: {
      registrations: {
        where: { status: { not: RegistrationStatus.CANCELLED } },
        select: { id: true },
      },
    },
  });

  if (!existing) {
    throw new AppError(404, 'EVENT_NOT_FOUND', `Event with id "${eventId}" was not found.`);
  }

  if (input.capacity !== undefined && input.capacity < existing.registrations.length) {
    throw new AppError(
      400,
      'CAPACITY_BELOW_REGISTRATIONS',
      `Capacity cannot be reduced below current active registrations (${existing.registrations.length}).`,
    );
  }

  const nextEventDate = input.date ? parseDateInput(input.date, false) : existing.eventDate;
  const nextDeadline = input.registrationDeadline
    ? parseDateInput(input.registrationDeadline, true)
    : existing.registrationDeadline;
  assertDeadlineValid(nextEventDate, nextDeadline);

  const updated = await prisma.event.update({
    where: { id: existing.id },
    data: {
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description.trim() } : {}),
      ...(input.category !== undefined ? { category: input.category.trim() } : {}),
      ...(input.date !== undefined ? { eventDate: nextEventDate } : {}),
      ...(input.startTime !== undefined ? { startTime: input.startTime.trim() } : {}),
      ...(input.endTime !== undefined ? { endTime: input.endTime.trim() } : {}),
      ...(input.venue !== undefined ? { venue: input.venue.trim() } : {}),
      ...(input.registrationDeadline !== undefined
        ? { registrationDeadline: nextDeadline }
        : {}),
      ...(input.capacity !== undefined ? { capacity: input.capacity } : {}),
      ...(input.registrationFeeInr !== undefined
        ? { registrationFeeInr: input.registrationFeeInr }
        : {}),
      ...(input.bannerUrl !== undefined ? { bannerUrl: input.bannerUrl?.trim() || null } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
    },
    include: {
      _count: { select: { sessions: true } },
      registrations: { select: { status: true } },
    },
  });

  await logActivity({
    organizationId: actor.organizationId,
    userId: actor.userId,
    eventId: updated.id,
    source: actor.source,
    action: 'EVENT_UPDATED',
    summary: `Updated event "${updated.title}"`,
    metadata: { updatedFields: Object.keys(input) },
  });

  return serializeEvent(updated);
}

export async function setEventStatus(
  actor: ActorContext,
  eventId: string,
  targetStatus: EventStatus,
) {
  const existing = await prisma.event.findFirst({
    where: { id: eventId, organizationId: actor.organizationId },
  });

  if (!existing) {
    throw new AppError(404, 'EVENT_NOT_FOUND', `Event with id "${eventId}" was not found.`);
  }

  if (targetStatus === EventStatus.PUBLISHED) {
    if (!existing.title || !existing.description || !existing.venue || existing.capacity <= 0) {
      throw new AppError(
        400,
        'EVENT_INCOMPLETE',
        'Event must have title, description, venue, and positive capacity before publishing.',
      );
    }
  }

  const updated = await prisma.event.update({
    where: { id: existing.id },
    data: { status: targetStatus },
    include: {
      _count: { select: { sessions: true } },
      registrations: { select: { status: true } },
    },
  });

  await logActivity({
    organizationId: actor.organizationId,
    userId: actor.userId,
    eventId: updated.id,
    source: actor.source,
    action: targetStatus === EventStatus.PUBLISHED ? 'EVENT_PUBLISHED' : 'EVENT_STATUS_CHANGED',
    summary: `${targetStatus === EventStatus.PUBLISHED ? 'Published' : `Marked ${targetStatus} for`} "${updated.title}"`,
  });

  return serializeEvent(updated);
}

export async function duplicateEvent(actor: ActorContext, eventId: string) {
  const existing = await prisma.event.findFirst({
    where: { id: eventId, organizationId: actor.organizationId },
    include: { sessions: true },
  });

  if (!existing) {
    throw new AppError(404, 'EVENT_NOT_FOUND', `Event with id "${eventId}" was not found.`);
  }

  const copyTitle = `${existing.title} (Copy)`;
  const slug = await generateUniqueSlug(copyTitle);

  const duplicated = await prisma.$transaction(async (tx) => {
    const created = await tx.event.create({
      data: {
        organizationId: actor.organizationId,
        createdById: actor.userId,
        title: copyTitle,
        slug,
        description: existing.description,
        category: existing.category,
        eventDate: existing.eventDate,
        startTime: existing.startTime,
        endTime: existing.endTime,
        venue: existing.venue,
        registrationDeadline: existing.registrationDeadline,
        capacity: existing.capacity,
        registrationFeeInr: existing.registrationFeeInr,
        bannerUrl: existing.bannerUrl,
        status: EventStatus.DRAFT,
      },
    });

    if (existing.sessions.length > 0) {
      await tx.eventSession.createMany({
        data: existing.sessions.map((s) => ({
          eventId: created.id,
          title: s.title,
          description: s.description,
          startTime: s.startTime,
          endTime: s.endTime,
          speaker: s.speaker,
          sortOrder: s.sortOrder,
        })),
      });
    }

    return tx.event.findUniqueOrThrow({
      where: { id: created.id },
      include: {
        _count: { select: { sessions: true } },
        registrations: { select: { status: true } },
      },
    });
  });

  await logActivity({
    organizationId: actor.organizationId,
    userId: actor.userId,
    eventId: duplicated.id,
    source: actor.source,
    action: 'EVENT_DUPLICATED',
    summary: `Duplicated "${existing.title}" as "${duplicated.title}"`,
  });

  return serializeEvent(duplicated);
}

export async function deleteEvent(actor: ActorContext, eventId: string) {
  const existing = await prisma.event.findFirst({
    where: { id: eventId, organizationId: actor.organizationId },
    select: { id: true, title: true },
  });

  if (!existing) {
    throw new AppError(404, 'EVENT_NOT_FOUND', `Event with id "${eventId}" was not found.`);
  }

  await prisma.event.delete({
    where: { id: existing.id },
  });

  await logActivity({
    organizationId: actor.organizationId,
    userId: actor.userId,
    eventId: null,
    source: actor.source,
    action: 'EVENT_DELETED',
    summary: `Deleted event "${existing.title}"`,
    metadata: { deletedEventId: existing.id },
  });

  return { deletedId: existing.id, title: existing.title };
}

export async function getPublicEvent(slugOrId: string) {
  const event = await prisma.event.findFirst({
    where: {
      status: EventStatus.PUBLISHED,
      OR: [{ slug: slugOrId }, { id: slugOrId }],
    },
    include: {
      organization: {
        select: { name: true, contactEmail: true, contactPhone: true, website: true },
      },
      sessions: {
        orderBy: [{ startTime: 'asc' }, { sortOrder: 'asc' }],
      },
      registrations: {
        where: { status: { not: RegistrationStatus.CANCELLED } },
        select: { id: true },
      },
    },
  });

  if (!event) {
    throw new AppError(404, 'PUBLIC_EVENT_NOT_FOUND', 'Published event not found.');
  }

  const activeRegistrationsCount = event.registrations.length;
  const remainingSeats = Math.max(0, event.capacity - activeRegistrationsCount);
  const isDeadlinePassed = new Date() > event.registrationDeadline;

  return {
    id: event.id,
    title: event.title,
    slug: event.slug,
    description: event.description,
    category: event.category,
    eventDate: event.eventDate,
    startTime: event.startTime,
    endTime: event.endTime,
    venue: event.venue,
    registrationDeadline: event.registrationDeadline,
    capacity: event.capacity,
    registrationFeeInr: event.registrationFeeInr,
    bannerUrl: event.bannerUrl,
    status: event.status,
    organization: event.organization,
    sessions: event.sessions,
    activeRegistrationsCount,
    remainingSeats,
    isDeadlinePassed,
    isFull: remainingSeats === 0,
    publicUrl: buildPublicEventUrl(event.slug),
  };
}
