import React, { useState } from 'react';
import { formatDateToISO } from '../utils/dateUtils';
import { formatCurrency, formatSignedCurrency, formatTradingDate } from '../utils/formatters';
import { isOverStop } from '../utils/viewHelpers';
import { Chips, Icon } from './ui';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'wins', label: 'Wins' },
  { id: 'losses', label: 'Losses' },
  { id: 'over', label: 'Over stop' },
];

const statusLabel = (row) => (row.status === 'holiday' ? 'Holiday' : 'No trade');

const cellTone = (row) => {
  if (!row) return 'text-muted';
  if (row.status === 'holiday') return 'bg-accent-bg text-accent-fg';
  if (row.status === 'no_trade') return 'bg-warn-bg text-warn';
  return row.profit >= 0 ? 'bg-good-bg text-good' : 'bg-bad-bg text-bad';
};

const Pnl = ({ row }) =>
  row.status === 'trade' ? (
    <span className={`font-medium tabular-nums ${row.profit >= 0 ? 'text-good' : 'text-bad'}`}>
      {formatSignedCurrency(row.profit)}
    </span>
  ) : (
    <span className="text-muted">{statusLabel(row)}</span>
  );

/** Calendar and list of logged days on one screen */
export const JournalView = ({ plan, rows, isDesktop, onSelectDay }) => {
  const todayStr = formatDateToISO(new Date());
  const [month, setMonth] = useState(() => todayStr.slice(0, 7));
  const [filter, setFilter] = useState('all');

  const [year, monthNumber] = month.split('-').map(Number);
  const shiftMonth = (step) => setMonth(formatDateToISO(new Date(year, monthNumber - 1 + step, 1)).slice(0, 7));

  const monthRows = rows.filter((row) => row.date.startsWith(month));
  const byDate = Object.fromEntries(monthRows.map((row) => [row.date, row]));
  const total = monthRows.reduce((sum, row) => sum + (row.status === 'trade' ? row.profit : 0), 0);

  const listRows = [...monthRows].reverse().filter((row) => {
    if (filter === 'wins') return row.status === 'trade' && row.profit > 0;
    if (filter === 'losses') return row.status === 'trade' && row.profit < 0;
    if (filter === 'over') return isOverStop(row, plan);
    return true;
  });

  // Weekends get columns only when something was logged on one
  const days = Array.from({ length: new Date(year, monthNumber, 0).getDate() }, (_, i) => {
    const date = `${month}-${String(i + 1).padStart(2, '0')}`;
    return { date, day: i + 1, weekday: (new Date(year, monthNumber - 1, i + 1).getDay() + 6) % 7 };
  });
  const columns = days.some((d) => d.weekday > 4 && byDate[d.date]) ? 7 : 5;
  const cells = days.filter((d) => d.weekday < columns);

  const monthLabel = new Date(year, monthNumber - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month" className="p-2 cursor-pointer">
            <Icon name="left" />
          </button>
          <h2 className="text-sm font-medium min-w-32 text-center">{monthLabel}</h2>
          <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month" className="p-2 cursor-pointer">
            <Icon name="right" />
          </button>
        </div>
        <span className={`text-sm font-medium tabular-nums ${total >= 0 ? 'text-good' : 'text-bad'}`}>
          {formatSignedCurrency(total)}
        </span>
      </div>

      <div className="card">
        <div className={`grid gap-1.5 ${columns === 7 ? 'grid-cols-7' : 'grid-cols-5'}`}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].slice(0, columns).map((label) => (
            <div key={label} className="text-center text-[11px] text-muted">
              {label}
            </div>
          ))}
          {cells.map((cell, index) => (
            <button
              key={cell.date}
              type="button"
              disabled={cell.date > todayStr}
              onClick={() => onSelectDay(cell.date)}
              aria-label={formatTradingDate(cell.date)}
              style={index === 0 ? { gridColumnStart: cell.weekday + 1 } : undefined}
              className={`h-9 rounded-md text-xs tabular-nums cursor-pointer disabled:cursor-default disabled:opacity-40 ${cellTone(
                byDate[cell.date]
              )} ${cell.date === todayStr ? 'outline-2 outline-accent' : ''}`}
            >
              {cell.day}
            </button>
          ))}
        </div>
      </div>

      <Chips label="Filter entries" options={FILTERS} value={filter} onChange={setFilter} />

      {!listRows.length ? (
        <div className="card text-center text-sm text-muted">No entries to show for this month.</div>
      ) : isDesktop ? (
        <div className="card">
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="text-xs text-muted text-right">
                <th className="font-normal text-left pb-2">Date</th>
                <th className="font-normal pb-2">Used</th>
                <th className="font-normal pb-2">P&amp;L</th>
                <th className="font-normal pb-2">Take home</th>
                <th className="font-normal pb-2">Capital</th>
              </tr>
            </thead>
            <tbody>
              {listRows.map((row) => (
                <tr
                  key={row.date}
                  onClick={() => onSelectDay(row.date)}
                  className="border-t border-line text-right cursor-pointer hover:bg-page"
                >
                  <td className="text-left py-2.5">
                    <button type="button" className="cursor-pointer">
                      {formatTradingDate(row.date)}
                    </button>
                    {row.note && <div className="text-xs text-muted max-w-48 truncate">{row.note}</div>}
                  </td>
                  <td>{row.status === 'trade' ? formatCurrency(row.used) : '—'}</td>
                  <td>
                    <Pnl row={row} />
                  </td>
                  <td>{row.takeOut ? formatCurrency(row.takeOut) : '—'}</td>
                  <td>{formatCurrency(row.finalCapital)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        listRows.map((row) => (
          <button
            key={row.date}
            type="button"
            onClick={() => onSelectDay(row.date)}
            className="card block w-full text-left cursor-pointer"
          >
            <span className="flex justify-between gap-3 text-sm">
              <span className="font-medium">{formatTradingDate(row.date)}</span>
              <Pnl row={row} />
            </span>
            {row.status === 'trade' && (
              <span className="flex justify-between gap-3 text-xs text-muted mt-1 tabular-nums">
                <span>Used {formatCurrency(row.used)}</span>
                <span>Capital {formatCurrency(row.finalCapital)}</span>
              </span>
            )}
            {row.takeOut > 0 && (
              <span className="block text-xs text-muted tabular-nums">Took home {formatCurrency(row.takeOut)}</span>
            )}
            {row.note && <span className="block text-xs text-muted truncate">{row.note}</span>}
          </button>
        ))
      )}

      <p className="text-center text-xs text-muted">Tap a day or row to add, edit or delete</p>
    </div>
  );
};
