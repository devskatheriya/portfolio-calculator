/**
 * Earning Chart Component
 * Displays planned vs actual earnings over time using Recharts
 */

import React from 'react';
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency, formatTradingDate } from '../utils/formatters';
import { parseLocalDate } from '../utils/dateUtils';

// Custom Tooltip Component
const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;
  const plannedProfit = payload.find((p) => p.dataKey === 'plannedProfit')?.value;
  const actualProfit = payload.find((p) => p.dataKey === 'actualProfit')?.value;
  const projectedProfit = payload.find((p) => p.dataKey === 'projectedProfit')?.value;

  return (
    <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/50 rounded-lg shadow-xl p-4 min-w-[200px]">
      <div className="space-y-2">
        <div className="border-b border-slate-700/50 pb-2">
          <div className="text-xs text-slate-400 mb-1">Day</div>
          <div className="text-lg font-bold text-white">{data.day}</div>
        </div>
        
        <div className="border-b border-slate-700/50 pb-2">
          <div className="text-xs text-slate-400 mb-1">Date</div>
          <div className="text-sm font-medium text-slate-300">{formatTradingDate(data.date)}</div>
        </div>

        <div className="space-y-2 pt-1">
          {actualProfit !== undefined && actualProfit !== null && (
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-xs text-slate-400">Actual Profit</span>
              </div>
              <span className={`text-sm font-semibold ${actualProfit >= 0 ? 'text-blue-400' : 'text-red-400'}`}>
                {formatCurrency(actualProfit)}
              </span>
            </div>
          )}

          {projectedProfit !== undefined && projectedProfit !== null && (
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                <span className="text-xs text-slate-400">Projected Profit</span>
              </div>
              <span className="text-sm font-semibold text-amber-400">
                {formatCurrency(projectedProfit)}
              </span>
            </div>
          )}

          {plannedProfit !== undefined && plannedProfit !== null && (
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-xs text-slate-400">Planned Profit</span>
              </div>
              <span className={`text-sm font-semibold ${plannedProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {formatCurrency(plannedProfit)}
              </span>
            </div>
          )}
        </div>

        {actualProfit !== undefined && actualProfit !== null && plannedProfit !== undefined && plannedProfit !== null && actualProfit !== plannedProfit && (
          <div className="mt-2 pt-2 border-t border-slate-700/50">
            <div className={`text-xs font-medium ${actualProfit > plannedProfit ? 'text-emerald-400' : 'text-orange-400'}`}>
              {actualProfit > plannedProfit ? '+' : ''}{formatCurrency(actualProfit - plannedProfit)} {actualProfit > plannedProfit ? 'better' : 'worse'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const EarningChart = ({ data, embedded = false }) => {
  if (!data || !data.length) return null;

  const chart = (
    <div className="h-[300px] sm:h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
          <XAxis
            dataKey="date"
            stroke="#94a3b8"
            style={{ fontSize: '11px' }}
            tick={{ fill: '#94a3b8' }}
            minTickGap={28}
            interval="preserveStartEnd"
            tickFormatter={(value) => {
              if (!value) return '';
              const date = parseLocalDate(value);
              return `${date.getDate()}/${date.getMonth() + 1}`;
            }}
          />
          <YAxis
            stroke="#94a3b8"
            style={{ fontSize: '12px' }}
            tick={{ fill: '#94a3b8' }}
            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
          <Line
            type="monotone"
            dataKey="plannedProfit"
            stroke="#34d399"
            strokeWidth={3}
            name="Planned Profit"
            dot={false}
            activeDot={{ r: 5 }}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="actualProfit"
            stroke="#60a5fa"
            strokeWidth={3}
            name="Actual Profit"
            dot={{ r: 3, fill: '#60a5fa' }}
            activeDot={{ r: 6 }}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="projectedProfit"
            stroke="#fbbf24"
            strokeWidth={2.5}
            strokeDasharray="6 4"
            name="Projected Profit"
            dot={false}
            activeDot={{ r: 5 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  if (embedded) return chart;

  return (
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-4 sm:p-6 border border-slate-700/50 shadow-2xl">
      <h2 className="text-lg sm:text-xl font-semibold text-slate-200 mb-4 sm:mb-6 flex items-center gap-2">
        <span className="w-1 h-6 bg-gradient-to-b from-yellow-400 to-orange-500 rounded-full"></span>
        Daily Earnings Trajectory
      </h2>
      <div className="bg-slate-900/50 rounded-xl p-2 sm:p-4">{chart}</div>
    </div>
  );
};

