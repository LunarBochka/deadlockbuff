import 'dotenv/config';
import type { RequestHandler, Response } from 'express';

export const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000';
export const ACCESS_COOKIE_NAME = 'deadlockbuff_access';
export const REFRESH_COOKIE_NAME = 'deadlockbuff_refresh';

// HttpOnly скрывает токены от JavaScript; Secure включается для HTTPS в production.
const cookieDefaults = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
};

const refreshTtlDays = Number(process.env.REFRESH_TOKEN_TTL_DAYS) || 14;

// Access-cookie нужна API, а refresh-cookie ограничена auth-маршрутами и сроком сессии.
export function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...cookieDefaults,
    path: '/',
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...cookieDefaults,
    path: '/auth',
    maxAge: refreshTtlDays * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookies(res: Response) {
  res.clearCookie(ACCESS_COOKIE_NAME, { ...cookieDefaults, path: '/' });
  res.clearCookie(REFRESH_COOKIE_NAME, { ...cookieDefaults, path: '/auth' });
}

// Проверка Origin защищает cookie-маршруты от межсайтовых запросов.
export const requireTrustedOrigin: RequestHandler = (req, res, next) => {
  const origin = req.get('origin');
  if (origin && origin !== FRONTEND_ORIGIN) {
    res.status(403).json({ error: 'Недоверенный источник запроса' });
    return;
  }
  next();
};
