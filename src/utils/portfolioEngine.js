/**
 * Pure Portfolio Calculation Engine
 * Handles planned simulation (skipping holidays & confirmed No Trade days),
 * actual tracking (including weekend trades & 2-day No Trade threshold),
 * trading statistics, and projections.
 */

import { MAX_SIMULATION_DAYS } from '../constants';
import { formatDateToISO, getNextTradingDay, isTradingDay, parseLocalDate } from './dateUtils';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const NO_TRADE_LAG_DAYS = 2;

/**
 * Whole calendar day difference: (laterDate - earlierDate) in days
 */
export const diffCalendarDays = (laterDate, earlierDate) => {
  const a = parseLocalDate(laterDate);
  const b = parseLocalDate(earlierDate);
  return Math.round((a.getTime() - b.getTime()) / MS_PER_DAY);
};

/**
 * True for an entry with a real result (not a holiday or a "no trade" mark)
 */
export const isExecutedTrade = (t) => Boolean(t) && t.status !== 'holiday' && t.status !== 'no_trade';

/**
 * Build the set of skipped dates (holidays + weekdays that passed by >= 2 days without a trade)
 */
export const getSkippedDatesSet = (startDate, trades = []) => {
  const skipped = new Set();
  if (!startDate) return skipped;

  const start = parseLocalDate(startDate);
  if (isNaN(start.getTime())) return skipped;

  const today = parseLocalDate(new Date());
  const byDate = {};
  trades.forEach((t) => {
    if (t?.date) byDate[t.date] = t;
  });

  // Add explicit holidays and "no trade" days
  trades.forEach((t) => {
    if (t?.date && !isExecutedTrade(t)) {
      skipped.add(t.date);
    }
  });

  // Add past weekdays (>= 2 days ago) with no logged entry
  const cursor = new Date(start);
  let safety = 0;
  while (cursor <= today && safety < MAX_SIMULATION_DAYS) {
    const dateStr = formatDateToISO(cursor);
    if (isTradingDay(cursor) && !byDate[dateStr] && diffCalendarDays(today, cursor) >= NO_TRADE_LAG_DAYS) {
      skipped.add(dateStr);
    }
    cursor.setDate(cursor.getDate() + 1);
    safety++;
  }

  return skipped;
};

/**
 * Compute current available capital from initial capital and logged trades
 */
export const computeCurrentCapital = (initialCapital, trades = []) => {
  let capital = Number(initialCapital) || 0;
  const sorted = [...trades]
    .filter(isExecutedTrade)
    .sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));
  for (const trade of sorted) {
    capital += (Number(trade.profit) || 0) - (Number(trade.takeOut) || 0);
  }
  return capital;
};

/**
 * Simulate planned trading trajectory.
 * Skips weekends, holidays, and confirmed No Trade days so skipped days shift the plan forward.
 */
export const simulatePlanned = (plan, skippedDates = null) => {
  const { startDate, initialCapital, targetValue, targetType, reward, capitalUsagePercent, trades = [] } = plan;
  if (!startDate || !initialCapital || !targetValue || !reward) return null;

  const start = parseLocalDate(startDate);
  if (isNaN(start.getTime())) return null;

  const rewardPct = Number(reward) / 100;
  const capitalUsagePct = Number(capitalUsagePercent) / 100;
  const initial = Number(initialCapital);
  const target = Number(targetValue);

  if (isNaN(rewardPct) || isNaN(initial) || initial <= 0 || target <= 0 || isNaN(capitalUsagePct) || capitalUsagePct <= 0) {
    return null;
  }

  const skipped = skippedDates || getSkippedDatesSet(startDate, trades);

  const rows = [];
  let capital = initial;
  let currentDate = new Date(start);
  let day = 0;
  let totalEarnings = 0;
  let safety = 0;

  const shouldStop = () =>
    targetType === 'capital' ? capital >= target : totalEarnings >= target;

  while (!shouldStop() && day < MAX_SIMULATION_DAYS && safety < MAX_SIMULATION_DAYS * 3) {
    safety++;
    const dateStr = formatDateToISO(currentDate);
    if (!isTradingDay(currentDate) || skipped.has(dateStr)) {
      currentDate.setDate(currentDate.getDate() + 1);
      continue;
    }

    const used = capital * capitalUsagePct;
    const profit = used * rewardPct;

    capital += profit;
    totalEarnings += profit;

    rows.push({
      day: day + 1,
      date: dateStr,
      used,
      profit,
      takeOut: 0,
      finalCapital: capital,
      cumulativeEarnings: totalEarnings,
    });

    currentDate.setDate(currentDate.getDate() + 1);
    day++;
  }

  const etaDate = rows.length > 0 ? rows[rows.length - 1].date : startDate;
  return { rows, finalCapital: capital, days: day, totalEarnings, etaDate };
};

/**
 * Calculate actual results from logged trades.
 * - Includes weekend/holiday dates if a trade was logged on them.
 * - Marks past weekdays (>= 2 days old) with no entry as 'no_trade'.
 * - Does NOT mark today or yesterday (< 2 days old) as 'no_trade'.
 * - Excludes 'no_trade' and 'holiday' rows from `chartRows`.
 */
export const calculateActual = (plan) => {
  const { startDate, initialCapital, targetValue, targetType, reward, capitalUsagePercent, trades = [] } = plan;
  if (!startDate || !initialCapital) return null;

  const start = parseLocalDate(startDate);
  if (isNaN(start.getTime())) return null;

  const tradesByDate = {};
  trades.forEach((trade) => {
    if (trade?.date) {
      tradesByDate[trade.date] = trade;
    }
  });

  const today = parseLocalDate(new Date());
  const tradeDates = trades.map((t) => parseLocalDate(t.date)).filter((d) => !isNaN(d.getTime()));
  const lastTradeDate = tradeDates.length > 0
    ? new Date(Math.max(...tradeDates.map((d) => d.getTime())))
    : today;

  const endDate = today > lastTradeDate ? today : lastTradeDate;

  // Include:
  // 1) Any date with a logged trade or marked holiday
  // 2) Any weekday in [start, endDate] that is already >= 2 days old (No Trade)
  const dateSet = new Set(Object.keys(tradesByDate));
  const cursor = new Date(start);
  let safety = 0;
  while (cursor <= endDate && safety < MAX_SIMULATION_DAYS) {
    if (isTradingDay(cursor) && diffCalendarDays(today, cursor) >= NO_TRADE_LAG_DAYS) {
      dateSet.add(formatDateToISO(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
    safety++;
  }

  const sortedDates = Array.from(dateSet).sort((a, b) => parseLocalDate(a) - parseLocalDate(b));

  const rows = [];
  const chartRows = [];
  let capital = Number(initialCapital);
  let totalEarnings = 0;
  let totalTakeHome = 0;
  let tradingDays = 0;

  sortedDates.forEach((dateStr, idx) => {
    const trade = tradesByDate[dateStr];
    const day = idx + 1;
    const isHoliday = trade?.status === 'holiday';

    if (isExecutedTrade(trade)) {
      const profit = Number(trade.profit) || 0;
      const takeOut = Number(trade.takeOut) || 0;
      capital += profit - takeOut;
      totalEarnings += profit;
      totalTakeHome += takeOut;
      tradingDays++;

      const row = {
        day,
        date: dateStr,
        used: Number(trade.used) || 0,
        profit,
        takeOut,
        note: trade.note || '',
        dayType: trade.dayType || 'regular',
        status: 'trade',
        hasTrade: true,
        finalCapital: capital,
        cumulativeEarnings: totalEarnings,
      };
      rows.push(row);
      chartRows.push(row);
    } else {
      rows.push({
        day,
        date: dateStr,
        used: 0,
        profit: 0,
        takeOut: 0,
        note: trade?.note || '',
        dayType: trade?.dayType || 'regular',
        status: isHoliday ? 'holiday' : 'no_trade',
        hasTrade: false,
        finalCapital: capital,
        cumulativeEarnings: totalEarnings,
      });
    }
  });

  // Streak from sorted executed trades (ignore holidays)
  const sortedTrades = [...trades]
    .filter(isExecutedTrade)
    .sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));
  let streak = 0;
  for (let i = sortedTrades.length - 1; i >= 0; i--) {
    if ((Number(sortedTrades[i].profit) || 0) > 0) {
      streak++;
    } else {
      break;
    }
  }

  // Forward projection from current state to estimate projectedDays & etaDate
  let projectedDays = tradingDays;
  let etaDate = chartRows.length > 0 ? chartRows[chartRows.length - 1].date : formatDateToISO(today);
  let targetReached = false;
  const projectedRows = [];

  if (targetValue && reward && capitalUsagePercent) {
    const target = Number(targetValue);
    targetReached = targetType === 'capital' ? capital >= target : totalEarnings >= target;

    if (!targetReached) {
      let projectedCapital = capital;
      let projectedEarnings = totalEarnings;
      const capitalUsagePct = Number(capitalUsagePercent) / 100;
      const rewardPct = Number(reward) / 100;
      let projectedDaysCount = 0;

      const anchorDate = chartRows.length > 0
        ? parseLocalDate(chartRows[chartRows.length - 1].date)
        : parseLocalDate(startDate);
      let projDate = chartRows.length > 0
        ? getNextTradingDay(anchorDate, [])
        : new Date(anchorDate);

      const skipped = getSkippedDatesSet(startDate, trades);
      let projSafety = 0;

      while (projectedDaysCount < MAX_SIMULATION_DAYS && projSafety < MAX_SIMULATION_DAYS * 3 && rewardPct > 0 && capitalUsagePct > 0) {
        projSafety++;
        const projDateStr = formatDateToISO(projDate);
        if (!isTradingDay(projDate) || skipped.has(projDateStr)) {
          projDate.setDate(projDate.getDate() + 1);
          continue;
        }
        const used = projectedCapital * capitalUsagePct;
        const profit = used * rewardPct;
        projectedCapital += profit;
        projectedEarnings += profit;
        projectedDaysCount++;
        etaDate = projDateStr;

        projectedRows.push({
          date: projDateStr,
          projectedCapital,
          projectedProfit: profit,
          projectedCumulativeEarnings: projectedEarnings,
        });

        if (targetType === 'capital' && projectedCapital >= target) break;
        if (targetType === 'earnings' && projectedEarnings >= target) break;

        projDate.setDate(projDate.getDate() + 1);
      }

      projectedDays = tradingDays + projectedDaysCount;
    } else if (sortedTrades.length > 0) {
      etaDate = sortedTrades[sortedTrades.length - 1].date;
    }
  }

  return {
    rows,
    chartRows,
    projectedRows,
    finalCapital: capital,
    days: tradingDays,
    projectedDays,
    etaDate,
    targetReached,
    totalEarnings,
    totalTakeHome,
    streak,
  };
};

/**
 * Calculate performance stats: Win rate, Avg win, Avg loss, Max Drawdown
 */
export const calculateTradeStats = (trades = [], initialCapital = 0) => {
  const sorted = [...trades]
    .filter(isExecutedTrade)
    .sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));
  const wins = sorted.filter((t) => (Number(t.profit) || 0) > 0);
  const losses = sorted.filter((t) => (Number(t.profit) || 0) < 0);

  const totalDecided = wins.length + losses.length;
  const winRate = totalDecided > 0 ? (wins.length / totalDecided) * 100 : 0;
  const avgWin = wins.length > 0
    ? wins.reduce((s, t) => s + Number(t.profit), 0) / wins.length
    : 0;
  const avgLoss = losses.length > 0
    ? losses.reduce((s, t) => s + Number(t.profit), 0) / losses.length
    : 0;

  let equity = Number(initialCapital) || 0;
  let peak = equity;
  let maxDrawdownPct = 0;

  for (const t of sorted) {
    equity += (Number(t.profit) || 0) - (Number(t.takeOut) || 0);
    if (equity > peak) peak = equity;
    if (peak > 0) {
      const dd = ((equity - peak) / peak) * 100;
      if (dd < maxDrawdownPct) maxDrawdownPct = dd;
    }
  }

  return {
    totalTrades: sorted.length,
    wins: wins.length,
    losses: losses.length,
    winRate,
    avgWin,
    avgLoss,
    maxDrawdownPct,
  };
};

/**
 * Merge planned and actual chart rows (excluding No Trade and Holiday days).
 */
export const mergePlannedAndActual = (planned, actual) => {
  if (!planned || !actual) return [];

  const rowMap = new Map();
  const chartActualRows = actual.chartRows || actual.rows.filter((r) => r.hasTrade);
  const lastActualRow = chartActualRows.length > 0 ? chartActualRows[chartActualRows.length - 1] : null;

  planned.rows.forEach((p) => {
    rowMap.set(p.date, {
      ...p,
      plannedFinal: p.finalCapital,
      plannedProfit: p.profit,
      plannedCumulativeEarnings: p.cumulativeEarnings,
      actualFinal: null,
      actualProfit: null,
      actualCumulativeEarnings: null,
      projectedCapital: null,
      projectedProfit: null,
      projectedCumulativeEarnings: null,
    });
  });

  chartActualRows.forEach((actualRow) => {
    const existing = rowMap.get(actualRow.date);
    if (existing) {
      existing.actualFinal = actualRow.finalCapital;
      existing.actualProfit = actualRow.profit;
      existing.actualCumulativeEarnings = actualRow.cumulativeEarnings;
    } else {
      rowMap.set(actualRow.date, {
        day: actualRow.day,
        date: actualRow.date,
        plannedFinal: null,
        plannedProfit: null,
        plannedCumulativeEarnings: null,
        actualFinal: actualRow.finalCapital,
        actualProfit: actualRow.profit,
        actualCumulativeEarnings: actualRow.cumulativeEarnings,
        projectedCapital: null,
        projectedProfit: null,
        projectedCumulativeEarnings: null,
      });
    }
  });

  // Connect projected line from the last actual point forward
  if (lastActualRow && actual.projectedRows?.length) {
    const anchor = rowMap.get(lastActualRow.date);
    if (anchor) {
      anchor.projectedCapital = lastActualRow.finalCapital;
      anchor.projectedProfit = lastActualRow.profit;
      anchor.projectedCumulativeEarnings = lastActualRow.cumulativeEarnings;
    }
    actual.projectedRows.forEach((proj, idx) => {
      const existing = rowMap.get(proj.date);
      if (existing) {
        existing.projectedCapital = proj.projectedCapital;
        existing.projectedProfit = proj.projectedProfit;
        existing.projectedCumulativeEarnings = proj.projectedCumulativeEarnings;
      } else {
        rowMap.set(proj.date, {
          day: (lastActualRow.day || 0) + idx + 1,
          date: proj.date,
          plannedFinal: null,
          plannedProfit: null,
          plannedCumulativeEarnings: null,
          actualFinal: null,
          actualProfit: null,
          actualCumulativeEarnings: null,
          projectedCapital: proj.projectedCapital,
          projectedProfit: proj.projectedProfit,
          projectedCumulativeEarnings: proj.projectedCumulativeEarnings,
        });
      }
    });
  }

  const mergedRows = Array.from(rowMap.values());
  mergedRows.sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));
  return mergedRows;
};

/**
 * Compute daily trading guidance for a plan
 */
export const getDailyGuidanceForPlan = (plan) => {
  if (!plan || !plan.planGenerated) return null;

  const availableCapital = computeCurrentCapital(plan.initialCapital, plan.trades);
  const capitalUsagePct = Number(plan.capitalUsagePercent) / 100;
  const riskPct = Number(plan.risk) / 100;
  const rewardPct = Number(plan.reward) / 100;

  const suggestedUsed = availableCapital * capitalUsagePct;
  const maxLoss = suggestedUsed * riskPct;
  const targetProfit = suggestedUsed * rewardPct;

  return {
    availableCapital,
    suggestedUsed,
    maxLoss,
    targetProfit,
    capitalUsagePercent: Number(plan.capitalUsagePercent),
    riskPercent: Number(plan.risk),
    rewardPercent: Number(plan.reward),
  };
};
