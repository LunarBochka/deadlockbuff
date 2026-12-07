import argon2 from '@node-rs/argon2';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

// Хеширование пароля (Argon2id, параметры OWASP)
export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    memoryCost: 19456, // 19 MiB
    timeCost: 2,
    parallelism: 1,
  });
}

// Проверка пароля
export async function verifyPassword(hash: string, plain: string): Promise<boolean> {
  return argon2.verify(hash, plain);
}

// Генерация криптостойкого refresh-токена (opaque, не JWT)
export function generateRefreshToken(): string {
  return crypto.randomBytes(32).toString('hex'); // 256 бит
}

// Хеширование refresh-токена для хранения в БД
export function hashRefreshToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// Генерация access-токена (JWT)
export function generateAccessToken(userId: string, email: string): string {
  return jwt.sign({ sub: userId, email }, process.env.JWT_ACCESS_SECRET!, {
    expiresIn: process.env.ACCESS_TOKEN_TTL || '15m',
  } as jwt.SignOptions);
}

// Верификация access-токена
export function verifyAccessToken(token: string): { sub: string; email: string } {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as { sub: string; email: string };
}