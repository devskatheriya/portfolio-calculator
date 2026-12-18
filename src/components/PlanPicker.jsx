import React, { useEffect, useRef, useState } from 'react';
import { computeCurrentCapital, isExecutedTrade } from '../utils/portfolioEngine';
import { formatCurrency } from '../utils/formatters';
import { Icon } from './ui';

const summarize = (plan) => {
  const target = Number(plan.targetValue) || 0;
  const isCapital = plan.targetType === 'capital';
  const initial = Number(plan.initialCapital) || 0;
  const current = isCapital
    ? computeCurrentCapital(initial, plan.trades)
    : (plan.trades || []).filter(isExecutedTrade).reduce((sum, t) => sum + (Number(t.profit) || 0), 0);
  const base = isCapital ? initial : 0;
  const pct = target > base ? ((current - base) / (target - base)) * 100 : current >= target ? 100 : 0;

  return {
    goal: `${formatCurrency(target)} ${isCapital ? 'capital' : 'earnings'} goal`,
    pct: Math.round(Math.max(0, Math.min(100, pct))),
  };
};

const Badge = ({ name, active }) => (
  <span
    aria-hidden="true"
    className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-medium shrink-0 ${
      active ? 'bg-accent text-white' : 'bg-accent-bg text-accent-fg'
    }`}
  >
    {(name || 'P')[0].toUpperCase()}
  </span>
);

/** Dropdown to choose the plan being viewed */
export const PlanPicker = ({ plans, activePlan, onSelect }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative w-full max-w-sm min-w-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`card !p-2 !pr-3 w-full flex items-center gap-3 text-left cursor-pointer transition-colors ${
          open ? '!border-accent' : ''
        }`}
      >
        <Badge name={activePlan.name} active />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium truncate">{activePlan.name}</span>
          <span className="block text-xs text-muted truncate">{summarize(activePlan).goal}</span>
        </span>
        <Icon name="down" className={`w-4 h-4 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="card !p-1.5 absolute inset-x-0 top-full mt-2 z-40 shadow-2xl max-h-80 overflow-y-auto">
          <div className="px-2.5 py-1.5 text-xs text-muted">Your plans</div>
          {plans.map((plan) => {
            const isActive = plan.id === activePlan.id;
            const { goal, pct } = summarize(plan);
            return (
              <button
                key={plan.id}
                type="button"
                aria-current={isActive ? 'true' : undefined}
                onClick={() => {
                  onSelect(plan.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-3 rounded-xl p-2.5 text-left cursor-pointer transition-colors ${
                  isActive ? 'bg-accent-bg' : 'hover:bg-page'
                }`}
              >
                <Badge name={plan.name} active={isActive} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium truncate">{plan.name}</span>
                    {isActive && <Icon name="check" className="w-4 h-4 text-accent-fg" />}
                  </span>
                  <span className="flex justify-between gap-2 text-xs text-muted">
                    <span className="truncate">{goal}</span>
                    <span className="tabular-nums">{pct}%</span>
                  </span>
                  <span className="block h-1 rounded-full bg-line overflow-hidden mt-1.5">
                    <span className="block h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
