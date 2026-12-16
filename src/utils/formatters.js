/**
 * Formatting Utility Functions
 * Handles number and currency formatting
 */

/**
 * Format a number as Indian Rupee currency
 * @param {number|string} value - Value to format
 * @returns {string} Formatted currency string (e.g., "₹1,23,456")
 */
export const formatCurrency = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return '₹0';
  const isNegative = num < 0;
  const absFormatted = Math.floor(Math.abs(num)).toLocaleString('en-IN');
  return isNegative ? `-₹${absFormatted}` : `₹${absFormatted}`;
};

/**
 * Format a number as signed Indian Rupee currency (e.g., "+₹1,234" or "-₹1,234")
 * @param {number|string} value - Value to format
 * @returns {string} Signed formatted currency string
 */
export const formatSignedCurrency = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num === 0) return '₹0';
  const absFormatted = Math.floor(Math.abs(num)).toLocaleString('en-IN');
  return num > 0 ? `+₹${absFormatted}` : `-₹${absFormatted}`;
};

/**
 * Format a number with Indian locale
 * @param {number|string} value - Value to format
 * @returns {string} Formatted number string
 */
export const formatNumber = (value) => {
  return Math.floor(Number(value)).toLocaleString('en-IN');
};

import { parseLocalDate } from './dateUtils';

/**
 * Format date for Trading Journal: "Thu, 06 Nov 25"
 * @param {string} dateStr - Date string in ISO format (YYYY-MM-DD)
 * @returns {string} Formatted date string
 */
export const formatTradingDate = (dateStr) => {
  if (!dateStr) return '';
  const date = parseLocalDate(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'short' });
  const day = date.getDate().toString().padStart(2, '0');
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  const year = date.getFullYear().toString().slice(-2);
  return `${dayOfWeek}, ${day} ${month} ${year}`;
};

