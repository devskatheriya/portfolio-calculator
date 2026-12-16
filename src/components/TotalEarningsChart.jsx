import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency, formatTradingDate } from '../utils/formatters';
import { parseLocalDate } from '../utils/dateUtils';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;

  const row = payload[0].payload;
  const planned = payload.find((p) => p.dataKey === 'plannedCumulativeEarnings')?.value;
  const actual = payload.find((p) => p.dataKey === 'actualCumulativeEarnings')?.value;
  const projected = payload.find((p) => p.dataKey === 'projectedCumulativeEarnings')?.value;

  return (
    <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/60 rounded-lg shadow-xl p-3.5 min-w-[210px]">
      <div className="border-b border-slate-700/50 pb-2 mb-2">
        <div className="text-xs text-slate-400">
          {row.day === 0 ? 'Start (Baseline)' : `Day ${row.day}`}
        </div>
        <div className="text-sm font-medium text-slate-200">{formatTradingDate(row.date)}</div>
      </div>

      <div className="space-y-1.5 text-xs sm:text-sm">
        {actual !== undefined && actual !== null && (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-slate-400">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400"></span>
              Actual P&amp;L
            </span>
            <span className={`font-semibold font-mono ${actual >= 0 ? 'text-blue-400' : 'text-red-400'}`}>
              {actual > 0 ? '+' : ''}
              {formatCurrency(actual)}
            </span>
          </div>
        )}

        {projected !== undefined && projected !== null && (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-slate-400">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              Projected
            </span>
            <span className="font-semibold font-mono text-amber-400">
              {projected > 0 ? '+' : ''}
              {formatCurrency(projected)}
            </span>
          </div>
        )}

        {planned !== undefined && planned !== null && (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-slate-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              Planned
            </span>
            <span className="font-semibold font-mono text-emerald-400">
              {planned > 0 ? '+' : ''}
              {formatCurrency(planned)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export const TotalEarningsChart = ({ data, startDate }) => {
  const chartData = useMemo(() => {
    if (!data || !data.length) return [];
    const originDate = startDate || data[0].date;
    const hasActual = data.some((d) => d.actualCumulativeEarnings !== null && d.actualCumulativeEarnings !== undefined);
    return [
      {
        day: 0,
        date: originDate,
        plannedCumulativeEarnings: 0,
        actualCumulativeEarnings: 0,
        projectedCumulativeEarnings: hasActual ? null : 0,
      },
      ...data,
    ];
  }, [data, startDate]);

  if (!chartData.length) return null;

  return (
    <div className="h-[300px] sm:h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 20, bottom: 5, left: 0 }}>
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
              const d = parseLocalDate(value);
              return `${d.getDate()}/${d.getMonth() + 1}`;
            }}
          />
          <YAxis
            stroke="#94a3b8"
            style={{ fontSize: '12px' }}
            tick={{ fill: '#94a3b8' }}
            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
          />
          <ReferenceLine y={0} stroke="#64748b" strokeDasharray="3 3" />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
          <Line
            type="monotone"
            dataKey="plannedCumulativeEarnings"
            stroke="#34d399"
            strokeWidth={3}
            name="Planned"
            dot={false}
            activeDot={{ r: 5 }}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="actualCumulativeEarnings"
            stroke="#60a5fa"
            strokeWidth={3}
            name="Actual P&L"
            dot={{ r: 3, fill: '#60a5fa' }}
            activeDot={{ r: 6 }}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="projectedCumulativeEarnings"
            stroke="#fbbf24"
            strokeWidth={2.5}
            strokeDasharray="6 4"
            name="Projected"
            dot={false}
            activeDot={{ r: 5 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
