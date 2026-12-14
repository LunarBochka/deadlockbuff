import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { AuthModal } from './auth_modal';
import './auth.css';

export function AuthButton() {
  const { user, isLoading, logout, updateSteamId } = useAuth(); //вся логика в провайдере; этот хук всего лишь обертка для предсказуемости и выявления ошибок на более ранних стадиях
  const userMenuRef = useRef<HTMLDetailsElement>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [steamId, setSteamId] = useState(user?.steamId ?? '');
  const [steamIdError, setSteamIdError] = useState<string | null>(null);
  const [isSavingSteamId, setIsSavingSteamId] = useState(false);

  useEffect(() => {
    setSteamId(user?.steamId ?? '');
  }, [user?.steamId]);

  useEffect(() => {   //Проверка на нажатия мыши в выпадающем списке логина
    if (!user) return;

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const menu = userMenuRef.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
        menu.open = false;
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, [user]);

  if (isLoading) return <button disabled>Загрузка...</button>;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleSteamIdSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\d{4,20}$/.test(steamId)) {
      setSteamIdError('Steam ID должен содержать только цифры');
      return;
    }

    setSteamIdError(null);
    setIsSavingSteamId(true);
    try {
      await updateSteamId(steamId);
    } catch {
      setSteamIdError('Не удалось сохранить Steam ID');
    } finally {
      setIsSavingSteamId(false);
    }
  };

  if (user) { //если юзер залогинен
    return (
      <details ref={userMenuRef} className="auth-user-menu">
        <summary className="auth-user-menu__summary">
          <span>{user.email}</span>
        </summary>
        <div className="auth-user-menu__dropdown">
          <form className="auth-steam-id-form" onSubmit={handleSteamIdSave}>
            <label className="auth-steam-id-form__label" htmlFor="auth-steam-id">
              Steam ID
            </label>
            <input
              id="auth-steam-id"
              className="auth-steam-id-form__input"
              type="text"
              inputMode="numeric"
              value={steamId}
              onChange={(event) => setSteamId(event.target.value)}
              placeholder="1170349783"
            />
            {steamIdError && <span className="auth-steam-id-form__error">{steamIdError}</span>}
            <button
              className="auth-steam-id-form__save"
              type="submit"
              disabled={isSavingSteamId}
            >
              {isSavingSteamId ? 'Сохранение...' : 'Сохранить'}
            </button>
          </form>
          {/* Открывает внутреннюю страницу статистики по Steam ID из аккаунта. */}
          {user.steamId ? (
            <Link
              className="auth-user-menu__item"
              to={`/player/${encodeURIComponent(user.steamId)}`}
              onClick={() => {
                if (userMenuRef.current) userMenuRef.current.open = false;
              }}
            >
              Мой профиль
            </Link>
          ) : (
            // Если Steam ID ещё не привязан, страницу статистики открыть не из чего.
            <span className="auth-user-menu__item auth-user-menu__item--disabled">
              Мой профиль — сохраните Steam ID
            </span>
          )}
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="auth-user-menu__item auth-user-menu__item--logout"
          >
            {isLoggingOut ? 'Выход...' : 'Выйти'}
          </button>
        </div>
      </details>
    );
  }

  return (
    <>
      <button
        className="topbar-link-placeholder topbar-player-link auth-login-button"
        type="button"
        title="Авторизация"
        onClick={() => setIsAuthOpen(true)}
      >
        <svg
          width="52" height="52" viewBox="0 0 24 24"
          fill="none" stroke="currentColor"
          strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          className="auth-login-button__icon"
          aria-hidden="true"
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
        <span className="auth-login-button__label">Логин</span>
      </button>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
}