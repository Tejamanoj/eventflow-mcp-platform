import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { ActorContext } from './event.service.js';
import { logActivity } from './activity.service.js';

export async function listEventSessions(organizationId: string, eventId: string) {
  const event = await prisma.event.findFirst({
    where: { id: eventId, organizationId },
    select: { id: true },
  });

  if (!event) {
    throw new AppError(404, 'EVENT_NOT_FOUND', `Event with id "${eventId}" was not found.`);
  }

  return prisma.eventSession.findMany({
    where: { eventId },
    orderBy: [{ startTime: 'asc' }, { sortOrder: 'asc' }],
  });
}

export async function createEventSession(
  actor: ActorContext,
  eventId: string,
  input: {
    title: string;
    description: string;
    startTime: string;
    endTime: string;
    speaker: string;
    sortOrder?: number;
  },
) {
  const event = await prisma.event.findFirst({
    where: { id: eventId, organizationId: actor.organizationId },
    select: { id: true, title: true },
  });

  if (!event) {
    throw new AppError(404, 'EVENT_NOT_FOUND', `Event with id "${eventId}" was not found.`);
  }

  if (input.startTime.trim() >= input.endTime.trim()) {
    throw new AppError(
      400,
      'INVALID_SESSION_TIME',
      'Session end time must be after session start time.',
    );
  }

  const session = await prisma.eventSession.create({
    data: {
      eventId: event.id,
      title: input.title.trim(),
      description: input.description.trim(),
      startTime: input.startTime.trim(),
      endTime: input.endTime.trim(),
      speaker: input.speaker.trim(),
      sortOrder: input.sortOrder ?? 0,
    },
  });

  await logActivity({
    organizationId: actor.organizationId,
    userId: actor.userId,
    eventId: event.id,
    source: actor.source,
    action: 'SESSION_CREATED',
    summary: `Added session "${session.title}" to "${event.title}"`,
  });

  return session;
}

export async function updateEventSession(
  actor: ActorContext,
  eventId: string,
  sessionId: string,
  input: {
    title?: string;
    description?: string;
    startTime?: string;
    endTime?: string;
    speaker?: string;
    sortOrder?: number;
  },
) {
  const existing = await prisma.eventSession.findFirst({
    where: {
      id: sessionId,
      eventId,
      event: { organizationId: actor.organizationId },
    },
    include: { event: { select: { title: true } } },
  });

  if (!existing) {
    throw new AppError(404, 'SESSION_NOT_FOUND', 'Event session not found.');
  }

  const nextStart = input.startTime !== undefined ? input.startTime.trim() : existing.startTime;
  const nextEnd = input.endTime !== undefined ? input.endTime.trim() : existing.endTime;
  if (nextStart >= nextEnd) {
    throw new AppError(
      400,
      'INVALID_SESSION_TIME',
      'Session end time must be after session start time.',
    );
  }

  const updated = await prisma.eventSession.update({
    where: { id: existing.id },
    data: {
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description.trim() } : {}),
      ...(input.startTime !== undefined ? { startTime: nextStart } : {}),
      ...(input.endTime !== undefined ? { endTime: nextEnd } : {}),
      ...(input.speaker !== undefined ? { speaker: input.speaker.trim() } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
    },
  });

  await logActivity({
    organizationId: actor.organizationId,
    userId: actor.userId,
    eventId,
    source: actor.source,
    action: 'SESSION_UPDATED',
    summary: `Updated session "${updated.title}" in "${existing.event.title}"`,
  });

  return updated;
}

export async function deleteEventSession(
  actor: ActorContext,
  eventId: string,
  sessionId: string,
) {
  const existing = await prisma.eventSession.findFirst({
    where: {
      id: sessionId,
      eventId,
      event: { organizationId: actor.organizationId },
    },
    include: { event: { select: { title: true } } },
  });

  if (!existing) {
    throw new AppError(404, 'SESSION_NOT_FOUND', 'Event session not found.');
  }

  await prisma.eventSession.delete({
    where: { id: existing.id },
  });

  await logActivity({
    organizationId: actor.organizationId,
    userId: actor.userId,
    eventId,
    source: actor.source,
    action: 'SESSION_DELETED',
    summary: `Removed session "${existing.title}" from "${existing.event.title}"`,
  });

  return { deletedId: existing.id };
}
