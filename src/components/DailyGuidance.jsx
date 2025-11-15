/**
 * Daily Guidance Component
 * Shows daily trading guidance after plan is generated
 */

import React from 'react';
import { formatCurrency } from '../utils/formatters';

export const DailyGuidance = ({ guidance }) => {
  if (!guidance) return null;

  return (
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-slate-700/50 shadow-2xl">
      <h2 className="text-lg sm:text-xl font-semibold text-slate-200 mb-4 sm:mb-6 flex items-center gap-2">
        <span className="w-1 h-6 bg-gradient-to-b from-yellow-400 to-orange-500 rounded-full"></span>
        Today's Trading Guidance
      </h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 p-3 sm:p-4 rounded-xl border border-white/10">
          <div className="text-xs text-slate-400 mb-1">Available Capital</div>
          <div className="text-xl sm:text-2xl font-bold text-white break-words">{formatCurrency(guidance.availableCapital)}</div>
        </div>
        
        <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 p-3 sm:p-4 rounded-xl border border-white/10">
          <div className="text-xs text-slate-400 mb-1">Suggested Capital to Use</div>
          <div className="text-xl sm:text-2xl font-bold text-white break-words">{formatCurrency(guidance.suggestedUsed)}</div>
          <div className="text-xs text-slate-400 mt-1">({guidance.capitalUsagePercent}% of available)</div>
        </div>
        
        <div className="bg-gradient-to-br from-red-500/20 to-red-600/20 p-3 sm:p-4 rounded-xl border border-white/10">
          <div className="text-xs text-slate-400 mb-1">Max Loss (Risk {guidance.riskPercent}%)</div>
          <div className="text-xl sm:text-2xl font-bold text-white break-words">{formatCurrency(guidance.maxLoss)}</div>
        </div>
        
        <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 p-3 sm:p-4 rounded-xl border border-white/10">
          <div className="text-xs text-slate-400 mb-1">Target Profit (Reward {guidance.rewardPercent}%)</div>
          <div className="text-xl sm:text-2xl font-bold text-white break-words">{formatCurrency(guidance.targetProfit)}</div>
        </div>
      </div>
    </div>
  );
};

