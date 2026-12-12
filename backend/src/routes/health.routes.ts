import { Router } from 'express';
import { prisma } from '../config/prisma.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      success: true,
      service: 'eventflow-backend',
      database: 'connected',
      mcpEndpoint: '/mcp',
      aiDependencies: 'none',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      service: 'eventflow-backend',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});
