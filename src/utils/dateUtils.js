/**
 * Date Utility Functions
 * Handles trading day calculations and date manipulations
 */

/**
 * Check if a date is a trading day (not weekend or holiday)
 * @param {Date} date - Date to check
 * @param {string[]} holidays - Array of holiday dates in ISO format (YYYY-MM-DD)
 * @returns {boolean} True if it's a trading day
 */
export const isTradingDay = (date, holidays = []) => {
  const dayOfWeek = date.getDay();
  const isWeekend = dayOfWeek === 6 || dayOfWeek === 0; // Saturday or Sunday
  const dateStr = date.toISOString().split('T')[0];
  const isHoliday = holidays.includes(dateStr);
  
  return !isWeekend && !isHoliday;
};

/**
 * Get the next trading day from a given date
 * @param {Date} date - Starting date
 * @param {string[]} holidays - Array of holiday dates in ISO format
 * @returns {Date} Next trading day
 */
export const getNextTradingDay = (date, holidays = []) => {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + 1);
  
  while (!isTradingDay(nextDate, holidays)) {
    nextDate.setDate(nextDate.getDate() + 1);
  }
  
  return nextDate;
};

/**
 * Format date to ISO string (YYYY-MM-DD)
 * @param {Date} date - Date to format
 * @returns {string} Formatted date string
 */
export const formatDateToISO = (date) => {
  return date.toISOString().split('T')[0];
};

