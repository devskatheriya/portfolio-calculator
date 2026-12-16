import React, { useMemo, useState } from 'react';
import { formatCurrency, formatSignedCurrency, formatTradingDate } from '../utils/formatters';

const DayTypeBadge = ({ dayType }) => {
  if (!dayType || dayType === 'regular') return null;
  if (dayType === 'expiry') {
    return (
      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30">
        Expiry
      </span>
    );
  }
  return (
    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
      Special
    </span>
  );
};

const RowActions = ({ row, onLogForDate, onEditTrade, onDeleteTrade, onMarkHoliday }) => {
  const isHoliday = row.status === 'holiday';

  if (row.status === 'trade') {
    return (
      <>
        <button
          type="button"
          onClick={() => onEditTrade(row)}
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 text-xs font-medium transition-colors cursor-pointer"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDeleteTrade(row.date)}
          className="px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/25 text-xs font-medium transition-colors cursor-pointer"
        >
          Delete
        </button>
      </>
    );
  }

  if (isHoliday) {
    return (
      <>
        <button
          type="button"
          onClick={() => onLogForDate(row.date)}
          className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/25 text-xs font-medium transition-colors cursor-pointer"
        >
          Log Trade
        </button>
        <button
          type="button"
          onClick={() => onDeleteTrade(row.date)}
          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 text-xs font-medium transition-colors cursor-pointer"
        >
          Unmark
        </button>
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => onLogForDate(row.date)}
        className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/25 text-xs font-medium transition-colors cursor-pointer"
      >
        Log Trade
      </button>
      <button
        type="button"
        onClick={() => onMarkHoliday(row.date)}
        className="px-2.5 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/25 text-xs font-medium transition-colors cursor-pointer"
      >
        Holiday
      </button>
    </>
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
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const displayRows = useMemo(() => {
    const reversed = [...(rows || [])].reverse();
    const q = searchQuery.trim().toLowerCase();

    return reversed.filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;
      if (!q) return true;
      const formattedDate = formatTradingDate(row.date).toLowerCase();
      const note = (row.note || '').toLowerCase();
      return (
        formattedDate.includes(q) ||
        (row.date || '').toLowerCase().includes(q) ||
        note.includes(q)
      );
    });
  }, [rows, statusFilter, searchQuery]);

  const filterOptions = [
    { id: 'all', label: 'All' },
    { id: 'trade', label: 'Trades' },
    { id: 'no_trade', label: 'No Trade' },
    { id: 'holiday', label: 'Holidays' },
  ];

  return (
    <div className="bento-card rounded-2xl p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
          <span className="w-1 h-5 bg-cyan-400 rounded-full" />
          Trading Journal
        </h2>
        <button
          type="button"
          onClick={onLogTrade}
          className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded-xl shadow-lg shadow-emerald-500/15 transition-colors text-sm cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
          </svg>
          Log Trade
        </button>
      </div>

      {/* Filter & Search Bar */}
      {(rows || []).length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-4">
          <div className="inline-flex flex-wrap rounded-xl bg-slate-950/70 p-1 border border-slate-800 self-start">
            {filterOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === opt.id
                    ? 'bg-slate-800 text-emerald-300 border border-slate-700/80'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56">
            <svg
              className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search date or note…"
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
            />
          </div>
        </div>
      )}

      {!rows?.length ? (
        <div className="text-center py-8 sm:py-12 text-slate-400">
          <p className="text-base sm:text-lg mb-1 text-slate-200">No trading days yet</p>
          <p className="text-xs sm:text-sm">Tap &quot;Log Trade&quot; to start recording your trades</p>
        </div>
      ) : !displayRows.length ? (
        <div className="text-center py-8 text-slate-400 text-xs sm:text-sm">
          No journal entries match the current filter.
        </div>
      ) : (
        <>
          {/* Mobile Card List */}
          <div className="space-y-2.5 md:hidden">
            {displayRows.map((row) => {
              const isHoliday = row.status === 'holiday';
              const isNoTrade = row.status === 'no_trade';
              const isTrade = row.status === 'trade';

              return (
                <div
                  key={row.date}
                  className={`bento-subcard rounded-xl p-3.5 ${
                    isHoliday
                      ? 'border-sky-500/25'
                      : isNoTrade
                      ? 'opacity-85'
                      : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <div className="min-w-0">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className="text-[11px] font-mono text-slate-500">#{row.day}</span>
                        <span className="text-xs font-semibold text-slate-100">
                          {formatTradingDate(row.date)}
                        </span>
                        {isTrade && <DayTypeBadge dayType={row.dayType} />}
                        {isHoliday && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                            Holiday
                          </span>
                        )}
                        {isNoTrade && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                            No Trade
                          </span>
                        )}
                      </div>
                      {row.note && (
                        <p className="text-[11px] text-cyan-300/85 mt-1 truncate">{row.note}</p>
                      )}
                    </div>

                    <div
                      className={`text-sm font-bold font-mono tabular-nums shrink-0 ${
                        !isTrade
                          ? 'text-slate-500'
                          : row.profit >= 0
                          ? 'text-emerald-400'
                          : 'text-red-400'
                      }`}
                    >
                      {isTrade ? formatSignedCurrency(row.profit) : '—'}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-800/80 text-[11px]">
                    <div>
                      <div className="text-slate-500">Used</div>
                      <div className="text-slate-200 font-mono tabular-nums mt-0.5">
                        {isTrade ? formatCurrency(row.used) : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Take Home</div>
                      <div className="text-slate-200 font-mono tabular-nums mt-0.5">
                        {isTrade ? formatCurrency(row.takeOut) : '—'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-slate-500">Capital</div>
                      <div className="text-emerald-400 font-semibold font-mono tabular-nums mt-0.5">
                        {formatCurrency(row.finalCapital)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 mt-2.5">
                    <RowActions
                      row={row}
                      onLogForDate={onLogForDate}
                      onEditTrade={onEditTrade}
                      onDeleteTrade={onDeleteTrade}
                      onMarkHoliday={onMarkHoliday}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-sm">
              <thead className="bg-slate-950/80">
                <tr>
                  <th className="px-3.5 py-2.5 text-left text-xs uppercase tracking-wider text-slate-400 font-semibold border-b border-slate-800 whitespace-nowrap">
                    Day
                  </th>
                  <th className="px-3.5 py-2.5 text-left text-xs uppercase tracking-wider text-slate-400 font-semibold border-b border-slate-800 whitespace-nowrap">
                    Date &amp; Status
                  </th>
                  <th className="px-3.5 py-2.5 text-right text-xs uppercase tracking-wider text-slate-400 font-semibold border-b border-slate-800 whitespace-nowrap">
                    Used
                  </th>
                  <th className="px-3.5 py-2.5 text-right text-xs uppercase tracking-wider text-slate-400 font-semibold border-b border-slate-800 whitespace-nowrap">
                    P&amp;L
                  </th>
                  <th className="px-3.5 py-2.5 text-right text-xs uppercase tracking-wider text-slate-400 font-semibold border-b border-slate-800 whitespace-nowrap">
                    Take Home
                  </th>
                  <th className="px-3.5 py-2.5 text-right text-xs uppercase tracking-wider text-slate-400 font-semibold border-b border-slate-800 whitespace-nowrap">
                    Capital
                  </th>
                  <th className="px-3.5 py-2.5 text-right text-xs uppercase tracking-wider text-slate-400 font-semibold border-b border-slate-800 whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayRows.map((row) => {
                  const isHoliday = row.status === 'holiday';
                  const isNoTrade = row.status === 'no_trade';

                  return (
                    <tr
                      key={row.date}
                      className={`border-b border-slate-800/70 last:border-b-0 transition-colors ${
                        isHoliday
                          ? 'bg-sky-950/15 hover:bg-sky-950/30'
                          : isNoTrade
                          ? 'bg-slate-950/30 hover:bg-slate-900/40'
                          : 'hover:bg-slate-800/35'
                      }`}
                    >
                      <td className="px-3.5 py-2.5 text-slate-400 font-mono tabular-nums">
                        {row.day}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="text-slate-200 text-xs whitespace-nowrap">
                            {formatTradingDate(row.date)}
                          </span>
                          {row.status === 'trade' && <DayTypeBadge dayType={row.dayType} />}
                          {isHoliday && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                              Holiday
                            </span>
                          )}
                          {isNoTrade && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                              No Trade
                            </span>
                          )}
                        </div>
                        {row.note && (
                          <div className="text-[11px] text-cyan-300/80 mt-0.5 max-w-[240px] truncate" title={row.note}>
                            {row.note}
                          </div>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-slate-300 font-mono tabular-nums">
                        {row.status === 'trade' ? formatCurrency(row.used) : '—'}
                      </td>
                      <td
                        className={`px-3.5 py-2.5 text-right font-semibold font-mono tabular-nums ${
                          row.status !== 'trade'
                            ? 'text-slate-500'
                            : row.profit >= 0
                            ? 'text-emerald-400'
                            : 'text-red-400'
                        }`}
                      >
                        {row.status === 'trade' ? formatSignedCurrency(row.profit) : '—'}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-slate-300 font-mono tabular-nums">
                        {row.status === 'trade' ? formatCurrency(row.takeOut) : '—'}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-emerald-400 font-semibold font-mono tabular-nums whitespace-nowrap">
                        {formatCurrency(row.finalCapital)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <RowActions
                            row={row}
                            onLogForDate={onLogForDate}
                            onEditTrade={onEditTrade}
                            onDeleteTrade={onDeleteTrade}
                            onMarkHoliday={onMarkHoliday}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
