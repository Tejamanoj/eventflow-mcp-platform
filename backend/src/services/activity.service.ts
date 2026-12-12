import { ActivitySource, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';

export interface LogActivityInput {
  organizationId: string;
  userId?: string | null;
  eventId?: string | null;
  source: ActivitySource;
  action: string;
  summary: string;
  metadata?: Prisma.InputJsonValue;
}

export async function logActivity(input: LogActivityInput): Promise<void> {
  await prisma.activityLog.create({
    data: {
      organizationId: input.organizationId,
      userId: input.userId ?? null,
      eventId: input.eventId ?? null,
      source: input.source,
      action: input.action,
      summary: input.summary,
      metadata: input.metadata ?? undefined,
    },
  });
}

export async function getRecentActivity(organizationId: string, limit = 15) {
  return prisma.activityLog.findMany({
    where: { organizationId },
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: {
      event: {
        select: { id: true, title: true, slug: true },
      },
      user: {
        select: { id: true, name: true },
      },
    },
  });
}
