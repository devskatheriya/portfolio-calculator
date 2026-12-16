import React from 'react';
import { formatCurrency, formatSignedCurrency, formatTradingDate } from '../utils/formatters';

const StatCard = ({ label, value, sub, icon, accent = 'text-white' }) => (
  <div className="bento-subcard rounded-xl p-3 sm:p-4">
    <div className="flex items-center justify-between gap-2 mb-1.5">
      <span className="text-[11px] sm:text-xs font-medium text-slate-400 truncate">{label}</span>
      {icon && <span className="text-slate-500 shrink-0">{icon}</span>}
    </div>
    <div className={`text-lg sm:text-xl font-bold tabular-nums tracking-tight ${accent}`}>
      {value}
    </div>
    {sub && <div className="text-[11px] text-slate-500 mt-0.5 truncate">{sub}</div>}
  </div>
);

export const Summary = ({ plan, result, stats }) => {
  if (!result) return null;

  const target = Number(plan?.targetValue) || 0;
  const isCapital = plan?.targetType === 'capital';
  const currentValue = isCapital
    ? result.actual.finalCapital
    : result.actual.totalEarnings;
  const initialBase = isCapital ? Number(plan?.initialCapital) || 0 : 0;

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
      {/* Header */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap mb-4">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
            <span className="w-1 h-5 bg-emerald-400 rounded-full" />
            Performance Summary
          </h2>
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
              {Math.abs(daysDiff)}d {isAhead ? 'ahead' : 'behind'}
            </span>
          )}
        </div>
      </div>

      {/* Target Progress */}
      {plan && (
        <div className="bento-subcard rounded-xl p-3.5 sm:p-4 mb-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className="text-xl sm:text-2xl font-bold text-white tabular-nums tracking-tight">
                {formatCurrency(target)}
              </span>
              <span className="text-xs text-slate-400 tabular-nums">
                Current: <span className="text-slate-200 font-medium">{formatCurrency(currentValue)}</span>
              </span>
            </div>
            <span className="text-sm font-bold text-emerald-400 font-mono tabular-nums">
              {progressPct.toFixed(0)}%
            </span>
          </div>

          <div className="h-2 rounded-full bg-slate-950/90 border border-slate-800 overflow-hidden mb-2.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
              style={{ width: `${progressPct.toFixed(1)}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 tabular-nums">
            <span>
              {remaining <= 0 ? (
                <span className="text-emerald-400 font-semibold">Target Reached</span>
              ) : (
                <>
                  <span className="font-semibold text-slate-200">{formatCurrency(remaining)}</span> to go
                </>
              )}
            </span>
            {result.actual.etaDate && (
              <span>
                ETA <span className="text-slate-200 font-medium">{formatTradingDate(result.actual.etaDate)}</span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* Trading Quality Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 mb-2.5 sm:mb-3.5">
          <StatCard
            label="Win Rate"
            value={stats.totalTrades > 0 ? `${stats.winRate.toFixed(0)}%` : '—'}
            sub={`${stats.wins}W / ${stats.losses}L`}
            accent={stats.winRate >= 50 ? 'text-emerald-400' : 'text-amber-400'}
          />
          <StatCard
            label="Avg Win"
            value={stats.wins > 0 ? formatSignedCurrency(Math.abs(stats.avgWin)) : '—'}
            sub={`${stats.wins} winning day${stats.wins === 1 ? '' : 's'}`}
            accent="text-emerald-400"
          />
          <StatCard
            label="Avg Loss"
            value={stats.losses > 0 ? formatCurrency(stats.avgLoss) : '—'}
            sub={`${stats.losses} losing day${stats.losses === 1 ? '' : 's'}`}
            accent="text-red-400"
          />
          <StatCard
            label="Max Drawdown"
            value={stats.totalTrades > 0 ? `${stats.maxDrawdownPct.toFixed(1)}%` : '—'}
            sub="Peak-to-trough"
            accent={stats.maxDrawdownPct < 0 ? 'text-amber-400' : 'text-slate-300'}
          />
        </div>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
        <StatCard
          label="Estimated Days"
          value={plannedDays}
          icon={
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          }
        />
        <StatCard
          label="Projected Days"
          value={projectedDays || result.actual.days}
          accent={isAhead ? 'text-emerald-300' : 'text-amber-300'}
          icon={
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="9" />
              <path strokeLinecap="round" d="M12 7v5l3 2" />
            </svg>
          }
        />
        <StatCard
          label="Total Earnings"
          value={formatCurrency(result.actual.totalEarnings || 0)}
          accent={result.actual.totalEarnings >= 0 ? 'text-emerald-300' : 'text-red-300'}
          icon={
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-6 4 4 8-8" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 7h4v4" />
            </svg>
          }
        />
        <StatCard
          label="Total Take Home"
          value={formatCurrency(result.actual.totalTakeHome || 0)}
          icon={
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="2" y="6" width="20" height="12" rx="2" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
          }
        />
        <StatCard
          label="Current Streak"
          value={`${result.actual.streak || 0}d`}
          icon={
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
            </svg>
          }
        />
        <StatCard
          label="Final Capital"
          value={formatCurrency(result.actual.finalCapital)}
          accent="text-cyan-300"
          icon={
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
            </svg>
          }
        />
      </div>
    </div>
  );
};
