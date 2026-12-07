import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

export const API_URL = 'http://localhost:3000';

// Access-токен только в памяти
let accessToken: string | null = null;

const REFRESH_KEY = 'refresh_token';

export function getAccessToken() {
  return accessToken;
}

export function setTokens(access: string | null, refresh: string | null) {
  accessToken = access;
  if (refresh) {
    localStorage.setItem(REFRESH_KEY, refresh);
  } else {
    localStorage.removeItem(REFRESH_KEY);
  }
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY);
}

export function clearTokens() {
  accessToken = null;
  localStorage.removeItem(REFRESH_KEY);
}

// Базовый экземпляр без интерсепторов — нужен для вызова /refresh
const rawApi = axios.create({ baseURL: API_URL });

// Основной экземпляр с интерсепторами
export const api = axios.create({ baseURL: API_URL });

// Подставляем access-токен в каждый запрос
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// Очередь запросов, ожидающих обновления токена
let isRefreshing = false;
let pendingQueue: Array<(token: string | null) => void> = [];

// Автоматический refresh при 401
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Не пытаемся обновлять токен для самих эндпоинтов auth
    const isAuthEndpoint = original.url?.startsWith('/auth/');
    if (error.response?.status !== 401 || original._retry || isAuthEndpoint) {
      return Promise.reject(error);
    }

    original._retry = true;

    // Если refresh уже идёт — ждём его результата
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push((token) => {
          if (!token) return reject(error);
          original.headers.Authorization = `Bearer ${token}`;
          resolve(api(original));
        });
      });
    }

    isRefreshing = true;
    try {
      const refreshToken = getRefreshToken();
      if (!refreshToken) throw new Error('Нет refresh-токена');

      const { data } = await rawApi.post('/auth/refresh', { refreshToken });
      setTokens(data.accessToken, data.refreshToken);

      // Разбуживаем очередь с новым токеном
      pendingQueue.forEach((cb) => cb(data.accessToken));
      pendingQueue = [];

      original.headers.Authorization = `Bearer ${data.accessToken}`;
      return api(original);
    } catch (refreshError) {
      // Refresh не удался — сессия мертва
      pendingQueue.forEach((cb) => cb(null));
      pendingQueue = [];
      clearTokens();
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
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export async function apiRegister(email: string, password: string): Promise<AuthResponse> {
  const { data } = await rawApi.post<AuthResponse>('/auth/register', { email, password });
  return data;
}

export async function apiLogin(email: string, password: string): Promise<AuthResponse> {
  const { data } = await rawApi.post<AuthResponse>('/auth/login', { email, password });
  return data;
}

export async function apiLogout(refreshToken: string): Promise<void> {
  await rawApi.post('/auth/logout', { refreshToken });
}

export async function apiMe(): Promise<{ user: AuthUser }> {
  const { data } = await api.get<{ user: AuthUser }>('/auth/me');
  return data;
}