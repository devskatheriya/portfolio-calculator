import React from 'react';
import { formatCurrency } from '../utils/formatters';

export const DailyGuidance = ({ guidance }) => {
  if (!guidance) return null;

  const cards = [
    {
      label: 'Available Capital',
      value: formatCurrency(guidance.availableCapital),
      sub: 'Total equity',
      dotColor: 'bg-sky-400',
      valueColor: 'text-white',
    },
    {
      label: 'Suggested to Use',
      value: formatCurrency(guidance.suggestedUsed),
      sub: `${guidance.capitalUsagePercent}% of available`,
      dotColor: 'bg-cyan-400',
      valueColor: 'text-white',
    },
    {
      label: `Max Loss (${guidance.riskPercent}%)`,
      value: formatCurrency(guidance.maxLoss),
      sub: 'Daily risk cap',
      dotColor: 'bg-red-400',
      valueColor: 'text-red-300',
    },
    {
      label: `Target Profit (${guidance.rewardPercent}%)`,
      value: formatCurrency(guidance.targetProfit),
      sub: 'Daily reward goal',
      dotColor: 'bg-emerald-400',
      valueColor: 'text-emerald-300',
    },
  ];

  return (
    <div className="bento-card rounded-2xl p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2 mb-3.5 sm:mb-4">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
          <span className="w-1 h-5 bg-cyan-400 rounded-full" />
          Today&apos;s Trading Guidance
        </h2>
        <span className="text-[11px] text-slate-400 hidden sm:inline">Position sizing</span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        {cards.map((card) => (
          <div key={card.label} className="bento-subcard rounded-xl p-3 sm:p-4">
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-400 mb-1.5">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${card.dotColor}`} />
              <span className="truncate">{card.label}</span>
            </div>
            <div className={`text-lg sm:text-2xl font-bold tabular-nums tracking-tight ${card.valueColor}`}>
              {card.value}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 truncate">{card.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
