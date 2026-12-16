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

  const denom = target - initialBase;
  const rawPct =
    denom > 0
      ? ((currentValue - initialBase) / denom) * 100
      : currentValue >= target
      ? 100
      : 0;
  const progressPct = Math.max(0, Math.min(100, rawPct));
  const remaining = Math.max(0, target - currentValue);

  const plannedDays = result.planned.days;
  const projectedDays = result.actual.projectedDays;
  const daysDiff = projectedDays ? plannedDays - projectedDays : null;
  const isAhead = daysDiff !== null && daysDiff > 0;

  return (
    <div className="bento-card rounded-2xl p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-800 text-cyan-300 border border-slate-700/80">
              {isCapital ? 'Capital Target' : 'Earnings Target'}
            </span>
            <span className="text-xs text-slate-400">{plan.name}</span>

            {daysDiff !== null && daysDiff !== 0 && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                  isAhead
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                    : 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isAhead ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {Math.abs(daysDiff)}d {isAhead ? 'ahead' : 'behind'} schedule
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-3 mt-2 flex-wrap">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
              {formatCurrency(target)}
            </h2>
            <span className="text-xs sm:text-sm text-slate-400 tabular-nums">
              Current: <span className="text-slate-200 font-medium">{formatCurrency(currentValue)}</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onEditPlan}
          className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700/60 text-xs sm:text-sm font-medium transition-colors self-start cursor-pointer"
        >
          Edit Plan
        </button>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center gap-3 mb-2.5">
        <div className="flex-1 h-2.5 rounded-full bg-slate-950/80 border border-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
            style={{ width: `${progressPct.toFixed(1)}%` }}
          />
        </div>
        <span className="text-sm font-bold text-emerald-400 font-mono tabular-nums min-w-[44px] text-right">
          {progressPct.toFixed(0)}%
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span className="tabular-nums">
          {remaining <= 0 ? (
            <span className="text-emerald-400 font-semibold">Target Reached</span>
          ) : (
            <>
              <span className="font-semibold text-slate-200">{formatCurrency(remaining)}</span> to go
            </>
          )}
        </span>

        <div className="flex items-center gap-3 tabular-nums">
          <span>
            Est. <span className="text-slate-300 font-medium">{plannedDays}d</span>
            {projectedDays ? (
              <>
                {' · '}Proj. <span className="text-slate-300 font-medium">{projectedDays}d</span>
              </>
            ) : null}
          </span>
          {result.actual.etaDate && (
            <span>
              ETA <span className="text-slate-200 font-medium">{formatTradingDate(result.actual.etaDate)}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
