import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middleware/validate.middleware.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import * as authService from '../services/auth.service.js';

export const authRouter = Router();

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  organizationName: z.string().min(2, 'Organization name is required').max(120),
});

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

authRouter.post('/register', validateBody(registerSchema), async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', (_req, res) => {
  res.json({ success: true, message: 'Logged out successfully.' });
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const profile = await authService.getCurrentProfile(req.authContext!.userId);
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
});
