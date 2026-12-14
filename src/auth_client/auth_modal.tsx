import { useState, useEffect } from 'react';
import { Modal } from './Modal'
import { LoginForm } from './Loginform';
import { RegisterForm } from './Registerform';

type AuthMode = 'login' | 'register';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
}

export function AuthModal({ isOpen, onClose, initialMode = 'login' }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);

  useEffect(() => {
    if (isOpen) setMode(initialMode); // сброс на «вход» при открытии
  }, [isOpen, initialMode]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={mode === 'login' ? 'Вход' : 'Регистрация'}>
            {mode === 'login' ? (
        <LoginForm
          onSuccess={onClose}
          onSwitchToRegister={() => setMode('register')}
        />
      ) : (
        <RegisterForm
          onSuccess={onClose}
          onSwitchToLogin={() => setMode('login')}
        />
      )}
    </Modal>
  );
}