import React from 'react';

export const PlanSwitcher = ({
  plans,
  activePlanId,
  onSelectPlan,
  onCreatePlan,
  onDeletePlan,
}) => {
  return (
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-slate-700/50 shadow-lg flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-1">
          Plans
        </span>
        {plans.map((plan) => {
          const isActive = plan.id === activePlanId;
          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => onSelectPlan(plan.id)}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-md shadow-emerald-500/20'
                  : 'bg-slate-900/60 text-slate-300 hover:bg-slate-700/60 border border-slate-700/50'
              }`}
            >
              {plan.name || 'Untitled Plan'}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCreatePlan}
          className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs sm:text-sm font-medium transition-colors flex items-center gap-1"
        >
          <span>+ New Plan</span>
        </button>
        {plans.length > 0 && activePlanId && (
          <button
            type="button"
            onClick={() => onDeletePlan(activePlanId)}
            className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs sm:text-sm font-medium transition-colors"
            title="Delete current plan"
          >
            Delete Plan
          </button>
        )}
      </div>
    </div>
  );
};
