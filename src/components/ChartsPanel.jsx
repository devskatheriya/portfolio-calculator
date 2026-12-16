import React, { useState } from 'react';
import { TotalEarningsChart } from './TotalEarningsChart';
import { CapitalChart } from './CapitalChart';
import { EarningChart } from './EarningChart';
import { DailyPnlChart } from './DailyPnlChart';

export const ChartsPanel = ({ mergedRows, actualRows, startDate, defaultTab = 'totalEarnings' }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  const tabs = [
    { id: 'totalEarnings', label: 'Total Earnings' },
    { id: 'capital', label: 'Capital' },
    { id: 'earnings', label: 'Earnings' },
    { id: 'dailyPnl', label: 'Daily P&L' },
  ];

  return (
    <div className="bento-card rounded-2xl p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-5">
        <h2 className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
          <span className="w-1 h-5 bg-cyan-400 rounded-full" />
          Performance Charts
        </h2>
        <div
          className="inline-flex flex-wrap rounded-xl bg-slate-950/70 p-1 border border-slate-800 self-start sm:self-auto"
          role="tablist"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-slate-800 text-emerald-300 border border-slate-700/80 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-950/45 rounded-xl p-2 sm:p-4 border border-slate-800/70">
        {activeTab === 'totalEarnings' && (
          <TotalEarningsChart data={mergedRows} startDate={startDate} />
        )}
        {activeTab === 'capital' && <CapitalChart data={mergedRows} embedded />}
        {activeTab === 'earnings' && <EarningChart data={mergedRows} embedded />}
        {activeTab === 'dailyPnl' && <DailyPnlChart rows={actualRows} />}
      </div>
    </div>
  );
};
