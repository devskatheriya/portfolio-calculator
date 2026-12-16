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
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-slate-700/50 shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-6">
        <h2 className="text-lg sm:text-xl font-semibold text-slate-200 flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full"></span>
          Performance Charts
        </h2>
        <div
          className="inline-flex flex-wrap rounded-xl bg-slate-900/70 p-1 border border-slate-700/60 self-start sm:self-auto"
          role="tablist"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-900/50 rounded-xl p-2 sm:p-4">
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
