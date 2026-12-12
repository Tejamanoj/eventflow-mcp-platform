import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/error.middleware.js';
import { healthRouter } from './routes/health.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { eventsRouter } from './routes/events.routes.js';
import { sessionsRouter } from './routes/sessions.routes.js';
import { registrationsRouter } from './routes/registrations.routes.js';
import { analyticsRouter } from './routes/analytics.routes.js';
import { settingsRouter } from './routes/settings.routes.js';
import { publicRouter } from './routes/public.routes.js';
import { mcpRouter } from './mcp/mcpRouter.js';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        const allowed =
          env.corsOrigins.includes(origin) ||
          origin === 'https://claude.ai' ||
          origin.endsWith('.vercel.app');
        if (allowed) {
          callback(null, true);
        } else {
          callback(new Error(`CORS origin not allowed: ${origin}`));
        }
      },
      credentials: true,
      exposedHeaders: ['Mcp-Session-Id'],
    }),
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/', (_req, res) => {
    res.json({
      name: 'EventFlow API & Remote MCP Server',
      status: 'running',
      endpoints: {
        health: '/health',
        api: '/api',
        mcp: '/mcp',
      },
    });
  });

  app.use('/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/events', eventsRouter);
  app.use('/api/events/:eventId/sessions', sessionsRouter);
  app.use('/api/registrations', registrationsRouter);
  app.use('/api/analytics', analyticsRouter);
  app.use('/api/settings', settingsRouter);
  app.use('/api/public', publicRouter);
  app.use('/mcp', mcpRouter);

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'Requested endpoint does not exist.',
      },
    });
  });

  app.use(errorHandler);

  return app;
}
