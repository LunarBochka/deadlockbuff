import { useEffect, useRef, ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const pointerStartedOnBackdrop = useRef(false); // Максим вот это реально мэджик
  const pointerEndedOnBackdrop = useRef(false); // принеси подай иди нахуй не мешай

  // ESC для закрытия + блокировка скролла body
  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Фокус на диалог — для доступности
    dialogRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const portalRoot = document.getElementById('auth-modal-root');
  if (!portalRoot) {
    throw new Error('Auth modal portal root was not found');
  }

  return createPortal(
    <div
      role="presentation"
      onPointerDownCapture={(event) => { //обработчик для просмотра случайных нажатий
        pointerStartedOnBackdrop.current =
          event.isPrimary !== false &&
          event.button === 0 &&
          event.target === event.currentTarget;
        pointerEndedOnBackdrop.current = false;
      }}
      onPointerUpCapture={(event) => {
        if (pointerStartedOnBackdrop.current && event.isPrimary !== false) {
          pointerEndedOnBackdrop.current = event.target === event.currentTarget;
        }
      }}
      onPointerCancelCapture={() => {
        pointerStartedOnBackdrop.current = false;
        pointerEndedOnBackdrop.current = false;
      }}
      onClick={(event) => {
        const isBackdropClick =
          event.target === event.currentTarget &&
          pointerStartedOnBackdrop.current &&
          pointerEndedOnBackdrop.current;
        pointerStartedOnBackdrop.current = false;
        pointerEndedOnBackdrop.current = false;
        if (isBackdropClick) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: 16,
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        tabIndex={-1}
        style={{
          background: 'var(--panel)',
          color: 'var(--text)',
          border: '1px solid var(--line)',
          borderRadius: 12,
          padding: 24,
          width: '100%',
          maxWidth: 400,
          boxShadow: '0 20px 60px var(--shadow)',
          position: 'relative',
          outline: 'none',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            background: 'none',
            border: 'none',
            fontSize: 20,
            cursor: 'pointer',
            color: 'var(--muted)',
            lineHeight: 1,
          }}
        >
          ×
        </button>

        {title && (
          <h2 id="modal-title" style={{ marginTop: 0, marginBottom: 16 }}>
            {title}
          </h2>
        )}

        {children}
      </div>
    </div>,
    portalRoot
  );
}