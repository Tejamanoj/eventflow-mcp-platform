import crypto from 'node:crypto';
import { prisma } from '../config/prisma.js';
import { hashMcpToken } from '../middleware/mcpAuth.middleware.js';
import { AppError } from '../middleware/error.middleware.js';

export async function listMcpTokens(organizationId: string) {
  return prisma.mcpToken.findMany({
    where: { organizationId, revokedAt: null },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      tokenPrefix: true,
      lastUsedAt: true,
      createdAt: true,
      user: {
        select: { id: true, name: true, email: true },
      },
    },
  });
}

export async function createMcpToken(params: {
  userId: string;
  organizationId: string;
  name: string;
}) {
  const randomSecret = crypto.randomBytes(24).toString('hex');
  const rawToken = `ef_live_${randomSecret}`;
  const tokenPrefix = rawToken.slice(0, 14);
  const tokenHash = hashMcpToken(rawToken);

  const created = await prisma.mcpToken.create({
    data: {
      userId: params.userId,
      organizationId: params.organizationId,
      name: params.name.trim(),
      tokenPrefix,
      tokenHash,
    },
    select: {
      id: true,
      name: true,
      tokenPrefix: true,
      createdAt: true,
    },
  });

  return {
    tokenRecord: created,
    rawToken,
  };
}

export async function revokeMcpToken(tokenId: string, organizationId: string) {
  const existing = await prisma.mcpToken.findFirst({
    where: { id: tokenId, organizationId, revokedAt: null },
  });

  if (!existing) {
    throw new AppError(404, 'TOKEN_NOT_FOUND', 'MCP token not found or already revoked.');
  }

  return prisma.mcpToken.update({
    where: { id: tokenId },
    data: { revokedAt: new Date() },
    select: { id: true, revokedAt: true },
  });
}
