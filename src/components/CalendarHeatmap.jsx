import React, { useState, useMemo } from 'react';
import { formatDateToISO, isTradingDay, parseLocalDate } from '../utils/dateUtils';
import { diffCalendarDays } from '../utils/portfolioEngine';
import { formatCurrency, formatTradingDate } from '../utils/formatters';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const CalendarHeatmap = ({ trades = [], startDate, onSelectDate }) => {
  const today = parseLocalDate(new Date());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(null);

  const tradesByDate = useMemo(() => {
    const map = {};
    trades.forEach((t) => {
      if (t?.date) map[t.date] = t;
    });
    return map;
  }, [trades]);

  const startLocal = startDate ? parseLocalDate(startDate) : null;
  const todayStr = formatDateToISO(today);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  // Monday-first offset (0 = Mon ... 6 = Sun)
  const firstDayOfWeek = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push({ empty: true, key: `empty-${i}` });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(viewYear, viewMonth, day);
    const dateStr = formatDateToISO(dateObj);
    const trade = tradesByDate[dateStr];
    const inPlanWindow =
      startLocal &&
      !isNaN(startLocal.getTime()) &&
      dateObj >= startLocal &&
      diffCalendarDays(today, dateObj) >= 2;
    const isMissed = !trade && inPlanWindow && isTradingDay(dateObj);

    cells.push({
      empty: false,
      key: dateStr,
      day,
      dateStr,
      trade,
      isMissed,
      isToday: dateStr === todayStr,
    });
  }

  return (
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-slate-700/50 shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h2 className="text-lg sm:text-xl font-semibold text-slate-200 flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-emerald-400 to-cyan-500 rounded-full"></span>
          Trading Calendar
        </h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevMonth}
            className="px-2.5 py-1 rounded-lg bg-slate-900/60 hover:bg-slate-700 border border-slate-700/60 text-slate-300 text-sm"
            aria-label="Previous month"
          >
            ‹
          </button>
          <span className="text-sm font-medium text-slate-200 min-w-[130px] text-center">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={nextMonth}
            className="px-2.5 py-1 rounded-lg bg-slate-900/60 hover:bg-slate-700 border border-slate-700/60 text-slate-300 text-sm"
            aria-label="Next month"
          >
            ›
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-slate-400 mb-3">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/70"></span> Profit
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-red-500/70"></span> Loss
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-sky-500/40 border border-sky-500/60"></span> Holiday
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/30 border border-amber-500/50"></span> No Trade
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] text-slate-400 mb-1.5">
        {WEEKDAYS.map((w) => (
          <div key={w} className="py-1 font-medium">
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((cell) => {
          if (cell.empty) {
            return <div key={cell.key} className="h-10 sm:h-12" />;
          }

          let style = 'bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-600';
          const isHoliday = cell.trade?.status === 'holiday';
          if (isHoliday) {
            style = 'bg-sky-500/15 border-sky-500/40 text-sky-200 hover:bg-sky-500/25';
          } else if (cell.trade) {
            style =
              Number(cell.trade.profit) >= 0
                ? 'bg-emerald-500/25 border-emerald-500/50 text-emerald-200 hover:bg-emerald-500/35'
                : 'bg-red-500/25 border-red-500/50 text-red-200 hover:bg-red-500/35';
          } else if (cell.isMissed) {
            style = 'bg-amber-500/10 border-amber-500/30 text-amber-300/80 hover:border-amber-400/50';
          }

          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => {
                setSelectedDay(cell);
                if (onSelectDate && cell.trade && !isHoliday) onSelectDate(cell.trade);
              }}
              className={`h-10 sm:h-12 rounded-lg border flex flex-col items-center justify-center text-xs transition-colors ${style} ${
                cell.isToday ? 'ring-1 ring-cyan-400' : ''
              }`}
            >
              <span className="font-semibold leading-none">{cell.day}</span>
              {isHoliday ? (
                <span className="text-[9px] text-sky-300 mt-0.5 leading-none">Hol</span>
              ) : cell.trade ? (
                <span className="text-[9px] sm:text-[10px] font-mono mt-0.5 leading-none truncate max-w-full px-1">
                  {cell.trade.profit >= 0 ? '+' : ''}
                  {Math.round(cell.trade.profit / 1000) !== 0
                    ? `${(cell.trade.profit / 1000).toFixed(1)}k`
                    : Math.round(cell.trade.profit)}
                </span>
              ) : (
                cell.isMissed && (
                  <span className="text-[8px] sm:text-[9px] text-amber-300/90 mt-0.5 leading-none truncate max-w-full px-0.5">
                    <span className="sm:hidden">NT</span>
                    <span className="hidden sm:inline">No Trade</span>
                  </span>
                )
              )}
            </button>
          );
        })}
      </div>

      {selectedDay && (
        <div className="mt-3 p-3 rounded-xl bg-slate-900/60 border border-slate-700/60 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-semibold text-slate-200">{formatTradingDate(selectedDay.dateStr)}</span>
            {selectedDay.trade?.status === 'holiday' ? (
              <span className="ml-2 text-sky-300 font-medium">Market Holiday</span>
            ) : selectedDay.trade ? (
              <span
                className={`ml-2 font-mono font-semibold ${
                  selectedDay.trade.profit >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {selectedDay.trade.profit >= 0 ? '+' : ''}
                {formatCurrency(selectedDay.trade.profit)}
              </span>
            ) : (
              <span className="ml-2 text-amber-300">
                {selectedDay.isMissed ? 'No Trade' : '—'}
              </span>
            )}
            {selectedDay.trade?.dayType && selectedDay.trade.dayType !== 'regular' && (
              <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-500/20 text-purple-300 uppercase">
                {selectedDay.trade.dayType}
              </span>
            )}
            {selectedDay.trade?.note && (
              <span className="ml-2 text-cyan-300">· {selectedDay.trade.note}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
