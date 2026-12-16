import React from 'react';
import { formatCurrency, formatSignedCurrency } from '../utils/formatters';

export const TradingStatsStrip = ({ stats }) => {
  if (!stats) return null;

  const items = [
    {
      label: 'Win Rate',
      value: stats.totalTrades > 0 ? `${stats.winRate.toFixed(0)}%` : '—',
      sub: `${stats.wins}W / ${stats.losses}L`,
      color: stats.winRate >= 50 ? 'text-emerald-400' : 'text-amber-400',
    },
    {
      label: 'Avg Win',
      value: stats.wins > 0 ? formatSignedCurrency(Math.abs(stats.avgWin)) : '—',
      sub: `${stats.wins} winning day${stats.wins === 1 ? '' : 's'}`,
      color: 'text-emerald-400',
    },
    {
      label: 'Avg Loss',
      value: stats.losses > 0 ? formatCurrency(stats.avgLoss) : '—',
      sub: `${stats.losses} losing day${stats.losses === 1 ? '' : 's'}`,
      color: 'text-red-400',
    },
    {
      label: 'Max Drawdown',
      value: stats.totalTrades > 0 ? `${stats.maxDrawdownPct.toFixed(1)}%` : '—',
      sub: 'Peak-to-trough',
      color: stats.maxDrawdownPct < 0 ? 'text-amber-400' : 'text-slate-300',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
      {items.map((item) => (
        <div key={item.label} className="bento-card rounded-xl p-3.5 sm:p-4">
          <div className="text-[11px] sm:text-xs text-slate-400 mb-1">{item.label}</div>
          <div className={`text-lg sm:text-xl font-bold font-mono tabular-nums ${item.color}`}>
            {item.value}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{item.sub}</div>
        </div>
      ))}
    </div>
  );
};
