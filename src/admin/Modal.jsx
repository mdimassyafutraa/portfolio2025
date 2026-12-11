'use client';

import { useEffect, useRef } from 'react';
import Icon from '@/components/Icon';
import { btnDanger, btnGhost } from './ui';

/** Native <dialog> modal. Escape and the backdrop call onClose. */
export function Modal({ open, title, onClose, children, footer, size = 'max-w-3xl' }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className={`m-auto max-h-[92svh] w-[calc(100vw-1.5rem)] ${size} overflow-hidden rounded-2xl border border-line bg-bg p-0 text-ink shadow-2xl`}
    >
      {open && (
        <div className="flex max-h-[92svh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-surface px-5 py-4 sm:px-6">
            <h2 className="text-base font-extrabold tracking-tight">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Tutup" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-soft hover:text-ink">
              <Icon name="close" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-surface px-5 py-3.5 sm:px-6">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Hapus', busy, onConfirm, onClose }) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={busy ? () => {} : onClose}
      size="max-w-md"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={busy} className={btnGhost}>Batal</button>
          <button type="button" onClick={onConfirm} disabled={busy} className={`${btnDanger} border-red-600 bg-red-600 text-white hover:bg-red-700 dark:text-white`}>
            <Icon name="trash" /> {busy ? 'Menghapus…' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-red-500/10 text-red-600 dark:text-red-400">
          <Icon name="trash" className="h-5 w-5" />
        </span>
        <p className="text-sm leading-relaxed text-muted">{message}</p>
      </div>
    </Modal>
  );
}
