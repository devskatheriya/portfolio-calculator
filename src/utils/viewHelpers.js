import { parseLocalDate } from './dateUtils';

export const getGoalProgress = (plan, result) => {
  const target = Number(plan.targetValue) || 0;
  const isCapital = plan.targetType === 'capital';
  const current = isCapital ? result.actual.finalCapital : result.actual.totalEarnings;
  const base = isCapital ? Number(plan.initialCapital) || 0 : 0;
  const rawPct = target > base ? ((current - base) / (target - base)) * 100 : current >= target ? 100 : 0;
  const daysDiff = result.actual.projectedDays ? result.planned.days - result.actual.projectedDays : 0;
  const pace = daysDiff === 0 ? 'On plan' : `${Math.abs(daysDiff)} days ${daysDiff > 0 ? 'ahead' : 'behind'}`;

  return { target, current, pct: Math.max(0, Math.min(100, rawPct)), daysDiff, pace, isCapital };
};

export const isOverStop = (row, plan) =>
  row.status === 'trade' && -row.profit > (row.used * Number(plan.risk)) / 100;

export const shortDate = (value) => {
  if (!value) return '';
  const d = parseLocalDate(value);
  return `${d.getDate()}/${d.getMonth() + 1}`;
};

export const axisProps = { tickLine: false, axisLine: false, tick: { fill: 'var(--muted)', fontSize: 11 } };

/**
 * Money ahead of (+) or behind (-) the plan, compared as of the last logged result,
 * so a day that hasn't been logged yet doesn't count against you.
 */
export const getPlanGap = (result) => {
  const last = result.actual.chartRows[result.actual.chartRows.length - 1];
  if (!last) return null;
  const planned = result.planned.rows.filter((row) => row.date <= last.date).pop()?.cumulativeEarnings || 0;
  const actual = result.actual.totalEarnings;
  return { planned, actual, gap: actual - planned };
};
