import React, { useEffect, useRef, useState } from 'react';

export const PlanSwitcher = ({
  plans,
  activePlanId,
  onSelectPlan,
  onCreatePlan,
  onEditPlan,
  onDeletePlan,
}) => {
  const [planMenuOpen, setPlanMenuOpen] = useState(false);
  const [actionsMenuOpen, setActionsMenuOpen] = useState(false);
  const planMenuRef = useRef(null);
  const actionsMenuRef = useRef(null);

  const activePlan = plans.find((p) => p.id === activePlanId) || plans[0];

  useEffect(() => {
    if (!planMenuOpen && !actionsMenuOpen) return undefined;
    const handleClickOutside = (e) => {
      if (planMenuRef.current && !planMenuRef.current.contains(e.target)) {
        setPlanMenuOpen(false);
      }
      if (actionsMenuRef.current && !actionsMenuRef.current.contains(e.target)) {
        setActionsMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setPlanMenuOpen(false);
        setActionsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [planMenuOpen, actionsMenuOpen]);

  return (
    <div className="bento-card rounded-2xl p-2 sm:p-2.5 flex items-center justify-between gap-2 relative z-40">
      {/* Plan Dropdown Selector */}
      <div className="relative min-w-0 flex-1 max-w-xs sm:max-w-sm" ref={planMenuRef}>
        <button
          type="button"
          onClick={() => {
            setPlanMenuOpen((prev) => !prev);
            setActionsMenuOpen(false);
          }}
          aria-expanded={planMenuOpen}
          aria-haspopup="listbox"
          className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 transition-all cursor-pointer border ${
            planMenuOpen
              ? 'bg-slate-900 border-emerald-500/60 ring-2 ring-emerald-500/20'
              : 'bg-slate-950/75 hover:bg-slate-900/90 border-slate-800 hover:border-slate-700'
          }`}
        >
          <span className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <span className="text-xs sm:text-sm font-semibold text-white truncate">
              {activePlan?.name || 'Select Plan'}
            </span>
          </span>
          <span className="flex items-center gap-1.5 shrink-0">
            {plans.length > 1 && (
              <span className="text-[10px] font-medium text-slate-400 bg-slate-800/90 px-1.5 py-0.5 rounded-md tabular-nums">
                {plans.length}
              </span>
            )}
            <svg
              className={`w-4 h-4 text-slate-400 transition-transform ${planMenuOpen ? 'rotate-180' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </button>

        {planMenuOpen && (
          <div
            role="listbox"
            aria-label="Trading plans"
            className="absolute left-0 right-0 mt-2 rounded-xl bg-[#0d1424] border border-slate-600/80 ring-1 ring-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.85)] p-1.5 z-50 max-h-64 overflow-y-auto"
          >
            <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Switch Plan
            </div>
            <div className="space-y-0.5">
              {plans.map((plan) => {
                const isActive = plan.id === activePlanId;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => {
                      onSelectPlan(plan.id);
                      setPlanMenuOpen(false);
                    }}
                    className={`w-full px-2.5 py-2 rounded-lg text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/25'
                        : 'text-slate-200 hover:bg-slate-800 hover:text-white border border-transparent'
                    }`}
                  >
                    <span className="truncate">{plan.name || 'Untitled Plan'}</span>
                    {isActive && (
                      <svg className="w-4 h-4 text-emerald-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        {plans.length > 0 && activePlanId && (
          <div className="relative" ref={actionsMenuRef}>
            <button
              type="button"
              onClick={() => {
                setActionsMenuOpen((prev) => !prev);
                setPlanMenuOpen(false);
              }}
              aria-expanded={actionsMenuOpen}
              aria-haspopup="menu"
              aria-label="Plan options"
              className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-700/80 text-slate-400 hover:text-slate-200 border border-slate-700/50 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="5" r="1.75" />
                <circle cx="12" cy="12" r="1.75" />
                <circle cx="12" cy="19" r="1.75" />
              </svg>
            </button>

            {actionsMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-44 rounded-xl bg-[#0d1424] border border-slate-600/80 ring-1 ring-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.85)] py-1.5 z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setActionsMenuOpen(false);
                    onCreatePlan();
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs sm:text-sm text-emerald-300 hover:bg-slate-800/80 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
                  </svg>
                  New Plan
                </button>
                {onEditPlan && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setActionsMenuOpen(false);
                      onEditPlan();
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs sm:text-sm text-slate-200 hover:bg-slate-800/80 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    Edit Plan
                  </button>
                )}
                <div className="my-1 border-t border-slate-800" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setActionsMenuOpen(false);
                    onDeletePlan(activePlanId);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs sm:text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z" />
                  </svg>
                  Delete Plan
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
