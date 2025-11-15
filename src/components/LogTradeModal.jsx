/**
 * Log Trade Modal Component
 * Popup form to log a new trade
 */

import React, { useState, useEffect } from 'react';
import { formatDateToISO } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';

export const LogTradeModal = ({ isOpen, onClose, onLogTrade, initialCapital, currentCapital, capitalUsagePercent, risk, reward, existingTrades }) => {
  const [date, setDate] = useState(formatDateToISO(new Date()));
  const [used, setUsed] = useState('');
  const [profit, setProfit] = useState('');
  const [takeOut, setTakeOut] = useState('0');

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      const today = formatDateToISO(new Date());
      setDate(today);
      
      // Check if trade exists for today's date
      const existingTrade = existingTrades?.find(t => t.date === today);
      
      if (existingTrade) {
        // Prefill with existing trade data
        setUsed(existingTrade.used?.toString() || '');
        setProfit(existingTrade.profit?.toString() || '');
        setTakeOut(existingTrade.takeOut?.toString() || '0');
      } else {
        // Reset to defaults
        setUsed('');
        setProfit('');
        setTakeOut('0');
        
        // Pre-fill suggested used capital
        if (currentCapital && capitalUsagePercent) {
          const suggested = (currentCapital * Number(capitalUsagePercent)) / 100;
          setUsed(Math.floor(suggested).toString());
        }
      }
    }
  }, [isOpen, currentCapital, capitalUsagePercent, existingTrades]);

  // When date changes, check if trade exists for that date
  useEffect(() => {
    if (date && existingTrades) {
      const existingTrade = existingTrades.find(t => t.date === date);
      
      if (existingTrade) {
        // Prefill with existing trade data
        setUsed(existingTrade.used?.toString() || '');
        setProfit(existingTrade.profit?.toString() || '');
        setTakeOut(existingTrade.takeOut?.toString() || '0');
      } else {
        // Reset to defaults for new date
        setUsed('');
        setProfit('');
        setTakeOut('0');
        
        // Pre-fill suggested used capital
        if (currentCapital && capitalUsagePercent) {
          const suggested = (currentCapital * Number(capitalUsagePercent)) / 100;
          setUsed(Math.floor(suggested).toString());
        }
      }
    }
  }, [date, existingTrades, currentCapital, capitalUsagePercent]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!date || !used || profit === '') {
      alert('Please fill all required fields');
      return;
    }

    onLogTrade({
      date,
      used: Number(used),
      profit: Number(profit),
      takeOut: Number(takeOut) || 0,
    });
  };

  const suggestedUsed = currentCapital && capitalUsagePercent 
    ? Math.floor((currentCapital * Number(capitalUsagePercent)) / 100)
    : 0;

  const maxLoss = used && risk 
    ? Math.floor((Number(used) * Number(risk)) / 100)
    : 0;

  const targetProfit = used && reward 
    ? Math.floor((Number(used) * Number(reward)) / 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-800 rounded-2xl p-4 sm:p-6 border border-slate-700/50 shadow-2xl w-full max-w-md my-auto">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl font-semibold text-slate-200 flex items-center gap-2">
            <span className="w-1 h-6 bg-gradient-to-b from-emerald-400 to-cyan-500 rounded-full"></span>
            Log Trade
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Date <span className="text-red-400">*</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2 bg-slate-900/50 text-white rounded-lg border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Capital Used (₹) <span className="text-red-400">*</span>
            </label>
            <input
              type="number"
              value={used}
              onChange={(e) => setUsed(e.target.value)}
              className="w-full px-4 py-2 bg-slate-900/50 text-white rounded-lg border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              placeholder={`Suggested: ${formatCurrency(suggestedUsed)}`}
              min="0"
              step="1"
              required
            />
            <p className="text-xs text-slate-400 mt-1">
              Suggested: {formatCurrency(suggestedUsed)} ({capitalUsagePercent}% of available capital)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Profit/Loss (₹) <span className="text-red-400">*</span>
            </label>
            <input
              type="number"
              value={profit}
              onChange={(e) => setProfit(e.target.value)}
              className="w-full px-4 py-2 bg-slate-900/50 text-white rounded-lg border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              placeholder={`Target: ${formatCurrency(targetProfit)}`}
              step="1"
              required
            />
            <div className="flex gap-4 mt-1 text-xs">
              <span className="text-slate-400">Target: {formatCurrency(targetProfit)}</span>
              <span className="text-red-400">Max Loss: {formatCurrency(maxLoss)}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Take Home (₹)
            </label>
            <input
              type="number"
              value={takeOut}
              onChange={(e) => setTakeOut(e.target.value)}
              className="w-full px-4 py-2 bg-slate-900/50 text-white rounded-lg border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              placeholder="0"
              min="0"
              step="1"
            />
            <p className="text-xs text-slate-400 mt-1">
              Amount withdrawn from capital (reduces capital for next day)
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-slate-700/50 text-white rounded-lg hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-lg transition-all"
            >
              Log Trade
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

