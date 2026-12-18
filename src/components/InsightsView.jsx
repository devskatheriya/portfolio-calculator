import React, { useState } from 'react';
import { calculateTradeStats } from '../utils/portfolioEngine';
import { formatDateToISO } from '../utils/dateUtils';
import { formatCurrency, formatSignedCurrency, formatTradingDate } from '../utils/formatters';
import { ProgressChart } from './ProgressChart';
import { DailyPnlChart } from './DailyPnlChart';
import { getGoalProgress, isOverStop } from '../utils/viewHelpers';
import { Chips, Row } from './ui';
import { PlanGap } from './PlanGap';

const RANGES = [
  { id: 'month', label: 'Month', months: 1 },
  { id: 'quarter', label: '3 months', months: 3 },
  { id: 'all', label: 'All' },
];

const METRICS = [
  { id: 'earnings', label: 'Earnings' },
  { id: 'capital', label: 'Capital' },
];

const DAY_TYPES = { regular: 'Regular', expiry: 'Expiry', special: 'Special' };

const Stat = ({ label, value, tone = '' }) => (
  <div>
    <div className="text-xs text-muted">{label}</div>
    <div className={`text-sm font-medium tabular-nums ${tone}`}>{value}</div>
  </div>
);

export const InsightsView = ({ plan, result }) => {
  const [range, setRange] = useState('all');
  const [metric, setMetric] = useState(plan.targetType === 'capital' ? 'capital' : 'earnings');

  const months = RANGES.find((r) => r.id === range).months;
  const now = new Date();
  const from = months ? formatDateToISO(new Date(now.getFullYear(), now.getMonth() - months + 1, 1)) : '';

  const trades = result.actual.rows.filter((row) => row.status === 'trade' && row.date >= from);
  const first = trades[0];
  const capitalBefore = (row) => row.finalCapital - row.profit + row.takeOut;
  const stats = calculateTradeStats(trades, first ? capitalBefore(first) : plan.initialCapital);
  const goal = getGoalProgress(plan, result);

  const overStop = trades.filter((row) => isOverStop(row, plan)).length;
  const usage = Number(plan.capitalUsagePercent) / 100;
  const overCapital = trades.filter((row) => row.used > capitalBefore(row) * usage + 1).length;
  const takeHome = trades.reduce((sum, row) => sum + row.takeOut, 0);

  const byType = Object.entries(DAY_TYPES)
    .map(([id, label]) => {
      const list = trades.filter((row) => row.dayType === id);
      const decided = list.filter((row) => row.profit !== 0);
      const wins = decided.filter((row) => row.profit > 0).length;
      return {
        id,
        label,
        count: list.length,
        winRate: decided.length ? Math.round((wins / decided.length) * 100) : 0,
        pnl: list.reduce((sum, row) => sum + row.profit, 0),
      };
    })
    .filter((type) => type.count > 0);

  return (
    <div className="space-y-3">
      <Chips label="Date range" options={RANGES} value={range} onChange={setRange} />

      <section className="card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-xs text-muted">Progress to goal</h2>
            <div className="text-sm font-medium tabular-nums">
              {formatCurrency(goal.current)} of {formatCurrency(goal.target)}
            </div>
          </div>
          <Chips label="Chart value" options={METRICS} value={metric} onChange={setMetric} />
        </div>
        <div className="mb-3">
          <PlanGap result={result} />
        </div>
        <ProgressChart plan={plan} rows={result.mergedRows} metric={metric} from={from} />
        <div className="flex flex-wrap justify-between gap-2 text-xs text-muted mt-3 tabular-nums">
          <span>Plan {result.planned.days} days</span>
          <span className={goal.daysDiff < 0 ? 'text-warn' : 'text-good'}>
            At this pace {result.actual.projectedDays}
          </span>
          {result.actual.etaDate && <span>ETA {formatTradingDate(result.actual.etaDate)}</span>}
        </div>
      </section>

      <section className="card">
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Win rate" value={stats.totalTrades ? `${stats.winRate.toFixed(0)}%` : '—'} />
          <Stat label="Avg win" tone="text-good" value={stats.wins ? formatSignedCurrency(stats.avgWin) : '—'} />
          <Stat label="Avg loss" tone="text-bad" value={stats.losses ? formatSignedCurrency(stats.avgLoss) : '—'} />
          <Stat label="Drawdown" value={`${Math.abs(stats.maxDrawdownPct).toFixed(1)}%`} />
          <Stat label="Streak" value={result.actual.streak} />
          <Stat
            label="Net P&L"
            value={formatSignedCurrency(trades.reduce((sum, row) => sum + row.profit, 0))}
          />
        </div>
      </section>

      <section className="card">
        <h2 className="text-xs text-muted mb-2">Daily P&amp;L</h2>
        <DailyPnlChart rows={trades} />
      </section>

      <section className="card">
        <h2 className="text-xs text-muted mb-1">Discipline, against your current rules</h2>
        <Row label="Losses past the stop">{overStop}</Row>
        <Row label="Days over suggested capital">{overCapital}</Row>
      </section>

      {byType.length > 0 && (
        <section className="card">
          <h2 className="text-xs text-muted mb-1">By day type</h2>
          {byType.map((type) => (
            <Row key={type.id} label={`${type.label} (${type.count})`}>
              <span className="text-muted mr-3">{type.winRate}% won</span>
              <span className={type.pnl >= 0 ? 'text-good' : 'text-bad'}>{formatSignedCurrency(type.pnl)}</span>
            </Row>
          ))}
        </section>
      )}

      <section className="card">
        <Row label="Total take home">{formatCurrency(takeHome)}</Row>
      </section>
    </div>
  );
};
