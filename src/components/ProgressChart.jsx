import React, { useMemo } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCurrency, formatTradingDate } from '../utils/formatters';
import { axisProps, shortDate } from '../utils/viewHelpers';

const SERIES = {
  earnings: {
    Planned: 'plannedCumulativeEarnings',
    Actual: 'actualCumulativeEarnings',
    Projected: 'projectedCumulativeEarnings',
  },
  capital: { Planned: 'plannedFinal', Actual: 'actualFinal', Projected: 'projectedCapital' },
};

const COLORS = { Planned: 'var(--plan)', Actual: 'var(--actual)', Projected: 'var(--projected)' };

const ChartTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card text-xs shadow-lg">
      <div className="text-muted mb-1">{formatTradingDate(payload[0].payload.date)}</div>
      {payload.map((item) => (
        <div key={item.name} className="flex justify-between gap-4 tabular-nums">
          <span style={{ color: item.color }}>{item.name}</span>
          <span className="font-medium">{formatCurrency(item.value)}</span>
        </div>
      ))}
    </div>
  );
};

/** Planned, actual and projected lines for earnings or capital */
export const ProgressChart = ({ plan, rows, metric = 'earnings', from = '' }) => {
  const data = useMemo(() => {
    const start = metric === 'capital' ? Number(plan.initialCapital) || 0 : 0;
    const keys = SERIES[metric];
    const origin = {
      date: plan.startDate,
      [keys.Planned]: start,
      [keys.Actual]: start,
    };
    return [origin, ...rows].filter((row) => !from || row.date >= from);
  }, [plan, rows, metric, from]);

  return (
    <div>
      <div className="h-56 sm:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="date" {...axisProps} minTickGap={28} tickFormatter={shortDate} />
            <YAxis {...axisProps} width={52} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
            <Tooltip content={<ChartTooltip />} />
            {Object.entries(SERIES[metric]).map(([name, key]) => (
              <Line
                key={name}
                type="monotone"
                name={name}
                dataKey={key}
                stroke={COLORS[name]}
                strokeWidth={2.2}
                strokeDasharray={name === 'Projected' ? '5 5' : undefined}
                dot={false}
                connectNulls
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-center gap-4 text-xs mt-2">
        {Object.keys(COLORS).map((name) => (
          <span key={name} className="flex items-center gap-1.5 text-muted">
            <span className="w-3 h-0.5" style={{ background: COLORS[name] }} />
            {name}
          </span>
        ))}
      </div>
    </div>
  );
};
