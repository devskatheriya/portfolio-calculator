import React, { useState, useEffect, useRef } from 'react';
import { formatDateToISO } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';

export const LogTradeModal = ({
  isOpen,
  onClose,
  onLogTrade,
  onDeleteTrade,
  editingTrade = null,
  currentCapital,
  capitalUsagePercent,
  risk,
  reward,
  existingTrades,
}) => {
  const dialogRef = useRef(null);
  const [date, setDate] = useState(formatDateToISO(new Date()));
  const [used, setUsed] = useState('');
  const [profit, setProfit] = useState('');
  const [takeOut, setTakeOut] = useState('0');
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

  // Populate fields when opened
  useEffect(() => {
    if (!isOpen) return;
    if (editingTrade) {
      setDate(editingTrade.date);
      setUsed(editingTrade.used?.toString() ?? '');
      setProfit(editingTrade.profit?.toString() ?? '');
      setTakeOut(editingTrade.takeOut?.toString() ?? '0');
      setNote(editingTrade.note || '');
      return;
    }

    const today = formatDateToISO(new Date());
    setDate(today);
    const existing = existingTrades?.find((t) => t.date === today);
    if (existing) {
      setUsed(existing.used?.toString() || '');
      setProfit(existing.profit?.toString() || '');
      setTakeOut(existing.takeOut?.toString() || '0');
      setNote(existing.note || '');
    } else {
      const suggested =
        currentCapital && capitalUsagePercent
          ? Math.floor((currentCapital * Number(capitalUsagePercent)) / 100)
          : '';
      setUsed(suggested ? suggested.toString() : '');
      setProfit('');
      setTakeOut('0');
      setNote('');
    }
  }, [isOpen, editingTrade, currentCapital, capitalUsagePercent, existingTrades]);

  // When date changes in non-editing mode, prefill if trade exists for that date
  const handleDateChange = (newDate) => {
    setDate(newDate);
    if (editingTrade) return;
    const existing = existingTrades?.find((t) => t.date === newDate);
    if (existing) {
      setUsed(existing.used?.toString() || '');
      setProfit(existing.profit?.toString() || '');
      setTakeOut(existing.takeOut?.toString() || '0');
      setNote(existing.note || '');
    } else {
      const suggested =
        currentCapital && capitalUsagePercent
          ? Math.floor((currentCapital * Number(capitalUsagePercent)) / 100)
          : '';
      setUsed(suggested ? suggested.toString() : '');
      setProfit('');
      setTakeOut('0');
      setNote('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date || used === '' || profit === '') return;

    setSaving(true);
    try {
      await onLogTrade(
        {
          date,
          used: Number(used),
          profit: Number(profit),
          takeOut: Number(takeOut) || 0,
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
      className="m-auto rounded-2xl bg-slate-800 border border-slate-700/60 text-white p-5 sm:p-6 shadow-2xl w-[calc(100%-2rem)] max-w-md"
    >
      <div className="flex items-center justify-between mb-4">
        <h1 id="log-trade-dialog-title" className="text-lg sm:text-xl font-semibold text-slate-100 flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-emerald-400 to-cyan-500 rounded-full"></span>
          {editingTrade ? 'Edit Trade' : 'Log Trade'}
        </h1>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-white transition-colors p-1"
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Date <span className="text-red-400">*</span>
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
            className="w-full px-4 py-2 bg-slate-900/60 text-white rounded-lg border border-slate-700/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Capital Used (₹) <span className="text-red-400">*</span>
          </label>
          <input
            type="number"
            value={used}
            onChange={(e) => setUsed(e.target.value)}
            className="w-full px-4 py-2 bg-slate-900/60 text-white rounded-lg border border-slate-700/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            placeholder={`Suggested: ${formatCurrency(suggestedUsed)}`}
            min="0"
            step="any"
            required
          />
          <p className="text-xs text-slate-400 mt-1">
            Suggested: {formatCurrency(suggestedUsed)} ({capitalUsagePercent}% of available capital)
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Profit/Loss (₹) <span className="text-red-400">*</span>
          </label>
          <input
            type="number"
            value={profit}
            onChange={(e) => setProfit(e.target.value)}
            autoFocus
            className="w-full px-4 py-2 bg-slate-900/60 text-white rounded-lg border border-slate-700/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            placeholder={`Target: ${formatCurrency(targetProfit)}`}
            step="any"
            required
          />
          <div className="flex gap-4 mt-1 text-xs">
            <span className="text-slate-400">Target: {formatCurrency(targetProfit)}</span>
            <span className="text-red-400">Max Loss: {formatCurrency(maxLoss)}</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Take Home (₹)</label>
          <input
            type="number"
            value={takeOut}
            onChange={(e) => setTakeOut(e.target.value)}
            className="w-full px-4 py-2 bg-slate-900/60 text-white rounded-lg border border-slate-700/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            placeholder="0"
            min="0"
            step="any"
          />
          <p className="text-xs text-slate-400 mt-1">
            Amount withdrawn from capital (reduces capital for next day)
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Note <span className="text-slate-500 text-xs">(optional)</span>
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={240}
            placeholder="e.g., followed setup, revenge trade, breakout..."
            className="w-full px-4 py-2 bg-slate-900/60 text-white rounded-lg border border-slate-700/60 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
        </div>

        <div className="flex gap-2.5 pt-2">
          {editingTrade && onDeleteTrade && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onDeleteTrade(editingTrade.date);
              }}
              className="px-3.5 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 rounded-lg text-sm font-medium transition-colors"
            >
              Delete
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-slate-700/60 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-lg transition-all text-sm disabled:opacity-60"
          >
            {saving ? 'Saving...' : editingTrade ? 'Update Trade' : 'Log Trade'}
          </button>
        </div>
      </form>
    </dialog>
  );
};
