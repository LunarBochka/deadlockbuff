import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from './auth-utils';
import { ACCESS_COOKIE_NAME } from './auth-config.js';

// Расширяем тип Request, чтобы добавить пользователя
declare global {
  namespace Express {
    interface Request {
      user?: { userId: string; email: string; steamId?: string | null };
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  // Access-токен читается только сервером из HttpOnly-cookie.
  const token = req.cookies?.[ACCESS_COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { userId: payload.sub, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ error: 'Недействительный или истёкший access-токен' });
  }
}