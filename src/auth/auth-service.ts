import 'dotenv/config';
import { PrismaClient } from './src/generated/prisma/client.js';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import {
  hashPassword,
  verifyPassword,
  generateRefreshToken,
  hashRefreshToken,
  generateAccessToken,
} from './auth-utils.js';
import crypto from 'crypto';

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({adapter});
const REFRESH_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS) || 14;

export class AuthError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// ---------- РЕГИСТРАЦИЯ ----------
export async function register(email: string, password: string, steamId: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AuthError(409, 'Пользователь с таким email уже существует');
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({ data: { email, passwordHash, steamId } });

  const { accessToken, refreshToken } = await createSession(user.id, user.email);
  return { accessToken, refreshToken, user: { id: user.id, email: user.email, steamId: user.steamId } };
}

// ---------- ВХОД ----------
export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  // Одинаковое сообщение об ошибке, чтобы не раскрывать существование email
  if (!user || !(await verifyPassword(user.passwordHash, password))) {
    throw new AuthError(401, 'Неверный email или пароль');
  }

  const { accessToken, refreshToken } = await createSession(user.id, user.email);
  return { accessToken, refreshToken, user: { id: user.id, email: user.email, steamId: user.steamId } };
}

// Обновляет привязанный Steam ID авторизованного пользователя
export async function updateSteamId(userId: string, steamId: string) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { steamId },
  });
  return { id: user.id, email: user.email, steamId: user.steamId };
}

export async function getUserById(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AuthError(404, 'Пользователь не найден');
  return { id: user.id, email: user.email, steamId: user.steamId };
}

// ---------- ОБНОВЛЕНИЕ ТОКЕНОВ (ротация) ----------
export async function refresh(oldRefreshToken: string) {
  const tokenHash = hashRefreshToken(oldRefreshToken);
  const session = await prisma.session.findFirst({
    where: { refreshTokenHash: tokenHash, revokedAt: null },
    include: { user: true },
  });

  // Если токен не найден или отозван — это сигнал компрометации
  if (!session) {
    // Пытаемся найти сессию по хешу (даже отозванную), чтобы отозвать всю цепочку
    const compromised = await prisma.session.findFirst({
      where: { refreshTokenHash: tokenHash },
    });
    if (compromised) {
      await prisma.session.updateMany({
        where: { familyId: compromised.familyId },
        data: { revokedAt: new Date() },
      });
    }
    throw new AuthError(401, 'Недействительный refresh-токен');
  }

  // Проверка срока действия
  if (session.expiresAt < new Date()) {
    await prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });
    throw new AuthError(401, 'Refresh-токен истёк');
  }

  // Отзываем старую сессию и создаём новую в той же "семье"
  const newRefreshToken = generateRefreshToken();
  const newTokenHash = hashRefreshToken(newRefreshToken);
  const newExpiresAt = new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000);

  await prisma.$transaction([
    prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    }),
    prisma.session.create({
      data: {
        userId: session.userId,
        refreshTokenHash: newTokenHash,
        familyId: session.familyId, // та же семья
        expiresAt: newExpiresAt,
      },
    }),
  ]);

  const accessToken = generateAccessToken(session.userId, session.user.email);
  return { accessToken, refreshToken: newRefreshToken };
}

// ---------- ВЫХОД ----------
export async function logout(refreshToken: string) {
  const tokenHash = hashRefreshToken(refreshToken);
  await prisma.session.updateMany({
    where: { refreshTokenHash: tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

// ---------- ВСПОМОГАТЕЛЬНАЯ: создание сессии ----------
async function createSession(userId: string, email: string) {
  const refreshToken = generateRefreshToken();
  const familyId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      userId,
      refreshTokenHash: hashRefreshToken(refreshToken),
      familyId,
      expiresAt,
    },
  });

  const accessToken = generateAccessToken(userId, email);
  return { accessToken, refreshToken };
}
