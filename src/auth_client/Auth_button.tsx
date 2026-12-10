import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { AuthModal } from './auth_modal';

export function AuthButton() {
  const { user, isLoading, logout } = useAuth(); //вся логика в провайдере; этот хук всего лишь обертка для предсказуемости и выявления ошибок на более ранних стадиях
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  if (isLoading) return <button disabled>Загрузка...</button>;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (user) { //если юзер залогинен
    return (
      <details style={{ position: 'relative' }}>
        <summary style={{ cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>{user.email}</span>
        </summary>
        <div style={{ position: 'absolute', right: 0, marginTop: 8, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 6, padding: 8, minWidth: 160 }}>
          <button
            onClick={() => { navigate('/profile'); }}
            style={menuItemStyle}
          >
            Мой профиль
          </button>
          <button onClick={handleLogout} disabled={isLoggingOut} style={{ ...menuItemStyle, color: '#dc2626' }}>
            {isLoggingOut ? 'Выход...' : 'Выйти'}
          </button>
        </div>
      </details>
    );
  }

  return (
    <>
      <button
        className="topbar-link-placeholder topbar-player-link"
        type="button"
        title="Авторизация"
        onClick={() => setIsAuthOpen(true)}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
      >
        <svg
          width="52" height="52" viewBox="0 0 24 24"
          fill="none" stroke="currentColor"
          strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          style={{ borderRadius: '50%', flexShrink: 0 }}
          aria-hidden="true"
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
        <span style={{ fontWeight: 600 }}>Логин</span>
      </button>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
}

const menuItemStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  padding: '8px 12px',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  fontSize: 14,
  textAlign: 'left',
  borderRadius: 4,
};