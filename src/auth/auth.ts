import { Router } from 'express';
import { z } from 'zod';
import * as authService from './auth-service.js';
import { authenticate } from './authenticate.js';

const router = Router();

// Схемы валидации
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Пароль должен содержать минимум 8 символов'),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

// POST /auth/register
router.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const result = await authService.register(data.email, data.password);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

// POST /auth/login
router.post('/login', async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const result = await authService.login(data.email, data.password);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /auth/refresh
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    const result = await authService.refresh(refreshToken);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /auth/logout
router.post('/logout', async (req, res, next) => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    await authService.logout(refreshToken);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// GET /auth/me — защищённый маршрут
router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

export { router as authRouter };