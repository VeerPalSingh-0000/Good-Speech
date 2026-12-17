import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const Modal = ({
  open,
  onClose,
  title,
  ariaLabel,
  children,
  footer = null,
  className = '',
  maxWidthClass = 'max-w-lg',
}) => {
  const dialogRef = useRef(null);
  const titleId = React.useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e) => {
      e.preventDefault();
      onClose?.();
    };

    // Light dismiss fallback when closedby="any" is unsupported
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const handlePointerDown = (e) => {
      pressedOutside = isOutside(e);
    };

    const handlePointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        onClose?.();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [onClose]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? ariaLabel : undefined}
      className={`m-0 mt-auto sm:m-auto w-full ${maxWidthClass} max-h-[90dvh] bg-surface text-text border border-border rounded-t-[28px] sm:rounded-[28px] shadow-floating p-0 open:flex flex-col overflow-hidden ${className}`}
    >
      {/* Mobile drag handle */}
      <div className="sm:hidden flex justify-center pt-3 pb-1 shrink-0" aria-hidden="true">
        <div className="w-10 h-1 rounded-full bg-border" />
      </div>

      {title && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <h2 id={titleId} className="text-[20px] font-semibold font-display text-text">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 rounded-control flex items-center justify-center text-muted hover:text-text hover:bg-surface-soft transition cursor-pointer"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

      {footer && (
        <div className="px-5 py-4 border-t border-border bg-surface shrink-0">
          {footer}
        </div>
      )}
    </dialog>
  );
};

export default Modal;

