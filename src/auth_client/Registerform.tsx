import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { AxiosError } from 'axios';
import { registerSchema, RegisterFormData } from './schema';
import { useAuth } from './AuthContext';

// 👇 Именно этого интерфейса не хватало — из-за него TS2322
interface RegisterFormProps {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
}

export function RegisterForm({ onSuccess, onSwitchToLogin }: RegisterFormProps) {
  const { register: authRegister } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    try {
      await authRegister(data.email, data.password);
      onSuccess?.();
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? err.response?.data?.error ?? 'Ошибка регистрации'
          : 'Ошибка регистрации';
      setServerError(message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Ваш SteamID</label>
        <input
          type="email"
          autoComplete="email"
          autoFocus
          style={inputStyle}
          {...register('email')}
        />
        {errors.email && <span style={errStyle}>{errors.email.message}</span>}
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Пароль</label>
        <input
          type="password"
          autoComplete="new-password"
          style={inputStyle}
          {...register('password')}
        />
        {errors.password && <span style={errStyle}>{errors.password.message}</span>}
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>Повторите пароль</label>
        <input
          type="password"
          autoComplete="new-password"
          style={inputStyle}
          {...register('confirmPassword')}
        />
        {errors.confirmPassword && (
          <span style={errStyle}>{errors.confirmPassword.message}</span>
        )}
      </div>

      {serverError && (
        <p style={{ color: 'var(--danger)', fontSize: 14, marginBottom: 12 }}>
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        style={{
          width: '100%',
          padding: '10px 16px',
          background: 'var(--accent)',
          color: 'var(--button-text)',
          border: 'none',
          borderRadius: 6,
          cursor: isSubmitting ? 'wait' : 'pointer',
          fontSize: 15,
          fontWeight: 600,
        }}
      >
        {isSubmitting ? 'Регистрация...' : 'Зарегистрироваться'}
      </button>

      {onSwitchToLogin && (
        <p style={{ marginTop: 16, fontSize: 14, textAlign: 'center' }}>
          Уже есть аккаунт?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--accent-strong)',
              cursor: 'pointer',
              padding: 0,
              fontSize: 'inherit',
              textDecoration: 'underline',
            }}
          >
            Войти
          </button>
        </p>
      )}
    </form>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 13,
  marginBottom: 4,
  color: 'var(--muted)',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  border: '1px solid var(--line)',
  borderRadius: 6,
  fontSize: 14,
  boxSizing: 'border-box',
  background: 'var(--surface-input)',
  color: 'var(--text)',
};

const errStyle: React.CSSProperties = {
  color: 'var(--danger)',
  fontSize: 12,
  marginTop: 4,
  display: 'block',
};