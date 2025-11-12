/**
 * Portfolio Calculator Hook
 * Contains all business logic for portfolio simulation and calculations
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { getTradingData, saveTradingData, getFormData, saveFormData, clearAllData } from '../services/storageService';
import { getNextTradingDay, formatDateToISO } from '../utils/dateUtils';
import { DEFAULT_CAPITAL_USAGE_PERCENTAGE, MAX_SIMULATION_DAYS } from '../constants';

/**
 * Custom hook for portfolio calculation logic
 * @returns {Object} Portfolio calculator state and methods
 */
export const usePortfolioCalculator = () => {
  const [data, setData] = useState(() => getTradingData());
  const formDataFromStorage = getFormData();
  const [initialCapital, setInitialCapital] = useState(formDataFromStorage.initialCapital || '');
  const [targetCapital, setTargetCapital] = useState(formDataFromStorage.targetCapital || '');
  const [risk, setRisk] = useState(formDataFromStorage.risk || '');
  const [reward, setReward] = useState(formDataFromStorage.reward || '');
  const [result, setResult] = useState(null);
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
    saveFormData({ initialCapital, targetCapital, risk, reward });
  }, [initialCapital, targetCapital, risk, reward]);

  /**
   * Reset all application data
   */
  const resetApp = useCallback(() => {
    if (window.confirm('Are you sure you want to reset all data? This will restart the app as fresh.')) {
      clearAllData();
      setData({ startDate: '', trades: [] });
      setInitialCapital('');
      setTargetCapital('');
      setRisk('');
      setReward('');
      setResult(null);
      isCalculatingRef.current = false;
    }
  }, []);

  /**
   * Simulate trading based on parameters
   * @param {Array} customTrades - Array of custom trade objects
   * @returns {Object} Simulation result with rows, finalCapital, days, and totalTake
   */
  const simulate = useCallback((customTrades = []) => {
    if (!data.startDate || !initialCapital || !targetCapital || !reward) {
      return null;
    }

    const startDate = new Date(data.startDate);
    if (isNaN(startDate.getTime())) {
      return null;
    }

    const rewardPct = Number(reward) / 100;
    const target = Number(targetCapital);
    const initial = Number(initialCapital);

    if (isNaN(rewardPct) || isNaN(target) || isNaN(initial) || initial <= 0 || target <= 0) {
      return null;
    }

    const rows = [];
    let capital = initial;
    let currentDate = startDate;
    let day = 0;
    let totalTake = 0;

    while (capital < target && day < MAX_SIMULATION_DAYS) {
      const dateStr = formatDateToISO(currentDate);
      const manualTrade = customTrades.find((t) => t.date === dateStr);
      
      const used = manualTrade ? manualTrade.used : capital * DEFAULT_CAPITAL_USAGE_PERCENTAGE;
      const profit = manualTrade ? manualTrade.profit : used * rewardPct;
      const takeOut = manualTrade ? manualTrade.takeOut || 0 : 0;
      
      capital += profit - takeOut;
      totalTake += takeOut;

      rows.push({
        day: day + 1,
        date: dateStr,
        used,
        profit,
        takeOut,
        final: capital,
      });

      currentDate = getNextTradingDay(currentDate, []);
      day++;
    }

    return { rows, finalCapital: capital, days: day, totalTake };
  }, [data.startDate, initialCapital, targetCapital, reward]);

  /**
   * Calculate planned vs actual results
   * @param {boolean} skipPlanned - Whether to skip recalculating planned results
   */
  const calculate = useCallback((skipPlanned = false) => {
    if (isCalculatingRef.current) {
      return;
    }

    if (!data.startDate || !initialCapital || !targetCapital || !reward) {
      setResult(null);
      return;
    }

    isCalculatingRef.current = true;

    try {
      // Use ref to access current result without including it in dependencies
      const currentResult = resultRef.current;
      const planned = skipPlanned && currentResult ? currentResult.planned : simulate([]);
      const actual = simulate(data.trades || []);

      if (!planned || !actual) {
        setResult(null);
        return;
      }

      const mergedRows = planned.rows.map((p, i) => ({
        ...p,
        plannedFinal: p.final,
        actualFinal: actual.rows[i] ? actual.rows[i].final : p.final,
      }));

      setResult({ planned, actual, mergedRows });
    } catch (error) {
      console.error('Error in calculate:', error);
      setResult(null);
    } finally {
      isCalculatingRef.current = false;
    }
  }, [data.startDate, data.trades, initialCapital, targetCapital, reward, simulate]);

  /**
   * Handle cell edit in trading table
   * @param {number} index - Row index
   * @param {string} field - Field name (used, profit, takeOut)
   * @param {string} value - New value
   */
  const handleCellEdit = useCallback((index, field, value) => {
    if (!result) return;

    const updatedTrades = [...data.trades];
    const row = result.actual.rows[index];
    
    const tradeData = {
      date: row.date,
      used: field === 'used' ? Number(value) : row.used,
      profit: field === 'profit' ? Number(value) : row.profit,
      takeOut: field === 'takeOut' ? Number(value) : row.takeOut,
    };

    updatedTrades[index] = tradeData;

    // Recalculate all future rows based on 50% rule after this update
    // For the edited row: capital = previousCapital + profit - takeOut
    // row.final already includes: previousCapital + row.profit - row.takeOut
    // So we need to: subtract old profit, add back old takeOut, add new profit, subtract new takeOut
    let capital = row.final - row.profit + row.takeOut + tradeData.profit - tradeData.takeOut;
    const rewardPct = Number(reward) / 100;

    for (let i = index + 1; i < result.actual.rows.length; i++) {
      // Get existing trade data to preserve manually entered takeOut values
      const existingTrade = updatedTrades[i] || result.actual.rows[i];
      const newUsed = capital * DEFAULT_CAPITAL_USAGE_PERCENTAGE;
      const newProfit = newUsed * rewardPct;
      // Use this row's own takeOut value (preserve manually entered, or 0)
      const takeOut = existingTrade.takeOut || 0;
      capital += newProfit - takeOut;
      
      updatedTrades[i] = {
        date: result.actual.rows[i].date,
        used: newUsed,
        profit: newProfit,
        takeOut: takeOut, // Each row keeps its own takeOut value
      };
    }

    updateData({ ...data, trades: updatedTrades });
  }, [data, result, reward, updateData]);

  // Recalculate when relevant fields change, but prevent infinite loops
  useEffect(() => {
    if (data.startDate && initialCapital && targetCapital && reward) {
      // Use a timeout to debounce rapid changes
      const timeoutId = setTimeout(() => {
        calculate();
      }, 100);
      
      return () => clearTimeout(timeoutId);
    } else {
      setResult(null);
    }
  }, [data.startDate, data.trades, initialCapital, targetCapital, reward, calculate]);

  return {
    // State
    data,
    initialCapital,
    targetCapital,
    risk,
    reward,
    result,
    
    // Setters
    setInitialCapital,
    setTargetCapital,
    setRisk,
    setReward,
    
    // Methods
    updateData,
    resetApp,
    calculate,
    handleCellEdit,
  };
};

