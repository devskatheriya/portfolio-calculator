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
      className="m-auto rounded-2xl bg-field border border-line ring-1 ring-line text-fg p-5 sm:p-6 shadow-lg w-[calc(100%-2rem)] max-w-sm"
    >
      <h1 id="confirm-dialog-title" className="text-base sm:text-lg font-medium text-fg mb-2">
        {title}
      </h1>
      <p className="text-xs sm:text-sm text-muted mb-6 leading-relaxed">{message}</p>
      <div className="flex gap-2.5 justify-end">
        <button
          type="button"
          autoFocus
          onClick={onCancel}
          className="px-4 py-2 rounded-xl bg-field hover:opacity-80 text-fg border border-line text-xs sm:text-sm font-medium transition-colors cursor-pointer"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="px-4 py-2 rounded-xl bg-red-600 hover:opacity-90 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
};
