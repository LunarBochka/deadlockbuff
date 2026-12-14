import { Router } from 'express';
import { z } from 'zod';
import * as authService from './auth-service.js';
import { authenticate } from './authenticate.js';
import {
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
  requireTrustedOrigin,
  setAuthCookies,
} from './auth-config.js';

const router = Router();

// Схемы валидации
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Пароль должен содержать минимум 8 символов'),
  steamId: z.string().regex(/^\d{4,20}$/, 'Steam ID должен содержать только цифры'),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const steamIdSchema = z.object({
  steamId: z.string().regex(/^\d{4,20}$/, 'Steam ID должен содержать только цифры'),
});

// POST /auth/register
router.post('/register', requireTrustedOrigin, async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const result = await authService.register(data.email, data.password, data.steamId);
    // Токены уходят в HttpOnly-cookie, а не в JSON, доступный JavaScript.
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.status(201).json({ user: result.user });
  } catch (err) {
    next(err);
  }
});

// POST /auth/login
router.post('/login', requireTrustedOrigin, async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const result = await authService.login(data.email, data.password);
    // Браузер сохранит HttpOnly-cookie; клиенту возвращаем только профиль.
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.json({ user: result.user });
  } catch (err) {
    next(err);
  }
});

// POST /auth/refresh
router.post('/refresh', requireTrustedOrigin, async (req, res, next) => {
  try {
    // Refresh-токен доступен серверу из HttpOnly-cookie, не из тела запроса.
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!refreshToken) {
      throw new authService.AuthError(401, 'Отсутствует refresh-токен');
    }

    const result = await authService.refresh(refreshToken);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.status(204).send();
  } catch (err) {
    if (err instanceof authService.AuthError && err.status === 401) {
      clearAuthCookies(res);
    }
    next(err);
  }
});

// POST /auth/logout
router.post('/logout', requireTrustedOrigin, async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    // Удаляем cookie в браузере и отзываем refresh-сессию на сервере.
    clearAuthCookies(res);
    if (refreshToken) {
      await authService.logout(refreshToken);
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// GET /auth/me — защищённый маршрут
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new authService.AuthError(401, 'Требуется авторизация');
    res.json({ user: await authService.getUserById(userId) });
  } catch (err) {
    next(err);
  }
});

// PUT /auth/steam-id — сохраняет Steam ID пользователя
router.put('/steam-id', authenticate, requireTrustedOrigin, async (req, res, next) => {
  try {
    const { steamId } = steamIdSchema.parse(req.body);
    const userId = req.user?.userId;
    if (!userId) {
      throw new authService.AuthError(401, 'Требуется авторизация');
    }
    const user = await authService.updateSteamId(userId, steamId);
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

export { router as authRouter };