import React from 'react';
import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatSignedCurrency, formatTradingDate } from '../utils/formatters';
import { axisProps, shortDate } from '../utils/viewHelpers';

const ChartTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="card text-xs shadow-lg">
      <div className="text-muted">{formatTradingDate(row.date)}</div>
      <div className={`font-medium tabular-nums ${row.profit >= 0 ? 'text-good' : 'text-bad'}`}>
        {formatSignedCurrency(row.profit)}
      </div>
      {row.note && <div className="text-muted">{row.note}</div>}
    </div>
  );
};

export const DailyPnlChart = ({ rows }) => {
  if (!rows.length) {
    return <div className="py-10 text-center text-sm text-muted">Log a result to see daily profit and loss.</div>;
  }

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
          <XAxis dataKey="date" {...axisProps} minTickGap={28} tickFormatter={shortDate} />
          <YAxis {...axisProps} width={52} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
          <ReferenceLine y={0} stroke="var(--line)" />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--line)' }} />
          <Bar dataKey="profit" radius={[3, 3, 0, 0]} isAnimationActive={false}>
            {rows.map((row) => (
              <Cell key={row.date} fill={row.profit >= 0 ? 'var(--good)' : 'var(--bad)'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
