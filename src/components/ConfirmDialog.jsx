import React, { useEffect, useRef } from 'react';

/**
 * Accessible native <dialog> confirmation modal
 */
export const ConfirmDialog = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="m-auto rounded-2xl bg-slate-900 border border-slate-700/80 ring-1 ring-white/5 text-slate-100 p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85)] w-[calc(100%-2rem)] max-w-sm"
    >
      <h1 id="confirm-dialog-title" className="text-base sm:text-lg font-semibold text-slate-100 mb-2">
        {title}
      </h1>
      <p className="text-xs sm:text-sm text-slate-400 mb-6 leading-relaxed">{message}</p>
      <div className="flex gap-2.5 justify-end">
        <button
          type="button"
          autoFocus
          onClick={onCancel}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="px-4 py-2 rounded-xl bg-red-500/90 hover:bg-red-500 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
};
