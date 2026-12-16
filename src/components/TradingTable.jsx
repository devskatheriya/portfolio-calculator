import React from 'react';
import { formatCurrency, formatTradingDate } from '../utils/formatters';

export const TradingTable = ({ rows, onLogTrade, onEditTrade, onDeleteTrade }) => {
  return (
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-slate-700/50 shadow-2xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 mb-4 sm:mb-6">
        <h2 className="text-lg sm:text-xl font-semibold text-slate-200 flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full"></span>
          Trading Journal
        </h2>
        <button
          type="button"
          onClick={onLogTrade}
          className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base"
        >
          <span>+ Log Trade</span>
        </button>
      </div>

      {!rows || !rows.length ? (
        <div className="text-center py-8 sm:py-12 text-slate-400">
          <p className="text-base sm:text-lg mb-2">No trades logged yet</p>
          <p className="text-xs sm:text-sm">Click &quot;+ Log Trade&quot; to start recording your trades</p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-4 sm:mx-0 rounded-xl border border-slate-700/50">
          <div className="inline-block min-w-full align-middle">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-slate-900/80 backdrop-blur-sm sticky top-0">
                <tr>
                  <th className="px-3 py-2.5 text-left text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Day</th>
                  <th className="px-3 py-2.5 text-left text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Date &amp; Note</th>
                  <th className="px-3 py-2.5 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Used</th>
                  <th className="px-3 py-2.5 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">P&amp;L</th>
                  <th className="px-3 py-2.5 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Take Home</th>
                  <th className="px-3 py-2.5 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Capital</th>
                  <th className="px-3 py-2.5 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.date}
                    className="border-b border-slate-700/30 hover:bg-slate-700/20 transition-colors"
                  >
                    <td className="px-3 py-2.5 text-slate-300">{row.day}</td>
                    <td className="px-3 py-2.5">
                      <div className="text-slate-300 text-xs whitespace-nowrap">
                        {formatTradingDate(row.date)}
                      </div>
                      {row.note && (
                        <div className="text-[11px] text-cyan-300/80 mt-0.5 max-w-[220px] truncate" title={row.note}>
                          {row.note}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-300 font-mono">{formatCurrency(row.used)}</td>
                    <td
                      className={`px-3 py-2.5 text-right font-semibold font-mono ${
                        row.profit >= 0 ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {row.profit > 0 ? '+' : ''}
                      {formatCurrency(row.profit)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-300 font-mono">{formatCurrency(row.takeOut)}</td>
                    <td className="px-3 py-2.5 text-right text-emerald-400 font-semibold font-mono whitespace-nowrap">
                      {formatCurrency(row.finalCapital)}
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditTrade(row)}
                          className="px-2 py-1 rounded bg-slate-700/60 hover:bg-slate-600 text-slate-200 text-xs transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTrade(row.date)}
                          className="px-2 py-1 rounded bg-red-500/15 hover:bg-red-500/30 text-red-300 text-xs transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
