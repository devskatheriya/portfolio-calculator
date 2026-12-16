/**
 * Pure Portfolio Calculation Engine
 * Handles planned simulation, actual tracking (including weekend trades),
 * trading statistics (win rate, avg win/loss, max drawdown), and projections.
 */

import { MAX_SIMULATION_DAYS } from '../constants';
import { formatDateToISO, getNextTradingDay, isTradingDay, parseLocalDate } from './dateUtils';

/**
 * Compute current available capital from initial capital and logged trades
 */
export const computeCurrentCapital = (initialCapital, trades = []) => {
  let capital = Number(initialCapital) || 0;
  const sorted = [...trades].sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));
  for (const trade of sorted) {
    capital += (Number(trade.profit) || 0) - (Number(trade.takeOut) || 0);
  }
  return capital;
};

/**
 * Simulate planned trading trajectory
 */
export const simulatePlanned = (plan) => {
  const { startDate, initialCapital, targetValue, targetType, reward, capitalUsagePercent } = plan;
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

  const rows = [];
  let capital = initial;
  let currentDate = new Date(start);
  let day = 0;
  let totalEarnings = 0;

  const shouldStop = () =>
    targetType === 'capital' ? capital >= target : totalEarnings >= target;

  while (!shouldStop() && day < MAX_SIMULATION_DAYS) {
    if (!isTradingDay(currentDate)) {
      currentDate = getNextTradingDay(currentDate, []);
      continue;
    }

    const dateStr = formatDateToISO(currentDate);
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

    currentDate = getNextTradingDay(currentDate, []);
    day++;
  }

  const etaDate = rows.length > 0 ? rows[rows.length - 1].date : startDate;
  return { rows, finalCapital: capital, days: day, totalEarnings, etaDate };
};

/**
 * Calculate actual results from logged trades.
 * Includes weekend/holiday dates whenever a trade was logged on them.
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

  // Build sorted list of dates to include: all trading days in [start, endDate] PLUS any logged trade dates
  const dateSet = new Set();
  const cursor = new Date(start);
  let safety = 0;
  while (cursor <= endDate && safety < MAX_SIMULATION_DAYS) {
    if (isTradingDay(cursor)) {
      dateSet.add(formatDateToISO(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
    safety++;
  }
  Object.keys(tradesByDate).forEach((d) => dateSet.add(d));

  const sortedDates = Array.from(dateSet).sort((a, b) => parseLocalDate(a) - parseLocalDate(b));

  const rows = [];
  let capital = Number(initialCapital);
  let totalEarnings = 0;
  let totalTakeHome = 0;
  let tradingDays = 0;

  sortedDates.forEach((dateStr, idx) => {
    const trade = tradesByDate[dateStr];
    const day = idx + 1;

    if (trade) {
      const profit = Number(trade.profit) || 0;
      const takeOut = Number(trade.takeOut) || 0;
      capital += profit - takeOut;
      totalEarnings += profit;
      totalTakeHome += takeOut;
      tradingDays++;

      rows.push({
        day,
        date: dateStr,
        used: Number(trade.used) || 0,
        profit,
        takeOut,
        note: trade.note || '',
        hasTrade: true,
        finalCapital: capital,
        cumulativeEarnings: totalEarnings,
      });
    } else {
      rows.push({
        day,
        date: dateStr,
        used: 0,
        profit: 0,
        takeOut: 0,
        note: '',
        hasTrade: false,
        finalCapital: capital,
        cumulativeEarnings: totalEarnings,
      });
    }
  });

  // Streak from sorted logged trades
  const sortedTrades = [...trades].sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));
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
  let etaDate = sortedDates.length > 0 ? sortedDates[sortedDates.length - 1] : formatDateToISO(today);
  let targetReached = false;

  if (targetValue && reward && capitalUsagePercent) {
    const target = Number(targetValue);
    targetReached = targetType === 'capital' ? capital >= target : totalEarnings >= target;

    if (!targetReached) {
      let projectedCapital = capital;
      let projectedEarnings = totalEarnings;
      const capitalUsagePct = Number(capitalUsagePercent) / 100;
      const rewardPct = Number(reward) / 100;
      let projectedDaysCount = 0;

      const anchorDate = sortedDates.length > 0
        ? parseLocalDate(sortedDates[sortedDates.length - 1])
        : today;
      let projDate = getNextTradingDay(anchorDate > today ? anchorDate : today, []);

      while (projectedDaysCount < MAX_SIMULATION_DAYS && rewardPct > 0 && capitalUsagePct > 0) {
        if (!isTradingDay(projDate)) {
          projDate = getNextTradingDay(projDate, []);
          continue;
        }
        const used = projectedCapital * capitalUsagePct;
        const profit = used * rewardPct;
        projectedCapital += profit;
        projectedEarnings += profit;
        projectedDaysCount++;
        etaDate = formatDateToISO(projDate);

        if (targetType === 'capital' && projectedCapital >= target) break;
        if (targetType === 'earnings' && projectedEarnings >= target) break;

        projDate = getNextTradingDay(projDate, []);
      }

      projectedDays = tradingDays + projectedDaysCount;
    } else if (sortedTrades.length > 0) {
      etaDate = sortedTrades[sortedTrades.length - 1].date;
    }
  }

  return {
    rows,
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
  const sorted = [...trades].sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));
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

  // Max drawdown from peak equity
  let equity = Number(initialCapital) || 0;
  let peak = equity;
  let maxDrawdownPct = 0;

  for (const t of sorted) {
    equity += (Number(t.profit) || 0) - (Number(t.takeOut) || 0);
    if (equity > peak) peak = equity;
    if (peak > 0) {
      const dd = ((equity - peak) / peak) * 100; // negative or 0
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
 * Merge planned and actual rows for charts
 */
export const mergePlannedAndActual = (planned, actual) => {
  if (!planned || !actual) return [];

  const actualByDate = {};
  actual.rows.forEach((row) => {
    actualByDate[row.date] = row;
  });

  const mergedRows = planned.rows.map((p) => {
    const actualRow = actualByDate[p.date];
    return {
      ...p,
      plannedFinal: p.finalCapital,
      plannedProfit: p.profit,
      actualFinal: actualRow ? actualRow.finalCapital : null,
      actualProfit: actualRow ? actualRow.profit : null,
      actualCumulativeEarnings: actualRow ? actualRow.cumulativeEarnings : null,
    };
  });

  actual.rows.forEach((actualRow) => {
    if (!planned.rows.find((p) => p.date === actualRow.date)) {
      mergedRows.push({
        day: actualRow.day,
        date: actualRow.date,
        plannedFinal: null,
        plannedProfit: null,
        actualFinal: actualRow.finalCapital,
        actualProfit: actualRow.profit,
        actualCumulativeEarnings: actualRow.cumulativeEarnings,
      });
    }
  });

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
