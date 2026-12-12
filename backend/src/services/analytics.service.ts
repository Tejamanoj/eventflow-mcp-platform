import { EventStatus, RegistrationStatus } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { getRecentActivity } from './activity.service.js';

export async function getDashboardOverview(organizationId: string) {
  const now = new Date();

  const [events, recentActivity] = await Promise.all([
    prisma.event.findMany({
      where: { organizationId },
      orderBy: { eventDate: 'asc' },
      include: {
        registrations: {
          select: { status: true, registeredAt: true },
        },
        _count: { select: { sessions: true } },
      },
    }),
    getRecentActivity(organizationId, 12),
  ]);

  let totalEvents = 0;
  let publishedEvents = 0;
  let draftEvents = 0;
  let totalRegistrations = 0;
  let confirmedRegistrations = 0;
  let paymentPendingRegistrations = 0;
  let cancelledRegistrations = 0;
  let totalCapacity = 0;

  const upcomingEvents: Array<{
    id: string;
    title: string;
    slug: string;
    category: string;
    eventDate: Date;
    venue: string;
    status: EventStatus;
    capacity: number;
    activeRegistrations: number;
    registrationFeeInr: number;
  }> = [];

  const eventPerformance: Array<{
    id: string;
    title: string;
    status: EventStatus;
    capacity: number;
    activeRegistrations: number;
    utilizationPercent: number;
    pendingFeeInr: number;
    verifiedFeeInr: number;
  }> = [];

  for (const ev of events) {
    totalEvents += 1;
    if (ev.status === EventStatus.PUBLISHED) publishedEvents += 1;
    if (ev.status === EventStatus.DRAFT) draftEvents += 1;

    let evConfirmed = 0;
    let evPending = 0;
    let evCancelled = 0;

    for (const reg of ev.registrations) {
      if (reg.status === RegistrationStatus.CONFIRMED) evConfirmed += 1;
      else if (reg.status === RegistrationStatus.PAYMENT_PENDING) evPending += 1;
      else if (reg.status === RegistrationStatus.CANCELLED) evCancelled += 1;
    }

    const evActive = evConfirmed + evPending;
    totalRegistrations += evActive;
    confirmedRegistrations += evConfirmed;
    paymentPendingRegistrations += evPending;
    cancelledRegistrations += evCancelled;
    totalCapacity += ev.capacity;

    if (ev.eventDate >= now && ev.status !== EventStatus.CANCELLED) {
      upcomingEvents.push({
        id: ev.id,
        title: ev.title,
        slug: ev.slug,
        category: ev.category,
        eventDate: ev.eventDate,
        venue: ev.venue,
        status: ev.status,
        capacity: ev.capacity,
        activeRegistrations: evActive,
        registrationFeeInr: ev.registrationFeeInr,
      });
    }

    const utilizationPercent =
      ev.capacity > 0 ? Math.round((evActive / ev.capacity) * 1000) / 10 : 0;

    eventPerformance.push({
      id: ev.id,
      title: ev.title,
      status: ev.status,
      capacity: ev.capacity,
      activeRegistrations: evActive,
      utilizationPercent,
      pendingFeeInr: evPending * ev.registrationFeeInr,
      verifiedFeeInr: evConfirmed * ev.registrationFeeInr,
    });
  }

  return {
    stats: {
      totalEvents,
      publishedEvents,
      draftEvents,
      totalRegistrations,
      confirmedRegistrations,
      paymentPendingRegistrations,
      cancelledRegistrations,
      totalCapacity,
      overallUtilizationPercent:
        totalCapacity > 0 ? Math.round((totalRegistrations / totalCapacity) * 1000) / 10 : 0,
    },
    upcomingEvents: upcomingEvents.slice(0, 6),
    eventPerformance,
    recentActivity,
  };
}

export async function getEventAnalytics(organizationId: string, eventId: string) {
  const event = await prisma.event.findFirst({
    where: { id: eventId, organizationId },
    include: {
      registrations: true,
      sessions: true,
    },
  });

  if (!event) {
    throw new AppError(404, 'EVENT_NOT_FOUND', `Event with id "${eventId}" was not found.`);
  }

  let confirmed = 0;
  let paymentPending = 0;
  let cancelled = 0;
  const dailyMap = new Map<string, number>();

  for (const reg of event.registrations) {
    if (reg.status === RegistrationStatus.CONFIRMED) confirmed += 1;
    else if (reg.status === RegistrationStatus.PAYMENT_PENDING) paymentPending += 1;
    else if (reg.status === RegistrationStatus.CANCELLED) cancelled += 1;

    if (reg.status !== RegistrationStatus.CANCELLED) {
      const day = reg.registeredAt.toISOString().slice(0, 10);
      dailyMap.set(day, (dailyMap.get(day) ?? 0) + 1);
    }
  }

  const activeRegistrations = confirmed + paymentPending;
  const remainingSeats = Math.max(0, event.capacity - activeRegistrations);
  const utilizationPercent =
    event.capacity > 0 ? Math.round((activeRegistrations / event.capacity) * 1000) / 10 : 0;

  return {
    eventId: event.id,
    title: event.title,
    status: event.status,
    capacity: event.capacity,
    activeRegistrations,
    confirmedRegistrations: confirmed,
    paymentPendingRegistrations: paymentPending,
    cancelledRegistrations: cancelled,
    remainingSeats,
    utilizationPercent,
    sessionsCount: event.sessions.length,
    registrationFeeInr: event.registrationFeeInr,
    expectedOfflineCollectionInr: activeRegistrations * event.registrationFeeInr,
    verifiedCollectionInr: confirmed * event.registrationFeeInr,
    pendingCollectionInr: paymentPending * event.registrationFeeInr,
    dailyRegistrations: Array.from(dailyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count })),
  };
}
