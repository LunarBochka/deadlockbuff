import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from 'react';
import {
  apiLogin,
  apiRegister,
  apiLogout,
  apiMe,
  apiUpdateSteamId,
  clearLegacyRefreshToken,
  AuthUser,
} from './auth_request';

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, steamId: string) => Promise<void>;
  updateSteamId: (steamId: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined); //объект контекста

export function AuthProvider({ children }: { children: ReactNode }) { // Компонент который передаёт значение контекста своим потомкам
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Восстановление сессии при старте
  useEffect(() => {
    const bootstrap = async () => {
      clearLegacyRefreshToken();
      try {
        // /auth/me запускает refresh через cookie, если access-cookie истекла.
        const { user } = await apiMe();
        setUser(user);
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    void bootstrap();
  }, []);

  // Реакция на принудительный логаут из интерсептора
  useEffect(() => {
    const handler = () => setUser(null);
    window.addEventListener('auth:logout', handler);
    return () => window.removeEventListener('auth:logout', handler);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiLogin(email, password);
    setUser(data.user);
  }, []);

  const register = useCallback(async (email: string, password: string, steamId: string) => {
    const data = await apiRegister(email, password, steamId);
    setUser(data.user);
  }, []);

  const updateSteamId = useCallback(async (steamId: string) => {
    const { user } = await apiUpdateSteamId(steamId);
    setUser(user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      // Даже если сервер недоступен, локально завершаем сессию.
    }
    setUser(null);
  }, []);
//провайдер передает значения
  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, updateSteamId, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { //Максим это тоже мэджик
  const ctx = useContext(AuthContext); // контекст позволяет читать данные напрямую, минуя протаскиваение пропсов через компоненты
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}