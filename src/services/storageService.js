/**
 * Storage Service
 * Handles all localStorage operations for the application
 */

const STORAGE_KEY = 'tradingData';

/**
 * Get trading data from localStorage
 * @returns {Object} Trading data object with startDate and trades array
 */
export const getTradingData = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : { startDate: '', trades: [] };
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return { startDate: '', trades: [] };
  }
};

/**
 * Save trading data to localStorage
 * @param {Object} data - Trading data object to save
 */
export const saveTradingData = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

const FORM_DATA_KEY = 'portfolioFormData';

/**
 * Get form data from localStorage
 * @returns {Object} Form data with initialCapital, targetCapital, risk, reward
 */
export const getFormData = () => {
  try {
    const data = localStorage.getItem(FORM_DATA_KEY);
    return data ? JSON.parse(data) : { initialCapital: '', targetCapital: '', risk: '', reward: '' };
  } catch (error) {
    console.error('Error reading form data from localStorage:', error);
    return { initialCapital: '', targetCapital: '', risk: '', reward: '' };
  }
};

/**
 * Save form data to localStorage
 * @param {Object} formData - Form data object to save
 */
export const saveFormData = (formData) => {
  try {
    localStorage.setItem(FORM_DATA_KEY, JSON.stringify(formData));
  } catch (error) {
    console.error('Error saving form data to localStorage:', error);
  }
};

/**
 * Clear all application data from localStorage
 */
export const clearAllData = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(FORM_DATA_KEY);
  } catch (error) {
    console.error('Error clearing localStorage:', error);
  }
};

