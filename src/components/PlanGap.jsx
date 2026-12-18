import React from 'react';
import { getPlanGap } from '../utils/viewHelpers';
import { formatCurrency } from '../utils/formatters';

/** How much profit the plan expected by now, against what was made */
export const PlanGap = ({ result }) => {
  const data = getPlanGap(result);
  if (!data) return <div className="text-sm text-muted">Log a result to compare with your plan.</div>;

  const ahead = data.gap >= 0;

  return (
    <div>
      <div className={`text-xl font-medium tabular-nums ${ahead ? 'text-good' : 'text-bad'}`}>
        {formatCurrency(Math.abs(data.gap))} {ahead ? 'ahead of plan' : 'behind plan'}
      </div>
      <div className="flex flex-wrap gap-x-4 text-xs text-muted tabular-nums mt-0.5">
        <span>Planned by now {formatCurrency(data.planned)}</span>
        <span>Actual {formatCurrency(data.actual)}</span>
      </div>
    </div>
  );
};
