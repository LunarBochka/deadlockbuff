import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

export const API_URL = 'http://localhost:3001';

// Удаляет refresh-токен, сохранённый прежней версией приложения в localStorage.
export function clearLegacyRefreshToken() {
  try {
    localStorage.removeItem('refresh_token');
  } catch (error) {
    console.error('Не удалось удалить старый refresh-токен из localStorage:', error);
  }
}

// Cookie отправляются браузером автоматически; HttpOnly-токены клиент не читает.
const rawApi = axios.create({ baseURL: API_URL, withCredentials: true });

// Основной экземпляр с интерсепторами
export const api = axios.create({ baseURL: API_URL, withCredentials: true });

// Очередь запросов, ожидающих обновления токена
let isRefreshing = false;
let pendingQueue: Array<(refreshed: boolean) => void> = [];

// Автоматический refresh при 401
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Не запускаем обновление для входа, регистрации, refresh и выхода
    const isAuthEndpoint = /^\/auth\/(login|register|refresh|logout)(?:$|\?)/.test(original.url ?? '');
    if (error.response?.status !== 401 || original._retry || isAuthEndpoint) {
      return Promise.reject(error);
    }

    original._retry = true;

    // Если refresh уже идёт — ждём его результата
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push((refreshed) => {
          if (!refreshed) return reject(error);
          resolve(api(original));
        });
      });
    }

    isRefreshing = true;
    try {
      // Сервер обновляет HttpOnly-cookie, после чего исходный запрос повторяется.
      await rawApi.post('/auth/refresh');

      // Cookie обновлены сервером; повторяем ожидающие запросы
      pendingQueue.forEach((cb) => cb(true));
      pendingQueue = [];

      return api(original);
    } catch (refreshError) {
      // Refresh не удался — сессия мертва
      pendingQueue.forEach((cb) => cb(false));
      pendingQueue = [];
      window.dispatchEvent(new CustomEvent('auth:logout'));
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

// --- Типизированные вызовы эндпоинтов ---

export interface AuthUser {
  id?: string;
  userId?: string;
  email: string;
  steamId?: string | null;
}

export interface AuthResponse {
  user: AuthUser;
}

export async function apiRegister(email: string, password: string, steamId: string): Promise<AuthResponse> {
  const { data } = await rawApi.post<AuthResponse>('/auth/register', { email, password, steamId });
  return data;
}

export async function apiLogin(email: string, password: string): Promise<AuthResponse> {
  const { data } = await rawApi.post<AuthResponse>('/auth/login', { email, password });
  return data;
}

export async function apiLogout(): Promise<void> {
  await rawApi.post('/auth/logout');
}

export async function apiMe(): Promise<{ user: AuthUser }> {
  const { data } = await api.get<{ user: AuthUser }>('/auth/me');
  return data;
}

export async function apiUpdateSteamId(steamId: string): Promise<{ user: AuthUser }> {
  const { data } = await api.put<{ user: AuthUser }>('/auth/steam-id', { steamId });
  return data;
}