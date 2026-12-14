import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { AxiosError } from 'axios';
import { registerSchema, RegisterFormData } from './schema';
import { useAuth } from './AuthContext';

// Колбэки связывают результат регистрации с родительским окном авторизации.
interface RegisterFormProps {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
}

export function RegisterForm({ onSuccess, onSwitchToLogin }: RegisterFormProps) {
  // Переименовываем метод контекста, чтобы отличать его от register для полей формы.
  const { register: authRegister } = useAuth();
  // Хранит ошибку API, которая отображается отдельно от ошибок проверки полей.
  const [serverError, setServerError] = useState<string | null>(null);

  // Связывает поля с React Hook Form и проверяет их общей схемой Zod.
  const {
    register, // Подключает input-поля к состоянию формы.
    handleSubmit, // Проверяет данные перед вызовом onSubmit.
    formState: { errors, isSubmitting }, // Ошибки полей и состояние отправки.
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  // Получает уже проверенные данные формы и передаёт их в контекст авторизации.
  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    try {
      await authRegister(data.email, data.password, data.steamId);
      // Сообщает родителю об успехе, например, чтобы закрыть окно регистрации.
      onSuccess?.();
    } catch (err) {
      // Показывает текст сервера, если он доступен, иначе использует общий текст ошибки.
      const message =
        err instanceof AxiosError
          ? err.response?.data?.error ?? 'Ошибка регистрации'
          : 'Ошибка регистрации';
      setServerError(message);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="auth-form__field">
        <label className="auth-form__label">Почта</label>
        <input
          type="email"
          autoComplete="email"
          autoFocus
          className="auth-form__input"
          {...register('email')}
        />
        {errors.email && <span className="auth-form__field-error">{errors.email.message}</span>}
      </div>

      <div className="auth-form__field">
        <label className="auth-form__label">Steam ID</label>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Например: 1170349783"
          className="auth-form__input"
          {...register('steamId')}
        />
        {errors.steamId && <span className="auth-form__field-error">{errors.steamId.message}</span>}
      </div>

      <div className="auth-form__field">
        <label className="auth-form__label">Пароль</label>
        <input
          type="password"
          autoComplete="new-password"
          className="auth-form__input"
          {...register('password')}
        />
        {errors.password && <span className="auth-form__field-error">{errors.password.message}</span>}
      </div>

      <div className="auth-form__field">
        <label className="auth-form__label">Повторите пароль</label>
        <input
          type="password"
          autoComplete="new-password"
          className="auth-form__input"
          {...register('confirmPassword')}
        />
        {errors.confirmPassword && (
          <span className="auth-form__field-error">{errors.confirmPassword.message}</span>
        )}
      </div>

      {serverError && (
        <p className="auth-form__server-error">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="auth-form__submit"
      >
        {isSubmitting ? 'Регистрация...' : 'Зарегистрироваться'}
      </button>

      {onSwitchToLogin && (
        <p className="auth-form__switch">
          Уже есть аккаунт?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="auth-form__switch-button"
          >
            Войти
          </button>
        </p>
      )}
    </form>
  );
}