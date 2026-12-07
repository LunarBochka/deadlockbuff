import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from './auth-utils';

// Расширяем тип Request, чтобы добавить пользователя
declare global {
  namespace Express {
    interface Request {
      user?: { userId: string; email: string };
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Требуется Bearer-токен' });
  }

  const token = authHeader.slice(7);
  try {
    const payload = verifyAccessToken(token);
    req.user = { userId: payload.sub, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ error: 'Недействительный или истёкший access-токен' });
  }
}