import { Router } from 'express';
import { PlanTier } from '@prisma/client';
import { z } from 'zod';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import * as authService from '../services/auth.service.js';
import * as mcpTokenService from '../services/mcpToken.service.js';

export const settingsRouter = Router();

settingsRouter.use(requireAuth);

const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  organizationName: z.string().min(2).max(120).optional(),
  contactEmail: z.string().email().optional().or(z.literal('')),
  contactPhone: z.string().max(30).optional().or(z.literal('')),
  website: z.string().url().optional().or(z.literal('')),
  plan: z.nativeEnum(PlanTier).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

const createTokenSchema = z.object({
  name: z.string().min(2, 'Token label is required').max(80),
});

settingsRouter.patch('/profile', validateBody(updateProfileSchema), async (req, res, next) => {
  try {
    const updated = await authService.updateProfileAndOrg(
      req.authContext!.userId,
      req.authContext!.organizationId,
      req.body,
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

settingsRouter.post('/password', validateBody(changePasswordSchema), async (req, res, next) => {
  try {
    await authService.updatePassword(
      req.authContext!.userId,
      req.body.currentPassword,
      req.body.newPassword,
    );
    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
});

settingsRouter.get('/mcp-tokens', async (req, res, next) => {
  try {
    const tokens = await mcpTokenService.listMcpTokens(req.authContext!.organizationId);
    res.json({
      success: true,
      data: {
        mcpEndpoint: `${env.API_BASE_URL.replace(/\/$/, '')}/mcp`,
        tokens,
      },
    });
  } catch (err) {
    next(err);
  }
});

settingsRouter.post('/mcp-tokens', validateBody(createTokenSchema), async (req, res, next) => {
  try {
    const created = await mcpTokenService.createMcpToken({
      userId: req.authContext!.userId,
      organizationId: req.authContext!.organizationId,
      name: req.body.name,
    });
    res.status(201).json({
      success: true,
      data: {
        ...created.tokenRecord,
        token: created.rawToken,
        mcpEndpoint: `${env.API_BASE_URL.replace(/\/$/, '')}/mcp`,
      },
    });
  } catch (err) {
    next(err);
  }
});

settingsRouter.delete('/mcp-tokens/:tokenId', async (req, res, next) => {
  try {
    const result = await mcpTokenService.revokeMcpToken(
      String(req.params.tokenId),
      req.authContext!.organizationId,
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});
