/**
 * Trading Table Component - Updated
 * Displays only logged trades (not full simulation)
 */

import React from 'react';
import { formatCurrency, formatTradingDate } from '../utils/formatters';

export const TradingTable = ({ rows, onLogTrade }) => {
  if (!rows || !rows.length) {
    return (
      <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-slate-700/50 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl font-semibold text-slate-200 flex items-center gap-2">
            <span className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full"></span>
            Trading Journal
          </h2>
          <button
            onClick={onLogTrade}
            className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Log Trade
          </button>
        </div>
        <div className="text-center py-8 sm:py-12 text-slate-400">
          <p className="text-base sm:text-lg mb-2">No trades logged yet</p>
          <p className="text-xs sm:text-sm">Click "Log Trade" to start recording your trades</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-slate-700/50 shadow-2xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 mb-4 sm:mb-6">
        <h2 className="text-lg sm:text-xl font-semibold text-slate-200 flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full"></span>
          Trading Journal
        </h2>
        <button
          onClick={onLogTrade}
          className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Log Trade
        </button>
      </div>
      <div className="overflow-x-auto -mx-4 sm:mx-0 rounded-xl border border-slate-700/50">
        <div className="inline-block min-w-full align-middle">
          <table className="w-full text-xs sm:text-sm">
            <thead className="bg-slate-900/80 backdrop-blur-sm sticky top-0">
              <tr>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Day</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Date</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Used Capital</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Profit</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Take Home</th>
                <th className="px-2 sm:px-4 py-2 sm:py-3 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Final Capital</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr 
                  key={index} 
                  className="border-b border-slate-700/30 hover:bg-slate-700/20 transition-colors"
                >
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-slate-300">{row.day}</td>
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-slate-400 text-xs whitespace-nowrap">{formatTradingDate(row.date)}</td>
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-right text-slate-300 font-mono text-xs sm:text-sm">{formatCurrency(row.used)}</td>
                  <td className={`px-2 sm:px-4 py-2 sm:py-3 text-right font-semibold font-mono text-xs sm:text-sm ${row.profit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {formatCurrency(row.profit)}
                  </td>
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-right text-slate-300 font-mono text-xs sm:text-sm">{formatCurrency(row.takeOut)}</td>
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-right text-emerald-400 font-semibold font-mono text-xs sm:text-sm whitespace-nowrap">
                    {formatCurrency(row.finalCapital)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
