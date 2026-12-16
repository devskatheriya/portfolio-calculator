import React from 'react';
import { formatCurrency, formatTradingDate } from '../utils/formatters';

const DayTypeBadge = ({ dayType }) => {
  if (!dayType || dayType === 'regular') return null;
  if (dayType === 'expiry') {
    return (
      <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
        Expiry
      </span>
    );
  }
  return (
    <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
      Special
    </span>
  );
};

export const TradingTable = ({
  rows,
  onLogTrade,
  onLogForDate,
  onEditTrade,
  onDeleteTrade,
  onMarkHoliday,
}) => {
  const displayRows = [...(rows || [])].reverse();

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

      {!displayRows.length ? (
        <div className="text-center py-8 sm:py-12 text-slate-400">
          <p className="text-base sm:text-lg mb-2">No trading days yet</p>
          <p className="text-xs sm:text-sm">Click &quot;+ Log Trade&quot; to start recording your trades</p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-4 sm:mx-0 rounded-xl border border-slate-700/50">
          <div className="inline-block min-w-full align-middle">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-slate-900/80 backdrop-blur-sm sticky top-0">
                <tr>
                  <th className="px-3 py-2.5 text-left text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Day</th>
                  <th className="px-3 py-2.5 text-left text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Date &amp; Status</th>
                  <th className="px-3 py-2.5 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Used</th>
                  <th className="px-3 py-2.5 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">P&amp;L</th>
                  <th className="px-3 py-2.5 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Take Home</th>
                  <th className="px-3 py-2.5 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Capital</th>
                  <th className="px-3 py-2.5 text-right text-slate-300 font-semibold border-b border-slate-700/50 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayRows.map((row) => {
                  const isHoliday = row.status === 'holiday';
                  const isNoTrade = row.status === 'no_trade';

                  return (
                    <tr
                      key={row.date}
                      className={`border-b border-slate-700/30 transition-colors ${
                        isHoliday
                          ? 'bg-sky-950/20 hover:bg-sky-900/20'
                          : isNoTrade
                          ? 'bg-slate-900/25 hover:bg-slate-800/40'
                          : 'hover:bg-slate-700/20'
                      }`}
                    >
                      <td className="px-3 py-2.5 text-slate-300">{row.day}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center flex-wrap gap-1">
                          <span className="text-slate-200 text-xs whitespace-nowrap">
                            {formatTradingDate(row.date)}
                          </span>
                          {row.status === 'trade' && <DayTypeBadge dayType={row.dayType} />}
                          {isHoliday && (
                            <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                              Holiday
                            </span>
                          )}
                          {isNoTrade && (
                            <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-700/70 text-slate-300 border border-slate-600/60">
                              No Trade
                            </span>
                          )}
                        </div>
                        {row.note && (
                          <div className="text-[11px] text-cyan-300/80 mt-0.5 max-w-[220px] truncate" title={row.note}>
                            {row.note}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-300 font-mono">
                        {row.status === 'trade' ? formatCurrency(row.used) : '—'}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-semibold font-mono ${
                          row.status !== 'trade'
                            ? 'text-slate-500'
                            : row.profit >= 0
                            ? 'text-emerald-400'
                            : 'text-red-400'
                        }`}
                      >
                        {row.status === 'trade'
                          ? `${row.profit > 0 ? '+' : ''}${formatCurrency(row.profit)}`
                          : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-300 font-mono">
                        {row.status === 'trade' ? formatCurrency(row.takeOut) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right text-emerald-400 font-semibold font-mono whitespace-nowrap">
                        {formatCurrency(row.finalCapital)}
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {row.status === 'trade' ? (
                            <>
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
                            </>
                          ) : isHoliday ? (
                            <>
                              <button
                                type="button"
                                onClick={() => onLogForDate(row.date)}
                                className="px-2 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs transition-colors"
                              >
                                Log Trade
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteTrade(row.date)}
                                className="px-2 py-1 rounded bg-slate-700/60 hover:bg-slate-600 text-slate-300 text-xs transition-colors"
                              >
                                Unmark
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => onLogForDate(row.date)}
                                className="px-2 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs transition-colors"
                              >
                                Log Trade
                              </button>
                              <button
                                type="button"
                                onClick={() => onMarkHoliday(row.date)}
                                className="px-2 py-1 rounded bg-sky-500/15 hover:bg-sky-500/30 text-sky-300 text-xs transition-colors"
                              >
                                Holiday
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
