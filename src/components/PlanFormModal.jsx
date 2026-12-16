import React, { useState, useEffect, useRef } from 'react';
import { formatDateToISO } from '../utils/dateUtils';

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700/70 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 transition-colors';

const PlanFormFields = ({ form, onChange, submitLabel, onCancel, isSaving }) => (
  <div className="space-y-4">
    <div>
      <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-1.5">
        Plan Name <span className="text-red-400">*</span>
      </label>
      <input
        type="text"
        value={form.name}
        onChange={(e) => onChange('name', e.target.value)}
        placeholder="e.g., Swing Trading, F&O Account"
        maxLength={80}
        required
        className={inputClass}
      />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      <div>
        <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-1.5">
          Start Date <span className="text-red-400">*</span>
        </label>
        <input
          type="date"
          value={form.startDate}
          onChange={(e) => onChange('startDate', e.target.value)}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-1.5">
          Initial Capital (₹) <span className="text-red-400">*</span>
        </label>
        <input
          type="number"
          value={form.initialCapital}
          onChange={(e) => onChange('initialCapital', e.target.value)}
          placeholder="e.g., 100000"
          min="1"
          step="any"
          required
          className={`${inputClass} tabular-nums`}
        />
      </div>
    </div>

    <div>
      <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-1.5">Target Type</label>
      <div className="grid grid-cols-2 gap-1 bg-slate-950/70 p-1 rounded-xl border border-slate-800">
        {[
          { value: 'capital', label: 'Target Capital' },
          { value: 'earnings', label: 'Target Earnings' },
        ].map((opt) => (
          <label
            key={opt.value}
            className={`flex items-center justify-center px-3 py-2 rounded-lg cursor-pointer text-xs sm:text-sm font-medium transition-colors border ${
              form.targetType === opt.value
                ? 'bg-slate-800 text-emerald-300 border-slate-700/80 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <input
              type="radio"
              name="planTargetType"
              value={opt.value}
              checked={form.targetType === opt.value}
              onChange={(e) => onChange('targetType', e.target.value)}
              className="sr-only"
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </div>

    <div>
      <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-1.5">
        {form.targetType === 'capital' ? 'Target Capital (₹)' : 'Target Earnings (₹)'}{' '}
        <span className="text-red-400">*</span>
      </label>
      <input
        type="number"
        value={form.targetValue}
        onChange={(e) => onChange('targetValue', e.target.value)}
        placeholder="e.g., 500000"
        min="1"
        step="any"
        required
        className={`${inputClass} tabular-nums`}
      />
    </div>

    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
      <div>
        <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-1.5">Risk %</label>
        <input
          type="number"
          value={form.risk}
          onChange={(e) => onChange('risk', e.target.value)}
          min="0"
          max="100"
          step="0.1"
          required
          className={`${inputClass} px-3 tabular-nums`}
        />
      </div>
      <div>
        <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-1.5">Reward %</label>
        <input
          type="number"
          value={form.reward}
          onChange={(e) => onChange('reward', e.target.value)}
          min="0.1"
          max="1000"
          step="0.1"
          required
          className={`${inputClass} px-3 tabular-nums`}
        />
      </div>
      <div>
        <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-1.5">Usage %</label>
        <input
          type="number"
          value={form.capitalUsagePercent}
          onChange={(e) => onChange('capitalUsagePercent', e.target.value)}
          min="1"
          max="100"
          step="1"
          required
          className={`${inputClass} px-3 tabular-nums`}
        />
      </div>
    </div>

    <div className="flex gap-2.5 pt-2">
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
        >
          Cancel
        </button>
      )}
      <button
        type="submit"
        disabled={isSaving}
        className="flex-1 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-emerald-950/40 transition-colors disabled:opacity-60 cursor-pointer"
      >
        {isSaving ? 'Saving...' : submitLabel}
      </button>
    </div>
  </div>
);

/**
 * Inline setup card when user has 0 plans yet
 */
export const FirstPlanForm = ({ onSubmit }) => {
  const [form, setForm] = useState({
    name: 'My Trading Plan',
    startDate: formatDateToISO(new Date()),
    initialCapital: '',
    targetType: 'capital',
    targetValue: '',
    risk: '2',
    reward: '5',
    capitalUsagePercent: '50',
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSubmit(form);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bento-card rounded-2xl p-5 sm:p-6 max-w-2xl mx-auto">
      <h2 className="text-base sm:text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
        <span className="w-1 h-5 bg-cyan-400 rounded-full" />
        Create Your First Trading Plan
      </h2>
      <form onSubmit={handleSubmit}>
        <PlanFormFields
          form={form}
          onChange={handleChange}
          submitLabel="Generate Plan"
          isSaving={isSaving}
        />
      </form>
    </div>
  );
};

/**
 * Native <dialog> modal for Create New Plan or Edit Existing Plan
 */
export const PlanFormModal = ({ isOpen, mode = 'edit', initialPlan, onClose, onSave }) => {
  const dialogRef = useRef(null);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    startDate: formatDateToISO(new Date()),
    initialCapital: '',
    targetType: 'capital',
    targetValue: '',
    risk: '2',
    reward: '5',
    capitalUsagePercent: '50',
  });

  // Fill the form once per opening, so incoming sync updates don't overwrite typing.
  const populatedRef = useRef(false);
  useEffect(() => {
    if (!isOpen) {
      populatedRef.current = false;
      return;
    }
    if (populatedRef.current) return;
    populatedRef.current = true;
    if (mode === 'edit' && initialPlan) {
      setForm({
        name: initialPlan.name || 'My Trading Plan',
        startDate: initialPlan.startDate || formatDateToISO(new Date()),
        initialCapital: String(initialPlan.initialCapital ?? ''),
        targetType: initialPlan.targetType || 'capital',
        targetValue: String(initialPlan.targetValue ?? ''),
        risk: String(initialPlan.risk ?? '2'),
        reward: String(initialPlan.reward ?? '5'),
        capitalUsagePercent: String(initialPlan.capitalUsagePercent ?? '50'),
      });
    } else {
      setForm({
        name: '',
        startDate: formatDateToISO(new Date()),
        initialCapital: '',
        targetType: 'capital',
        targetValue: '',
        risk: '2',
        reward: '5',
        capitalUsagePercent: '50',
      });
    }
  }, [isOpen, mode, initialPlan]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="plan-form-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto rounded-2xl bg-slate-900 border border-slate-700/80 ring-1 ring-white/5 text-slate-100 p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85)] w-[calc(100%-2rem)] max-w-lg"
    >
      <div className="flex items-center justify-between mb-4">
        <h1 id="plan-form-dialog-title" className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
          <span className="w-1 h-5 bg-cyan-400 rounded-full" />
          {mode === 'edit' ? 'Edit Plan (Trades Kept)' : 'Create New Plan'}
        </h1>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        <PlanFormFields
          form={form}
          onChange={handleChange}
          submitLabel={mode === 'edit' ? 'Save Changes' : 'Create Plan'}
          onCancel={onClose}
          isSaving={isSaving}
        />
      </form>
    </dialog>
  );
};
