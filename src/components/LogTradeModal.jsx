import React, { useState, useEffect, useRef } from 'react';
import { formatDateToISO } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';

const DAY_TYPES = [
  { id: 'regular', label: 'Regular' },
  { id: 'expiry', label: 'Expiry' },
  { id: 'special', label: 'Special' },
];

export const LogTradeModal = ({
  isOpen,
  onClose,
  onLogTrade,
  onDeleteTrade,
  editingTrade = null,
  prefillDate = null,
  currentCapital,
  capitalUsagePercent,
  risk,
  reward,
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

  // Manage native dialog open/close
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const applyExistingOrDefault = (targetDate) => {
    const existing = existingTrades?.find((t) => t.date === targetDate);
    if (existing && existing.status !== 'holiday') {
      const p = Number(existing.profit) || 0;
      setUsed(existing.used?.toString() || '');
      setPnlType(p < 0 ? 'loss' : 'profit');
      setAmount(Math.abs(p).toString());
      setTakeOut(existing.takeOut?.toString() || '0');
      setDayType(existing.dayType || 'regular');
      setNote(existing.note || '');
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
    }
  };

  // Populate fields when opened
  useEffect(() => {
    if (!isOpen) return;
    if (editingTrade && editingTrade.status !== 'holiday') {
      const p = Number(editingTrade.profit) || 0;
      setDate(editingTrade.date);
      setUsed(editingTrade.used?.toString() ?? '');
      setPnlType(p < 0 ? 'loss' : 'profit');
      setAmount(Math.abs(p).toString());
      setTakeOut(editingTrade.takeOut?.toString() ?? '0');
      setDayType(editingTrade.dayType || 'regular');
      setNote(editingTrade.note || '');
      return;
    }

    const targetDate = prefillDate || editingTrade?.date || formatDateToISO(new Date());
    setDate(targetDate);
    applyExistingOrDefault(targetDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingTrade, prefillDate]);

  const handleDateChange = (newDate) => {
    setDate(newDate);
    if (editingTrade && editingTrade.status !== 'holiday') return;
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
  const maxLoss = used && risk ? Math.floor((Number(used) * Number(risk)) / 100) : 0;
  const targetProfit = used && reward ? Math.floor((Number(used) * Number(reward)) / 100) : 0;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="log-trade-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto rounded-2xl bg-slate-900 border border-slate-700/80 ring-1 ring-white/5 text-slate-100 p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85)] w-[calc(100%-2rem)] max-w-md"
    >
      <div className="flex items-center justify-between mb-5">
        <h1 id="log-trade-dialog-title" className="text-base sm:text-lg font-semibold text-white flex items-center gap-2.5">
          <span className="w-1 h-5 bg-emerald-400 rounded-full" />
          {editingTrade && editingTrade.status !== 'holiday' ? 'Edit Trade' : 'Log Trade'}
        </h1>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Date <span className="text-red-400">*</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950/80 text-slate-100 rounded-xl border border-slate-700/70 focus:outline-none focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 text-sm transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Day Type
            </label>
            <div className="grid grid-cols-3 gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-700/70">
              {DAY_TYPES.map((dt) => (
                <button
                  key={dt.id}
                  type="button"
                  onClick={() => setDayType(dt.id)}
                  className={`py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    dayType === dt.id
                      ? dt.id === 'expiry'
                        ? 'bg-purple-500/20 text-purple-200 border border-purple-500/40'
                        : dt.id === 'special'
                        ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                        : 'bg-slate-800 text-emerald-300 border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {dt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Capital Used (₹) <span className="text-red-400">*</span>
          </label>
          <input
            type="number"
            value={used}
            onChange={(e) => setUsed(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-950/80 text-slate-100 rounded-xl border border-slate-700/70 focus:outline-none focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 text-sm tabular-nums transition-colors"
            placeholder={`Suggested: ${formatCurrency(suggestedUsed)}`}
            min="0"
            step="any"
            required
          />
          <p className="text-[11px] text-slate-400 mt-1.5 tabular-nums">
            Suggested: {formatCurrency(suggestedUsed)} ({capitalUsagePercent}% of available capital)
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Profit / Loss (₹) <span className="text-red-400">*</span>
            </label>
            <div className="inline-flex rounded-xl bg-slate-950/80 p-0.5 border border-slate-700/70">
              <button
                type="button"
                onClick={() => setPnlType('profit')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  pnlType === 'profit'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                + Profit
              </button>
              <button
                type="button"
                onClick={() => setPnlType('loss')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  pnlType === 'loss'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                - Loss
              </button>
            </div>
          </div>

          <div className="relative">
            <span
              className={`absolute left-3.5 top-1/2 -translate-y-1/2 font-semibold text-sm select-none ${
                pnlType === 'loss' ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              {pnlType === 'loss' ? '-₹' : '+₹'}
            </span>
            <input
              type="number"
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
              autoFocus
              min="0"
              step="any"
              className={`w-full pl-11 pr-3.5 py-2.5 bg-slate-950/80 text-slate-100 rounded-xl border text-sm tabular-nums focus:outline-none focus:ring-2 transition-colors ${
                pnlType === 'loss'
                  ? 'border-red-500/40 focus:border-red-500/70 focus:ring-red-500/20'
                  : 'border-emerald-500/40 focus:border-emerald-500/70 focus:ring-emerald-500/20'
              }`}
              placeholder={pnlType === 'loss' ? `Max Loss: ${maxLoss}` : `Target: ${targetProfit}`}
              required
            />
          </div>
          <div className="flex gap-4 mt-1.5 text-[11px] tabular-nums">
            <span className="text-slate-400">Target: {formatCurrency(targetProfit)}</span>
            <span className="text-red-400">Max Loss: {formatCurrency(maxLoss)}</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Take Home (₹)</label>
          <input
            type="number"
            value={takeOut}
            onChange={(e) => setTakeOut(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-950/80 text-slate-100 rounded-xl border border-slate-700/70 focus:outline-none focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 text-sm tabular-nums transition-colors"
            placeholder="0"
            min="0"
            step="any"
          />
          <p className="text-[11px] text-slate-400 mt-1.5">
            Amount withdrawn from capital (reduces capital for next day)
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Note <span className="text-slate-500">(optional)</span>
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={240}
            placeholder="e.g., followed setup, expiry scalp, muhurat..."
            className="w-full px-3.5 py-2.5 bg-slate-950/80 text-slate-100 rounded-xl border border-slate-700/70 placeholder-slate-500 focus:outline-none focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 text-sm transition-colors"
          />
        </div>

        <div className="flex gap-2.5 pt-2">
          {editingTrade && editingTrade.status !== 'holiday' && onDeleteTrade && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onDeleteTrade(editingTrade.date);
              }}
              className="px-3.5 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              Delete
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl transition-colors text-xs sm:text-sm font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl shadow-lg shadow-emerald-950/40 transition-colors text-xs sm:text-sm disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : editingTrade && editingTrade.status !== 'holiday' ? 'Update Trade' : 'Log Trade'}
          </button>
        </div>
      </form>
    </dialog>
  );
};
