/**
 * Summary Component
 * Displays calculation summary statistics
 */

import React from 'react';
import { formatCurrency } from '../utils/formatters';

const StatCard = ({ label, value, icon, gradient }) => {
  return (
    <div className={`bg-gradient-to-br ${gradient} p-3 sm:p-4 md:p-6 rounded-xl border border-white/10 shadow-lg hover:scale-105 transition-transform duration-200`}>
      <div className="flex items-center justify-between mb-1 sm:mb-2">
        <span className="text-xs sm:text-sm font-medium text-white/80">{label}</span>
        <span className="text-lg sm:text-xl md:text-2xl">{icon}</span>
      </div>
      <div className="text-lg sm:text-xl md:text-2xl font-bold text-white break-words">{value}</div>
    </div>
  );
};

export const Summary = ({ result, targetType }) => {
  if (!result) return null;

  // Use projected days for comparison
  const plannedDays = result.planned.days;
  const projectedDays = result.actual.projectedDays;
  const daysDiff = projectedDays ? plannedDays - projectedDays : null;
  const isAhead = daysDiff !== null && daysDiff > 0;

  return (
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-slate-700/50 shadow-2xl">
      <h2 className="text-lg sm:text-xl font-semibold text-slate-200 mb-4 sm:mb-6 flex items-center gap-2">
        <span className="w-1 h-6 bg-gradient-to-b from-emerald-400 to-cyan-500 rounded-full"></span>
        Performance Summary
      </h2>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <StatCard
          label="Estimated Days"
          value={result.planned.days}
          icon="📅"
          gradient="from-blue-500/20 to-blue-600/20"
        />
        <StatCard
          label="Projected Days"
          value={result.actual.projectedDays || result.actual.days}
          icon="⏱️"
          gradient={isAhead ? "from-emerald-500/20 to-emerald-600/20" : "from-orange-500/20 to-orange-600/20"}
        />
        <StatCard
          label="Total Earnings"
          value={formatCurrency(result.actual.totalEarnings || 0)}
          icon="📈"
          gradient="from-yellow-500/20 to-yellow-600/20"
        />
        <StatCard
          label="Total Take Home"
          value={formatCurrency(result.actual.totalTakeHome || 0)}
          icon="💵"
          gradient="from-purple-500/20 to-purple-600/20"
        />
        <StatCard
          label="Current Streak"
          value={result.actual.streak || 0}
          icon="🔥"
          gradient="from-orange-500/20 to-red-600/20"
        />
        <StatCard
          label="Final Capital"
          value={formatCurrency(result.actual.finalCapital)}
          icon="💰"
          gradient="from-cyan-500/20 to-cyan-600/20"
        />
      </div>

      {daysDiff !== null && daysDiff !== 0 && (
        <div className={`mt-3 sm:mt-4 p-3 sm:p-4 rounded-lg ${isAhead ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-orange-500/10 border border-orange-500/20'}`}>
          <p className={`text-xs sm:text-sm font-medium ${isAhead ? 'text-emerald-400' : 'text-orange-400'}`}>
            {isAhead ? '🎉 Ahead of schedule!' : '⚠️ Behind schedule'} 
            <span className="ml-1 sm:ml-2">
              {Math.abs(daysDiff)} day{daysDiff !== 1 ? 's' : ''} {isAhead ? 'faster' : 'slower'} than estimated
            </span>
          </p>
        </div>
      )}
      {daysDiff === null && result.actual.rows.length > 0 && (
        <div className="mt-3 sm:mt-4 p-3 sm:p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <p className="text-xs sm:text-sm font-medium text-blue-400">
            📊 Target not yet reached. Keep trading!
          </p>
        </div>
      )}
    </div>
  );
};
