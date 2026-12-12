import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { authRouter } from './auth.js';
import { AuthError } from './auth-service.js';
import { FRONTEND_ORIGIN } from './auth-config.js';
import { ZodError } from 'zod';

const app = express();

// Безопасность и парсинг
app.use(helmet());
// Разрешает frontend отправлять cookie; Origin ограничен адресом приложения.
app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
app.use(express.json({ limit: '1mb' }));
// Разбирает cookie до обработки auth-маршрутов.
app.use(cookieParser());

// Маршруты
app.use('/auth', authRouter);

// Централизованный обработчик ошибок
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof AuthError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({ error: 'Ошибка валидации', details: err.flatten() });
  }
  console.error(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

export { app };