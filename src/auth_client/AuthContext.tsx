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
  setTokens,
  getRefreshToken,
  clearTokens,
  AuthUser,
} from './auth_request';

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined); //объект контекста

export function AuthProvider({ children }: { children: ReactNode }) { // Компонент который передаёт значение контекста своим потомкам
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Восстановление сессии при старте
  useEffect(() => {
    const bootstrap = async () => {
      if (!getRefreshToken()) {
        setIsLoading(false);
        return;
      }
      try {
        const { user } = await apiMe();
        setUser(user);
      } catch {
        clearTokens();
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
    setTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    const data = await apiRegister(email, password);
    setTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        await apiLogout(refreshToken);
      } catch {
        // даже если сервер недоступен — чистим локально
      }
    }
    clearTokens();
    setUser(null);
  }, []);
//провайдер передает значения
  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}> 
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { //Максим это тоже мэджик
  const ctx = useContext(AuthContext); // контекст позволяет читать данные напрямую, минуя протаскиваение пропсов через компоненты
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}