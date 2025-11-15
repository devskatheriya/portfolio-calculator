/**
 * Portfolio Calculator Hook - Redesigned
 * Contains all business logic for portfolio calculation and trading journal
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { getTradingData, saveTradingData, getFormData, saveFormData, clearAllData } from '../services/storageService';
import { getNextTradingDay, formatDateToISO, isTradingDay } from '../utils/dateUtils';
import { MAX_SIMULATION_DAYS } from '../constants';

/**
 * Custom hook for portfolio calculation logic
 * @returns {Object} Portfolio calculator state and methods
 */
export const usePortfolioCalculator = () => {
  const [data, setData] = useState(() => getTradingData());
  const formDataFromStorage = getFormData();
  
  // Portfolio parameters
  const [startDate, setStartDate] = useState(formDataFromStorage.startDate || '');
  const [targetType, setTargetType] = useState(formDataFromStorage.targetType || 'capital'); // 'capital' or 'earnings'
  const [targetValue, setTargetValue] = useState(formDataFromStorage.targetValue || '');
  const [initialCapital, setInitialCapital] = useState(formDataFromStorage.initialCapital || '');
  const [risk, setRisk] = useState(formDataFromStorage.risk || '');
  const [reward, setReward] = useState(formDataFromStorage.reward || '');
  const [capitalUsagePercent, setCapitalUsagePercent] = useState(formDataFromStorage.capitalUsagePercent || '50');
  
  // Multiple targets
  const [targets, setTargets] = useState(formDataFromStorage.targets || []);
  
  // Plan generation state
  const [planGenerated, setPlanGenerated] = useState(formDataFromStorage.planGenerated || false);
  const [result, setResult] = useState(null);
  
  // Log trade modal state
  const [showLogTradeModal, setShowLogTradeModal] = useState(false);
  
  const isCalculatingRef = useRef(false);
  const resultRef = useRef(null);
  
  // Keep resultRef in sync with result
  useEffect(() => {
    resultRef.current = result;
  }, [result]);

  /**
   * Save data to state and localStorage
   */
  const updateData = useCallback((newData) => {
    setData(newData);
    saveTradingData(newData);
  }, []);

  /**
   * Save form data to localStorage whenever it changes
   */
  useEffect(() => {
    saveFormData({ 
      startDate, 
      targetType, 
      targetValue, 
      initialCapital, 
      risk, 
      reward, 
      capitalUsagePercent,
      targets,
      planGenerated
    });
  }, [startDate, targetType, targetValue, initialCapital, risk, reward, capitalUsagePercent, targets, planGenerated]);

  /**
   * Reset all application data
   */
  const resetApp = useCallback(() => {
    if (window.confirm('Are you sure you want to reset all data? This will restart the app as fresh.')) {
      clearAllData();
      setData({ trades: [] });
      setStartDate('');
      setTargetType('capital');
      setTargetValue('');
      setInitialCapital('');
      setRisk('');
      setReward('');
      setCapitalUsagePercent('50');
      setTargets([]);
      setPlanGenerated(false);
      setResult(null);
      isCalculatingRef.current = false;
    }
  }, []);

  /**
   * Add a new target
   */
  const addTarget = useCallback((target) => {
    setTargets(prev => [...prev, target]);
  }, []);

  /**
   * Remove a target
   */
  const removeTarget = useCallback((index) => {
    setTargets(prev => prev.filter((_, i) => i !== index));
  }, []);

  /**
   * Calculate current streak (consecutive profitable days)
   */
  const calculateStreak = useCallback((trades) => {
    if (!trades || trades.length === 0) return 0;
    
    let streak = 0;
    for (let i = trades.length - 1; i >= 0; i--) {
      if (trades[i].profit > 0) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }, []);

  /**
   * Calculate cumulative earnings
   */
  const calculateCumulativeEarnings = useCallback((trades) => {
    if (!trades || trades.length === 0) return 0;
    return trades.reduce((sum, trade) => sum + (trade.profit || 0), 0);
  }, []);

  /**
   * Get current available capital from logged trades
   */
  const getCurrentCapital = useCallback(() => {
    const trades = data.trades || [];
    if (trades.length === 0) return Number(initialCapital) || 0;
    
    let capital = Number(initialCapital) || 0;
    trades.forEach(trade => {
      const profit = Number(trade.profit) || 0;
      const takeOut = Number(trade.takeOut) || 0;
      capital += profit - takeOut;
    });
    return capital;
  }, [data.trades, initialCapital]);

  /**
   * Simulate planned trading based on parameters
   */
  const simulatePlanned = useCallback(() => {
    if (!startDate || !initialCapital || !targetValue || !reward) {
      return null;
    }

    const start = new Date(startDate);
    if (isNaN(start.getTime())) {
      return null;
    }

    const rewardPct = Number(reward) / 100;
    const capitalUsagePct = Number(capitalUsagePercent) / 100;
    const initial = Number(initialCapital);
    const target = Number(targetValue);

    if (isNaN(rewardPct) || isNaN(initial) || initial <= 0 || target <= 0) {
      return null;
    }

    const rows = [];
    let capital = initial;
    let currentDate = new Date(start);
    let day = 0;
    let totalEarnings = 0;

    // Determine stopping condition
    const shouldStop = () => {
      if (targetType === 'capital') {
        return capital >= target;
      } else {
        return totalEarnings >= target;
      }
    };

    while (!shouldStop() && day < MAX_SIMULATION_DAYS) {
      if (!isTradingDay(currentDate)) {
        currentDate = getNextTradingDay(currentDate, []);
        continue;
      }

      const dateStr = formatDateToISO(currentDate);
      const used = capital * capitalUsagePct;
      const profit = used * rewardPct;
      const takeOut = 0; // No take out in planned
      
      capital += profit - takeOut;
      totalEarnings += profit;

      rows.push({
        day: day + 1,
        date: dateStr,
        used,
        profit,
        takeOut,
        finalCapital: capital,
        cumulativeEarnings: totalEarnings,
      });

      currentDate = getNextTradingDay(currentDate, []);
      day++;
    }

    return { rows, finalCapital: capital, days: day, totalEarnings };
  }, [startDate, initialCapital, targetValue, targetType, reward, capitalUsagePercent]);

  /**
   * Calculate actual results from logged trades
   * Handles no-trade days by keeping capital the same
   */
  const calculateActual = useCallback(() => {
    if (!startDate || !initialCapital) {
      return null;
    }

    const trades = data.trades || [];
    const start = new Date(startDate);
    if (isNaN(start.getTime())) {
      return null;
    }

    // Create a map of trades by date for quick lookup
    const tradesByDate = {};
    trades.forEach(trade => {
      tradesByDate[trade.date] = trade;
    });

    const rows = [];
    let capital = Number(initialCapital);
    let totalEarnings = 0;
    let totalTakeHome = 0;
    let currentDate = new Date(start);
    let day = 0;
    let tradingDays = 0; // Count only days with trades

    // Generate rows for all trading days from start date to today or last trade date
    const lastTradeDate = trades.length > 0 
      ? new Date(Math.max(...trades.map(t => new Date(t.date).getTime())))
      : new Date();
    
    const today = new Date();
    const endDate = today > lastTradeDate ? today : lastTradeDate;

    while (currentDate <= endDate && day < MAX_SIMULATION_DAYS) {
      if (!isTradingDay(currentDate)) {
        currentDate = getNextTradingDay(currentDate, []);
        continue;
      }

      const dateStr = formatDateToISO(currentDate);
      const trade = tradesByDate[dateStr];
      day++;

      if (trade) {
        // Trade exists for this date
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
          finalCapital: capital,
          cumulativeEarnings: totalEarnings,
        });
      } else {
        // No trade for this date - capital stays the same
        rows.push({
          day,
          date: dateStr,
          used: 0,
          profit: 0,
          takeOut: 0,
          finalCapital: capital,
          cumulativeEarnings: totalEarnings,
        });
      }

      currentDate = getNextTradingDay(currentDate, []);
    }

    // Calculate projected days to reach target by simulating forward from current state
    // Use the same logic as planned: capital usage %, reward %, etc.
    let projectedDays = tradingDays; // Start with logged days
    
    if (tradingDays > 0 && targetValue && reward && capitalUsagePercent) {
      const targetCapital = targetType === 'capital' ? Number(targetValue) : null;
      const targetEarnings = targetType === 'earnings' ? Number(targetValue) : null;
      
      // Check if already reached target
      let targetReached = false;
      if (targetType === 'capital' && capital >= targetCapital) {
        targetReached = true;
      } else if (targetType === 'earnings' && totalEarnings >= targetEarnings) {
        targetReached = true;
      }
      
      if (!targetReached) {
        // Simulate forward from current state using same rules as planned
        let projectedCapital = capital;
        let projectedEarnings = totalEarnings;
        const capitalUsagePct = Number(capitalUsagePercent) / 100;
        const rewardPct = Number(reward) / 100;
        let projectedDaysCount = 0;
        
        // Start from the day after last logged trade
        let currentDate = new Date(start);
        // Move to the day after last logged trade
        if (rows.length > 0) {
          const lastRowDate = new Date(rows[rows.length - 1].date);
          currentDate = getNextTradingDay(lastRowDate, []);
        }
        
        // Simulate until target is reached
        while (projectedDaysCount < MAX_SIMULATION_DAYS) {
          if (!isTradingDay(currentDate)) {
            currentDate = getNextTradingDay(currentDate, []);
            continue;
          }
          
          // Use same logic as planned: capital usage % and reward %
          const used = projectedCapital * capitalUsagePct;
          const profit = used * rewardPct;
          const takeOut = 0; // No take out in projection
          
          projectedCapital += profit - takeOut;
          projectedEarnings += profit;
          projectedDaysCount++;
          
          // Check if target reached
          if (targetType === 'capital' && projectedCapital >= targetCapital) {
            break;
          } else if (targetType === 'earnings' && projectedEarnings >= targetEarnings) {
            break;
          }
          
          currentDate = getNextTradingDay(currentDate, []);
        }
        
        projectedDays = tradingDays + projectedDaysCount;
      }
    }

    return { 
      rows, 
      finalCapital: capital, 
      days: tradingDays, // Only count days with actual trades
      projectedDays, // Projected total days to reach target
      totalEarnings, 
      totalTakeHome,
      streak: calculateStreak(trades),
    };
  }, [data.trades, initialCapital, startDate, targetType, targetValue, calculateStreak]);

  /**
   * Generate plan
   */
  const generatePlan = useCallback(() => {
    if (!startDate || !initialCapital || !targetValue || !reward) {
      alert('Please fill all required fields');
      return;
    }

    const planned = simulatePlanned();
    if (!planned) {
      alert('Invalid parameters. Please check your inputs.');
      return;
    }

    setPlanGenerated(true);
    calculate();
  }, [startDate, initialCapital, targetValue, reward, simulatePlanned]);

  /**
   * Calculate planned vs actual results
   */
  const calculate = useCallback(() => {
    if (isCalculatingRef.current) {
      return;
    }

    if (!startDate || !initialCapital) {
      setResult(null);
      return;
    }

    isCalculatingRef.current = true;

    try {
      const planned = simulatePlanned();
      const actual = calculateActual();

      if (!planned || !actual) {
        setResult(null);
        return;
      }

      // Merge rows for comparison by matching dates
      const actualByDate = {};
      actual.rows.forEach(row => {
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

      // Also add actual rows that don't exist in planned (future dates)
      actual.rows.forEach(actualRow => {
        if (!planned.rows.find(p => p.date === actualRow.date)) {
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

      // Sort merged rows by date
      mergedRows.sort((a, b) => new Date(a.date) - new Date(b.date));

      setResult({ planned, actual, mergedRows });
    } catch (error) {
      console.error('Error in calculate:', error);
      setResult(null);
    } finally {
      isCalculatingRef.current = false;
    }
  }, [startDate, initialCapital, simulatePlanned, calculateActual]);

  /**
   * Log a new trade or update existing trade for the same date
   */
  const logTrade = useCallback((tradeData) => {
    const trades = [...(data.trades || [])];
    
    // Check if trade for this date already exists
    const existingIndex = trades.findIndex(t => t.date === tradeData.date);
    
    const tradeEntry = {
      date: tradeData.date,
      used: Number(tradeData.used) || 0,
      profit: Number(tradeData.profit) || 0,
      takeOut: Number(tradeData.takeOut) || 0,
    };

    if (existingIndex >= 0) {
      // Update existing trade
      trades[existingIndex] = tradeEntry;
    } else {
      // Add new trade
      trades.push(tradeEntry);
    }

    // Sort by date
    trades.sort((a, b) => new Date(a.date) - new Date(b.date));

    updateData({ ...data, trades });
    setShowLogTradeModal(false);
  }, [data, updateData]);

  /**
   * Get daily trading guidance for today
   */
  const getDailyGuidance = useCallback(() => {
    if (!planGenerated) return null;

    const currentCapital = getCurrentCapital();
    const capitalUsagePct = Number(capitalUsagePercent) / 100;
    const riskPct = Number(risk) / 100;
    const rewardPct = Number(reward) / 100;

    const availableCapital = currentCapital;
    const suggestedUsed = availableCapital * capitalUsagePct;
    const maxLoss = suggestedUsed * riskPct;
    const targetProfit = suggestedUsed * rewardPct;

    return {
      availableCapital,
      suggestedUsed,
      maxLoss,
      targetProfit,
      capitalUsagePercent: Number(capitalUsagePercent),
      riskPercent: Number(risk),
      rewardPercent: Number(reward),
    };
  }, [planGenerated, capitalUsagePercent, risk, reward, getCurrentCapital]);

  // Recalculate when trades change
  useEffect(() => {
    if (planGenerated) {
      calculate();
    }
  }, [data.trades, planGenerated, calculate]);

  return {
    // State
    startDate,
    targetType,
    targetValue,
    initialCapital,
    risk,
    reward,
    capitalUsagePercent,
    targets,
    planGenerated,
    result,
    showLogTradeModal,
    trades: data.trades || [],
    
    // Setters
    setStartDate,
    setTargetType,
    setTargetValue,
    setInitialCapital,
    setRisk,
    setReward,
    setCapitalUsagePercent,
    setTargets,
    setShowLogTradeModal,
    
    // Methods
    updateData,
    resetApp,
    generatePlan,
    calculate,
    logTrade,
    addTarget,
    removeTarget,
    getDailyGuidance,
  };
};
