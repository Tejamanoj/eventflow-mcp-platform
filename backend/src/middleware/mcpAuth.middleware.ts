import crypto from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AuthContext } from './auth.middleware.js';

export function hashMcpToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export async function authenticateMcpBearer(token: string): Promise<AuthContext | null> {
  if (token.startsWith('ef_live_')) {
    const tokenHash = hashMcpToken(token);
    const record = await prisma.mcpToken.findFirst({
      where: {
        tokenHash,
        revokedAt: null,
      },
      include: {
        user: {
          select: { id: true, organizationId: true, role: true, email: true },
        },
      },
    });

    if (!record) {
      return null;
    }

    await prisma.mcpToken.update({
      where: { id: record.id },
      data: { lastUsedAt: new Date() },
    });

    return {
      userId: record.user.id,
      organizationId: record.user.organizationId,
      role: record.user.role,
      email: record.user.email,
    };
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { userId: string };
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, organizationId: true, role: true, email: true },
    });

    if (!user) {
      return null;
    }

    return {
      userId: user.id,
      organizationId: user.organizationId,
      role: user.role,
      email: user.email,
    };
  } catch {
    return null;
  }
}

export async function requireMcpAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  const apiKeyHeader = req.headers['x-api-key'];
  const queryToken = typeof req.query.token === 'string' ? req.query.token : undefined;

  let rawToken = '';
  if (authHeader && authHeader.startsWith('Bearer ')) {
    rawToken = authHeader.slice('Bearer '.length).trim();
  } else if (typeof apiKeyHeader === 'string' && apiKeyHeader.trim()) {
    rawToken = apiKeyHeader.trim();
  } else if (queryToken) {
    rawToken = queryToken.trim();
  }

  if (!rawToken) {
    res.status(401).json({
      jsonrpc: '2.0',
      error: {
        code: -32001,
        message: 'Unauthorized: Provide an EventFlow MCP token via Authorization: Bearer <token>.',
      },
      id: null,
    });
    return;
  }

  const context = await authenticateMcpBearer(rawToken);
  if (!context) {
    res.status(401).json({
      jsonrpc: '2.0',
      error: {
        code: -32001,
        message: 'Unauthorized: Invalid or revoked EventFlow MCP token.',
      },
      id: null,
    });
    return;
  }

  req.authContext = context;
  next();
}
