import React from 'react';
import { formatCurrency, formatTradingDate } from '../utils/formatters';

export const PlanProgressCard = ({ plan, result, onEditPlan }) => {
  if (!plan || !result) return null;

  const target = Number(plan.targetValue) || 0;
  const isCapital = plan.targetType === 'capital';
  const currentValue = isCapital
    ? result.actual.finalCapital
    : result.actual.totalEarnings;
  const initialBase = isCapital ? Number(plan.initialCapital) || 0 : 0;

  // Progress % from start toward target
  const denom = target - initialBase;
  const rawPct = denom > 0 ? ((currentValue - initialBase) / denom) * 100 : (currentValue >= target ? 100 : 0);
  const progressPct = Math.max(0, Math.min(100, rawPct));
  const remaining = Math.max(0, target - currentValue);

  return (
    <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-slate-700/60 shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              {isCapital ? 'Capital Target' : 'Earnings Target'}
            </span>
            <span className="text-xs text-slate-400">{plan.name}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
            Target {formatCurrency(target)}
          </h2>
        </div>

        <button
          type="button"
          onClick={onEditPlan}
          className="px-4 py-2 rounded-lg bg-slate-700/70 hover:bg-slate-600 text-slate-100 border border-slate-600/80 text-sm font-semibold transition-colors self-start sm:self-auto"
        >
          Edit Plan
        </button>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center gap-3 mb-2">
        <div className="flex-1 h-3.5 rounded-full bg-slate-900/80 border border-slate-700/60 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-500 transition-all duration-500"
            style={{ width: `${progressPct.toFixed(1)}%` }}
          />
        </div>
        <span className="text-sm font-bold text-emerald-400 font-mono min-w-[48px] text-right">
          {progressPct.toFixed(0)}%
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-300">
        <span>
          {remaining <= 0 ? (
            <span className="text-emerald-400 font-semibold">Target Reached! 🎉</span>
          ) : (
            <>
              <span className="font-semibold text-white">{formatCurrency(remaining)}</span> to go
            </>
          )}
        </span>
        {result.actual.etaDate && (
          <span className="text-slate-400">
            ETA <span className="text-slate-200 font-medium">{formatTradingDate(result.actual.etaDate)}</span>
          </span>
        )}
      </div>
    </div>
  );
};
