import React, { useState, useEffect, useRef } from 'react';
import { formatDateToISO } from '../utils/dateUtils';
import { formatCurrency, formatTradingDate } from '../utils/formatters';
import { isExecutedTrade } from '../utils/portfolioEngine';
import { Icon } from './ui';

const DAY_TYPES = [
  { id: 'regular', label: 'Regular' },
  { id: 'expiry', label: 'Expiry' },
  { id: 'special', label: 'Special' },
];

// Open the extra fields when an entry already uses any of them
const hasExtras = (trade) =>
  Boolean(trade.note) || Number(trade.takeOut) > 0 || (trade.dayType || 'regular') !== 'regular';

const netChange = (trade) =>
  isExecutedTrade(trade) ? (Number(trade.profit) || 0) - (Number(trade.takeOut) || 0) : 0;

export const LogTradeModal = ({
  isOpen,
  onClose,
  onLogTrade,
  onDeleteTrade,
  editingTrade = null,
  prefillDate = null,
  currentCapital,
  capitalUsagePercent,
  existingTrades,
}) => {
  const dialogRef = useRef(null);
  const [date, setDate] = useState(formatDateToISO(new Date()));
  const [used, setUsed] = useState('');
  const [pnlType, setPnlType] = useState('profit'); // 'profit' | 'loss'
  const [amount, setAmount] = useState('');
  const [takeOut, setTakeOut] = useState('0');
  const [dayType, setDayType] = useState('regular');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [showDate, setShowDate] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const amountRef = useRef(null);

  // Manage native dialog open/close
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      amountRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const applyExistingOrDefault = (targetDate) => {
    const existing = existingTrades?.find((t) => t.date === targetDate);
    if (isExecutedTrade(existing)) {
      const p = Number(existing.profit) || 0;
      setUsed(existing.used?.toString() || '');
      setPnlType(p < 0 ? 'loss' : 'profit');
      setAmount(Math.abs(p).toString());
      setTakeOut(existing.takeOut?.toString() || '0');
      setDayType(existing.dayType || 'regular');
      setNote(existing.note || '');
      setShowMore(hasExtras(existing));
    } else {
      const suggested =
        currentCapital && capitalUsagePercent
          ? Math.floor((currentCapital * Number(capitalUsagePercent)) / 100)
          : '';
      setUsed(suggested ? suggested.toString() : '');
      setPnlType('profit');
      setAmount('');
      setTakeOut('0');
      setDayType('regular');
      setNote('');
      setShowMore(false);
    }
  };

  // Populate fields when opened
  useEffect(() => {
    if (!isOpen) return;
    setShowDate(false);
    if (isExecutedTrade(editingTrade)) {
      const p = Number(editingTrade.profit) || 0;
      setDate(editingTrade.date);
      setUsed(editingTrade.used?.toString() ?? '');
      setPnlType(p < 0 ? 'loss' : 'profit');
      setAmount(Math.abs(p).toString());
      setTakeOut(editingTrade.takeOut?.toString() ?? '0');
      setDayType(editingTrade.dayType || 'regular');
      setNote(editingTrade.note || '');
      setShowMore(hasExtras(editingTrade));
      return;
    }

    const targetDate = prefillDate || editingTrade?.date || formatDateToISO(new Date());
    setDate(targetDate);
    applyExistingOrDefault(targetDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingTrade, prefillDate]);

  const handleDateChange = (newDate) => {
    setDate(newDate);
    if (isExecutedTrade(editingTrade)) return;
    applyExistingOrDefault(newDate);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date || used === '' || amount === '') return;

    const absVal = Math.abs(Number(amount) || 0);
    const signedProfit = pnlType === 'loss' ? -absVal : absVal;

    setSaving(true);
    try {
      await onLogTrade(
        {
          date,
          used: Number(used),
          profit: signedProfit,
          takeOut: Number(takeOut) || 0,
          status: 'trade',
          dayType,
          note: note.trim(),
        },
        editingTrade ? editingTrade.date : null
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const suggestedUsed =
    currentCapital && capitalUsagePercent
      ? Math.floor((currentCapital * Number(capitalUsagePercent)) / 100)
      : 0;
  const isEditing = Boolean(isExecutedTrade(editingTrade));
  const isLoss = pnlType === 'loss';
  const dateLabel = date === formatDateToISO(new Date()) ? `Today, ${formatTradingDate(date)}` : formatTradingDate(date);

  // Capital once this entry is saved, after taking out whatever it replaces
  const replaced = existingTrades?.find((t) => t.date === date);
  const moved = editingTrade && editingTrade.date !== date ? netChange(editingTrade) : 0;
  const capitalAfter =
    (Number(currentCapital) || 0) -
    netChange(replaced) -
    moved +
    (isLoss ? -1 : 1) * (Number(amount) || 0) -
    (Number(takeOut) || 0);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="log-trade-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="sheet mt-auto mb-0 mx-0 w-full max-w-full rounded-t-2xl sm:m-auto sm:max-w-sm sm:rounded-2xl"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <h1 id="log-trade-dialog-title" className="text-sm font-medium">
          {dateLabel}
        </h1>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setShowDate((prev) => !prev)} aria-expanded={showDate} className="chip">
            Change date
          </button>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1.5 text-muted cursor-pointer">
            <Icon name="close" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {showDate && (
          <input
            type="date"
            aria-label="Date"
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
            className="field mb-3"
            required
          />
        )}

        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'profit', label: 'Profit', active: 'bg-good-bg text-good border-transparent' },
            { id: 'loss', label: 'Loss', active: 'bg-bad-bg text-bad border-transparent' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPnlType(opt.id)}
              aria-pressed={pnlType === opt.id}
              className={`h-11 rounded-lg border text-sm font-medium cursor-pointer ${
                pnlType === opt.id ? opt.active : 'border-line text-muted'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <label className={`flex items-center justify-center gap-1 py-5 text-4xl font-medium ${isLoss ? 'text-bad' : ''}`}>
          <span>{isLoss ? '-₹' : '₹'}</span>
          <input
            ref={amountRef}
            type="number"
            inputMode="decimal"
            aria-label={`${isLoss ? 'Loss' : 'Profit'} amount in rupees`}
            value={amount}
            onChange={(e) => {
              const val = e.target.value;
              if (val.startsWith('-')) {
                setPnlType('loss');
                setAmount(val.slice(1));
              } else {
                setAmount(val);
              }
            }}
            min="0"
            step="any"
            placeholder="0"
            style={{ width: `${Math.max(1, amount.length) + 0.5}ch` }}
            className="bg-transparent tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none placeholder:text-muted"
            required
          />
        </label>

        <label className="flex items-center justify-between gap-3 py-2 border-t border-line text-sm">
          <span className="text-muted">Capital used (₹)</span>
          <input
            type="number"
            inputMode="decimal"
            value={used}
            onChange={(e) => setUsed(e.target.value)}
            placeholder={String(suggestedUsed)}
            min="0"
            step="any"
            className="field !w-32 text-right tabular-nums"
            required
          />
        </label>
        <div className="flex items-center justify-between gap-3 py-2.5 border-t border-line text-sm">
          <span className="text-muted">Capital after</span>
          <span className="tabular-nums">{formatCurrency(capitalAfter)}</span>
        </div>

        <button
          type="button"
          onClick={() => setShowMore((prev) => !prev)}
          aria-expanded={showMore}
          className="w-full flex items-center justify-between py-3 border-t border-line text-sm text-accent-fg cursor-pointer"
        >
          Add note, day type, take home
          <Icon name="down" className={`w-4 h-4 ${showMore ? 'rotate-180' : ''}`} />
        </button>

        {showMore && (
          <div className="space-y-3 pb-2">
            <div className="grid grid-cols-3 gap-2">
              {DAY_TYPES.map((dt) => (
                <button
                  key={dt.id}
                  type="button"
                  onClick={() => setDayType(dt.id)}
                  aria-pressed={dayType === dt.id}
                  className={`chip justify-center ${dayType === dt.id ? 'chip-on' : ''}`}
                >
                  {dt.label}
                </button>
              ))}
            </div>
            <label className="block">
              <span className="block text-xs text-muted mb-1">Take home (₹), withdrawn from capital</span>
              <input
                type="number"
                inputMode="decimal"
                value={takeOut}
                onChange={(e) => setTakeOut(e.target.value)}
                className="field tabular-nums"
                placeholder="0"
                min="0"
                step="any"
              />
            </label>
            <label className="block">
              <span className="block text-xs text-muted mb-1">Note</span>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={240}
                placeholder="Followed setup, expiry scalp, muhurat"
                className="field"
              />
            </label>
          </div>
        )}

        <button type="submit" disabled={saving} className="btn-primary mt-2">
          {saving ? 'Saving...' : 'Save'}
        </button>
        {isEditing && onDeleteTrade && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onDeleteTrade(editingTrade.date);
            }}
            className="w-full mt-2 py-2 text-sm text-bad cursor-pointer"
          >
            Delete result
          </button>
        )}
      </form>
    </dialog>
  );
};
