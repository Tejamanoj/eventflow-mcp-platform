import { ActivitySource, EventStatus, RegistrationStatus } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { logActivity } from './activity.service.js';
import { ActorContext } from './event.service.js';

export async function registerParticipantForPublicEvent(
  slugOrId: string,
  input: {
    participantName: string;
    participantEmail: string;
    participantPhone?: string;
    affiliation?: string;
  },
) {
  const normalizedEmail = input.participantEmail.trim().toLowerCase();

  const event = await prisma.event.findFirst({
    where: {
      OR: [{ slug: slugOrId }, { id: slugOrId }],
    },
    include: {
      registrations: {
        select: { id: true, participantEmail: true, status: true },
      },
    },
  });

  if (!event || event.status !== EventStatus.PUBLISHED) {
    throw new AppError(404, 'EVENT_NOT_AVAILABLE', 'This event is not open for registration.');
  }

  if (new Date() > event.registrationDeadline) {
    throw new AppError(
      400,
      'DEADLINE_PASSED',
      'The registration deadline for this event has passed.',
    );
  }

  const activeCount = event.registrations.filter(
    (r) => r.status !== RegistrationStatus.CANCELLED,
  ).length;

  const existing = event.registrations.find(
    (r) => r.participantEmail.toLowerCase() === normalizedEmail,
  );

  if (existing && existing.status !== RegistrationStatus.CANCELLED) {
    throw new AppError(
      409,
      'DUPLICATE_REGISTRATION',
      'This email is already registered for the event.',
    );
  }

  if (activeCount >= event.capacity) {
    throw new AppError(400, 'EVENT_FULL', 'This event has reached maximum participant capacity.');
  }

  const isPaidEvent = event.registrationFeeInr > 0;
  const targetStatus = isPaidEvent
    ? RegistrationStatus.PAYMENT_PENDING
    : RegistrationStatus.CONFIRMED;
  const paymentNote = isPaidEvent
    ? `Offline payment pending (₹${event.registrationFeeInr} payable via organizer check-in / UPI instructions)`
    : 'Free event — registration confirmed';

  const registration = existing
    ? await prisma.registration.update({
        where: { id: existing.id },
        data: {
          participantName: input.participantName.trim(),
          participantPhone: input.participantPhone?.trim() || null,
          affiliation: input.affiliation?.trim() || null,
          status: targetStatus,
          paymentNote,
          cancelledAt: null,
          registeredAt: new Date(),
        },
      })
    : await prisma.registration.create({
        data: {
          eventId: event.id,
          participantName: input.participantName.trim(),
          participantEmail: normalizedEmail,
          participantPhone: input.participantPhone?.trim() || null,
          affiliation: input.affiliation?.trim() || null,
          status: targetStatus,
          paymentNote,
        },
      });

  await logActivity({
    organizationId: event.organizationId,
    eventId: event.id,
    source: ActivitySource.PUBLIC,
    action: 'REGISTRATION_CREATED',
    summary: `${registration.participantName} registered for "${event.title}" (${registration.status})`,
  });

  return registration;
}

export async function listRegistrations(
  organizationId: string,
  filters?: { eventId?: string; status?: RegistrationStatus; search?: string },
) {
  if (filters?.eventId) {
    const event = await prisma.event.findFirst({
      where: { id: filters.eventId, organizationId },
      select: { id: true },
    });
    if (!event) {
      throw new AppError(404, 'EVENT_NOT_FOUND', `Event with id "${filters.eventId}" was not found.`);
    }
  }

  const registrations = await prisma.registration.findMany({
    where: {
      event: { organizationId },
      ...(filters?.eventId ? { eventId: filters.eventId } : {}),
      ...(filters?.status ? { status: filters.status } : {}),
      ...(filters?.search
        ? {
            OR: [
              { participantName: { contains: filters.search.trim(), mode: 'insensitive' } },
              { participantEmail: { contains: filters.search.trim(), mode: 'insensitive' } },
              { affiliation: { contains: filters.search.trim(), mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    orderBy: { registeredAt: 'desc' },
    include: {
      event: {
        select: {
          id: true,
          title: true,
          slug: true,
          registrationFeeInr: true,
          capacity: true,
        },
      },
    },
  });

  return registrations;
}

export async function updateRegistrationStatus(
  actor: ActorContext,
  registrationId: string,
  status: RegistrationStatus,
) {
  const existing = await prisma.registration.findFirst({
    where: {
      id: registrationId,
      event: { organizationId: actor.organizationId },
    },
    include: {
      event: { select: { id: true, title: true } },
    },
  });

  if (!existing) {
    throw new AppError(404, 'REGISTRATION_NOT_FOUND', 'Registration record not found.');
  }

  const updated = await prisma.registration.update({
    where: { id: existing.id },
    data: {
      status,
      cancelledAt: status === RegistrationStatus.CANCELLED ? new Date() : null,
      ...(status === RegistrationStatus.CONFIRMED && existing.status === RegistrationStatus.PAYMENT_PENDING
        ? { paymentNote: 'Offline payment verified by organizer' }
        : {}),
    },
  });

  await logActivity({
    organizationId: actor.organizationId,
    userId: actor.userId,
    eventId: existing.event.id,
    source: actor.source,
    action: 'REGISTRATION_STATUS_UPDATED',
    summary: `Updated registration for ${existing.participantName} (${existing.event.title}) to ${status}`,
  });

  return updated;
}
