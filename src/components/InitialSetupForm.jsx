/**
 * Initial Setup Form Component
 * First-time setup for portfolio parameters
 */

import React from 'react';

const InputField = ({ label, value, onChange, type = 'number', icon, placeholder, min, max, step }) => {
  return (
    <div className="group">
      <label className="block text-sm font-medium text-slate-300 mb-2 group-focus-within:text-cyan-400 transition-colors">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-400 transition-colors">
            {icon}
          </div>
        )}
        <input
          type={type}
          className={`
            w-full px-4 py-3 rounded-lg
            bg-slate-800/50 backdrop-blur-sm
            border border-slate-700/50
            text-white placeholder-slate-500
            focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50
            transition-all duration-200
            hover:border-slate-600
            ${icon ? 'pl-10' : ''}
          `}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
        />
      </div>
    </div>
  );
};

export const InitialSetupForm = ({
  startDate,
  targetType,
  targetValue,
  initialCapital,
  risk,
  reward,
  capitalUsagePercent,
  onStartDateChange,
  onTargetTypeChange,
  onTargetValueChange,
  onInitialCapitalChange,
  onRiskChange,
  onRewardChange,
  onCapitalUsagePercentChange,
  onGeneratePlan,
}) => {
  return (
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-slate-700/50 shadow-2xl">
      <h2 className="text-lg sm:text-xl font-semibold text-slate-200 mb-4 sm:mb-6 flex items-center gap-2">
        <span className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full"></span>
        Portfolio Setup
      </h2>
      
      <div className="space-y-4 sm:space-y-6">
        {/* Start Date */}
        <InputField
          label="Start Date"
          value={startDate}
          onChange={onStartDateChange}
          type="date"
          icon="📅"
        />

        {/* Initial Capital */}
        <InputField
          label="Initial Capital (₹)"
          value={initialCapital}
          onChange={onInitialCapitalChange}
          icon="💰"
          placeholder="Enter initial capital"
        />

        {/* Target Type Selection */}
        <div className="group">
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Target Type
          </label>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="targetType"
                value="capital"
                checked={targetType === 'capital'}
                onChange={(e) => onTargetTypeChange(e.target.value)}
                className="w-4 h-4 text-cyan-500 bg-slate-800 border-slate-700 focus:ring-cyan-500"
              />
              <span className="text-slate-300 text-sm sm:text-base">Target Capital</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="targetType"
                value="earnings"
                checked={targetType === 'earnings'}
                onChange={(e) => onTargetTypeChange(e.target.value)}
                className="w-4 h-4 text-cyan-500 bg-slate-800 border-slate-700 focus:ring-cyan-500"
              />
              <span className="text-slate-300 text-sm sm:text-base">Target Earnings</span>
            </label>
          </div>
        </div>

        {/* Target Value */}
        <InputField
          label={targetType === 'capital' ? 'Target Capital (₹)' : 'Target Earnings (₹)'}
          value={targetValue}
          onChange={onTargetValueChange}
          icon="🎯"
          placeholder={`Enter target ${targetType === 'capital' ? 'capital' : 'earnings'}`}
        />

        {/* Risk and Reward */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputField
            label="Risk %"
            value={risk}
            onChange={onRiskChange}
            icon="⚠️"
            placeholder="e.g., 2"
            min="0"
            max="100"
            step="0.1"
          />
          <InputField
            label="Reward %"
            value={reward}
            onChange={onRewardChange}
            icon="📈"
            placeholder="e.g., 5"
            min="0"
            max="100"
            step="0.1"
          />
        </div>

        {/* Capital Usage Percentage */}
        <InputField
          label="Capital Usage % per Day"
          value={capitalUsagePercent}
          onChange={onCapitalUsagePercentChange}
          icon="💼"
          placeholder="e.g., 50"
          min="1"
          max="100"
          step="1"
        />
        <p className="text-xs text-slate-400 -mt-4">
          Percentage of available capital to use for each trade (default: 50%)
        </p>

        {/* Generate Plan Button */}
        <button
          onClick={onGeneratePlan}
          className="w-full px-8 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold rounded-lg shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2"
        >
          <span>Generate Plan</span>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
      </div>
    </div>
  );
};

