/**
 * Date Utility Functions
 * Handles local calendar trading day calculations without UTC timezone drift
 */

/**
 * Parse a YYYY-MM-DD string (or Date) into a local midnight Date object.
 * Avoids `new Date('YYYY-MM-DD')` which parses as UTC midnight.
 * @param {string|Date} dateInput - Date string (YYYY-MM-DD) or Date
 * @returns {Date} Local Date at 00:00:00
 */
export const parseLocalDate = (dateInput) => {
  if (dateInput instanceof Date) {
    return new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate());
  }
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    const [y, m, d] = dateInput.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const parsed = new Date(dateInput);
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
};

/**
 * Format date to local ISO calendar string (YYYY-MM-DD)
 * Uses local calendar fields so dates never shift before 5:30 AM IST.
 * @param {Date|string} dateInput - Date to format
 * @returns {string} Formatted date string (YYYY-MM-DD)
 */
export const formatDateToISO = (dateInput) => {
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    return dateInput;
  }
  const date = dateInput instanceof Date ? dateInput : parseLocalDate(dateInput);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Check if a date is a trading day (not weekend or holiday)
 * @param {Date|string} dateInput - Date to check
 * @param {string[]} holidays - Array of holiday dates in ISO format (YYYY-MM-DD)
 * @returns {boolean} True if it's a trading day
 */
export const isTradingDay = (dateInput, holidays = []) => {
  const date = parseLocalDate(dateInput);
  const dayOfWeek = date.getDay();
  const isWeekend = dayOfWeek === 6 || dayOfWeek === 0; // Saturday or Sunday
  const dateStr = formatDateToISO(date);
  const isHoliday = holidays.includes(dateStr);

  return !isWeekend && !isHoliday;
};

/**
 * Get the next trading day from a given date
 * @param {Date|string} dateInput - Starting date
 * @param {string[]} holidays - Array of holiday dates in ISO format
 * @returns {Date} Next trading day (local Date)
 */
export const getNextTradingDay = (dateInput, holidays = []) => {
  const nextDate = parseLocalDate(dateInput);
  nextDate.setDate(nextDate.getDate() + 1);

  while (!isTradingDay(nextDate, holidays)) {
    nextDate.setDate(nextDate.getDate() + 1);
  }

  return nextDate;
};
