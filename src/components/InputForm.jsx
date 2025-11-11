/**
 * Input Form Component
 * Handles all user inputs for portfolio calculation
 */

import React from 'react';

const InputField = ({ label, value, onChange, type = 'number', icon }) => {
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
          placeholder={`Enter ${label.toLowerCase()}`}
        />
      </div>
    </div>
  );
};

export const InputForm = ({
  startDate,
  initialCapital,
  targetCapital,
  risk,
  reward,
  onStartDateChange,
  onInitialCapitalChange,
  onTargetCapitalChange,
  onRiskChange,
  onRewardChange,
  onCalculate,
}) => {
  return (
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-6 border border-slate-700/50 shadow-2xl">
      <h2 className="text-xl font-semibold text-slate-200 mb-6 flex items-center gap-2">
        <span className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full"></span>
        Portfolio Parameters
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        <InputField
          label="Start Date"
          value={startDate}
          onChange={onStartDateChange}
          type="date"
          icon="📅"
        />
        <InputField
          label="Initial Capital (₹)"
          value={initialCapital}
          onChange={onInitialCapitalChange}
          icon="💰"
        />
        <InputField
          label="Target Capital (₹)"
          value={targetCapital}
          onChange={onTargetCapitalChange}
          icon="🎯"
        />
        <InputField
          label="Risk %"
          value={risk}
          onChange={onRiskChange}
          icon="⚠️"
        />
        <InputField
          label="Reward %"
          value={reward}
          onChange={onRewardChange}
          icon="📈"
        />
      </div>

      <button
        onClick={onCalculate}
        className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold rounded-lg shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2"
      >
        <span>Calculate Portfolio</span>
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </button>
    </div>
  );
};
