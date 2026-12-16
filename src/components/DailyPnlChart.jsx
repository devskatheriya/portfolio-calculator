import React from 'react';
import {
  BarChart,
  Bar,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency, formatTradingDate } from '../utils/formatters';
import { parseLocalDate } from '../utils/dateUtils';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0].payload;
  const profit = Number(row.profit) || 0;

  return (
    <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/60 rounded-lg shadow-xl p-3 min-w-[180px]">
      <div className="text-xs text-slate-400">{formatTradingDate(row.date)}</div>
      <div className={`text-base font-bold font-mono mt-1 ${profit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
        {profit > 0 ? '+' : ''}
        {formatCurrency(profit)}
      </div>
      {row.note && <div className="text-xs text-cyan-300 mt-1">{row.note}</div>}
    </div>
  );
};

export const DailyPnlChart = ({ rows }) => {
  const loggedRows = (rows || []).filter((r) => r.hasTrade);

  if (!loggedRows.length) {
    return (
      <div className="h-[260px] flex items-center justify-center text-slate-400 text-sm">
        Log at least one trade to view Daily P&amp;L bars.
      </div>
    );
  }

  return (
    <div className="h-[300px] sm:h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={loggedRows} margin={{ top: 10, right: 20, bottom: 5, left: 0 }}>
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
          <ReferenceLine y={0} stroke="#64748b" />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="profit" radius={[4, 4, 0, 0]}>
            {loggedRows.map((entry) => (
              <Cell
                key={entry.date}
                fill={entry.profit >= 0 ? '#34d399' : '#f87171'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
