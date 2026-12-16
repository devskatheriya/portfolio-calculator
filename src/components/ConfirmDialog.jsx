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
      className="m-auto rounded-2xl bg-slate-800 border border-slate-700/70 text-white p-5 sm:p-6 shadow-2xl w-[calc(100%-2rem)] max-w-sm"
    >
      <h1 id="confirm-dialog-title" className="text-lg font-semibold text-slate-100 mb-2">
        {title}
      </h1>
      <p className="text-sm text-slate-300 mb-6">{message}</p>
      <div className="flex gap-3 justify-end">
        <button
          type="button"
          autoFocus
          onClick={onCancel}
          className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-medium transition-colors"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors"
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
};
