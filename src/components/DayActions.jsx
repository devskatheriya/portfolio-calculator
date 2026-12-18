import React, { useEffect, useRef } from 'react';
import { formatTradingDate } from '../utils/formatters';
import { Row } from './ui';

/** Choices for a day that has no result yet */
export const DayActions = ({ date, entry, onClose, onLog, onMark, onClear }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (date && !dialog.open) dialog.showModal();
    else if (!date && dialog.open) dialog.close();
  }, [date]);

  const run = (action) => () => {
    onClose();
    action();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label="Day options"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="sheet mt-auto mb-0 mx-0 w-full max-w-full rounded-t-2xl sm:m-auto sm:max-w-sm sm:rounded-2xl"
    >
      {date && (
        <>
          <h2 className="text-sm font-medium mb-1">{formatTradingDate(date)}</h2>
          <Row label={<span className="text-accent-fg">Log result</span>} onClick={run(() => onLog(date))} />
          {entry?.status !== 'no_trade' && <Row label="No trade" onClick={run(() => onMark(date, 'no_trade'))} />}
          {entry?.status !== 'holiday' && <Row label="Market holiday" onClick={run(() => onMark(date, 'holiday'))} />}
          {entry && <Row label="Remove this mark" onClick={run(() => onClear(date))} />}
          <Row label={<span className="text-muted">Cancel</span>} onClick={onClose} />
        </>
      )}
    </dialog>
  );
};
