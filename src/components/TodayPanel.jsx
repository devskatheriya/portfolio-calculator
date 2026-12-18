import React from 'react';
import { formatDateToISO, getNextTradingDay, isTradingDay, parseLocalDate } from '../utils/dateUtils';
import { formatCurrency, formatSignedCurrency, formatTradingDate } from '../utils/formatters';
import { getGoalProgress } from '../utils/viewHelpers';
import { Icon, Row } from './ui';
import { PlanGap } from './PlanGap';

const getNotes = ({ plan, result, stats, guidance, entry }) => {
  const notes = [];

  if (entry?.status === 'trade') {
    // The limit that applied to the capital actually used today
    const todayStop = (Number(entry.used) * Number(plan.risk)) / 100;
    if (todayStop > 0 && -Number(entry.profit) > todayStop) {
      notes.push({ warn: true, text: `Today's loss passed your ${formatCurrency(todayStop)} stop` });
    }
  }

  if (result.actual.streak >= 2) {
    notes.push({ warn: false, text: `${result.actual.streak} winning trades in a row` });
  }

  if (stats?.losses > 0 && guidance.maxLoss > 0) {
    const ratio = Math.abs(stats.avgLoss) / guidance.maxLoss;
    if (ratio >= 2) {
      notes.push({ warn: true, text: `Avg loss is ${Math.round(ratio)}x your current stop` });
    }
  }

  return notes;
};

const getTodayState = (plan) => {
  const todayStr = formatDateToISO(new Date());
  const entry = plan.trades?.find((t) => t.date === todayStr);
  const isWeekend = !isTradingDay(todayStr);
  return { todayStr, entry, isWeekend, isDone: Boolean(entry) || isWeekend };
};

/** Today's limits and the actions for the day */
export const TodayCard = ({ plan, guidance, onLog, onEdit, onMark, onClear }) => {
  if (!guidance) return null;
  const { todayStr, entry, isWeekend, isDone } = getTodayState(plan);
  const nextDay = formatDateToISO(getNextTradingDay(parseLocalDate(todayStr)));

  return (
    <section className="card">
      {entry?.status === 'trade' && (
        <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-line">
          <div>
            <div className="text-xs text-muted">Today&apos;s result</div>
            <div className={`text-2xl font-medium tabular-nums ${entry.profit >= 0 ? 'text-good' : 'text-bad'}`}>
              {formatSignedCurrency(entry.profit)}
            </div>
          </div>
          <button type="button" onClick={() => onEdit(entry)} className="chip">
            Edit
          </button>
        </div>
      )}

      {entry && entry.status !== 'trade' && (
        <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-line">
          <span className="text-sm font-medium text-warn">
            {entry.status === 'holiday' ? 'Market holiday' : 'No trade today'}
          </span>
          <button type="button" onClick={() => onClear(todayStr)} className="chip">
            Undo
          </button>
        </div>
      )}

      {!entry && isWeekend && <div className="text-sm text-muted pb-3 mb-3 border-b border-line">Market closed today</div>}

      <div className="text-xs text-muted">
        {isDone ? `Next session, ${formatTradingDate(nextDay)}` : 'Trade with'} ({guidance.capitalUsagePercent}% of{' '}
        {formatCurrency(guidance.availableCapital)})
      </div>
      <div className="text-3xl font-medium tabular-nums leading-tight mt-0.5">
        {formatCurrency(guidance.suggestedUsed)}
      </div>
      <div className="flex justify-between gap-3 mt-3 text-sm font-medium tabular-nums">
        <span className="text-bad">Stop {formatSignedCurrency(-guidance.maxLoss)}</span>
        <span className="text-good">Target {formatSignedCurrency(guidance.targetProfit)}</span>
      </div>

      {!entry && (
        <>
          <button type="button" onClick={() => onLog(todayStr)} className="btn-primary mt-3 touch-manipulation">
            Log result
          </button>
          {!isWeekend && (
            <div className="flex justify-center gap-2 mt-2.5">
              <button type="button" onClick={() => onMark(todayStr, 'no_trade')} className="chip">
                No trade
              </button>
              <button type="button" onClick={() => onMark(todayStr, 'holiday')} className="chip">
                Market holiday
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export const NotesCard = ({ plan, result, stats, guidance }) => {
  if (!guidance) return null;
  const { entry, isDone } = getTodayState(plan);
  const notes = getNotes({ plan, result, stats, guidance, entry });
  if (!notes.length) return null;

  return (
    <section className="card">
      <h2 className="text-xs text-muted mb-1">{isDone ? 'Review' : 'Before you trade'}</h2>
      {notes.map((note) => (
        <Row
          key={note.text}
          label={
            <span className={`flex items-center gap-2 ${note.warn ? 'text-warn' : ''}`}>
              <Icon name={note.warn ? 'alert' : 'check'} className={`w-4 h-4 ${note.warn ? '' : 'text-good'}`} />
              {note.text}
            </span>
          }
        />
      ))}
    </section>
  );
};

export const GoalCard = ({ plan, result }) => {
  const goal = getGoalProgress(plan, result);

  return (
    <section className="card">
      <div className="mb-3 pb-3 border-b border-line">
        <PlanGap result={result} />
      </div>
      <div className="flex justify-between gap-2 text-xs tabular-nums">
        <span className="text-muted">
          {formatCurrency(goal.current)} of {formatCurrency(goal.target)}
        </span>
        <span className={goal.daysDiff < 0 ? 'text-warn' : 'text-good'}>{goal.pace}</span>
      </div>
      <div className="h-1.5 rounded-full bg-page overflow-hidden mt-2.5">
        <div className="h-full rounded-full bg-accent" style={{ width: `${goal.pct.toFixed(1)}%` }} />
      </div>
    </section>
  );
};

/** Three headline numbers for the selected plan */
export const StatStrip = ({ result, stats }) => {
  const month = formatDateToISO(new Date()).slice(0, 7);
  const monthPnl = result.actual.rows
    .filter((row) => row.date.startsWith(month))
    .reduce((sum, row) => sum + row.profit, 0);
  const items = [
    { label: 'This month', value: formatSignedCurrency(monthPnl), tone: monthPnl < 0 ? 'text-bad' : 'text-good' },
    { label: 'Win rate', value: stats?.totalTrades ? `${stats.winRate.toFixed(0)}%` : '—' },
    { label: 'Win streak', value: result.actual.streak },
  ];

  return (
    <div className="grid grid-cols-3 gap-2">
      {items.map((item) => (
        <div key={item.label} className="card !px-3 !py-2.5">
          <div className="text-xs text-muted">{item.label}</div>
          <div className={`text-base font-medium tabular-nums ${item.tone || ''}`}>{item.value}</div>
        </div>
      ))}
    </div>
  );
};
