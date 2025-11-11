/**
 * Summary Component
 * Displays calculation summary statistics
 */

import React from 'react';
import { formatCurrency } from '../utils/formatters';

const StatCard = ({ label, value, icon, gradient }) => {
  return (
    <div className={`bg-gradient-to-br ${gradient} p-6 rounded-xl border border-white/10 shadow-lg hover:scale-105 transition-transform duration-200`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-white/80">{label}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
    </div>
  );
};

export const Summary = ({ result }) => {
  if (!result) return null;

  const daysDiff = result.planned.days - result.actual.days;
  const isAhead = daysDiff > 0;

  return (
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-6 border border-slate-700/50 shadow-2xl">
      <h2 className="text-xl font-semibold text-slate-200 mb-6 flex items-center gap-2">
        <span className="w-1 h-6 bg-gradient-to-b from-emerald-400 to-cyan-500 rounded-full"></span>
        Performance Summary
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Estimated Days"
          value={result.planned.days}
          icon="📅"
          gradient="from-blue-500/20 to-blue-600/20"
        />
        <StatCard
          label="Actual Days"
          value={result.actual.days}
          icon="⏱️"
          gradient={isAhead ? "from-emerald-500/20 to-emerald-600/20" : "from-orange-500/20 to-orange-600/20"}
        />
        <StatCard
          label="Total Take Home"
          value={formatCurrency(result.actual.totalTake)}
          icon="💵"
          gradient="from-purple-500/20 to-purple-600/20"
        />
        <StatCard
          label="Final Capital"
          value={formatCurrency(result.actual.finalCapital)}
          icon="💰"
          gradient="from-cyan-500/20 to-cyan-600/20"
        />
      </div>

      {daysDiff !== 0 && (
        <div className={`mt-4 p-4 rounded-lg ${isAhead ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-orange-500/10 border border-orange-500/20'}`}>
          <p className={`text-sm font-medium ${isAhead ? 'text-emerald-400' : 'text-orange-400'}`}>
            {isAhead ? '🎉 Ahead of schedule!' : '⚠️ Behind schedule'} 
            <span className="ml-2">
              {Math.abs(daysDiff)} day{daysDiff !== 1 ? 's' : ''} {isAhead ? 'faster' : 'slower'} than estimated
            </span>
          </p>
        </div>
      )}
    </div>
  );
};
