import React, { useState, useEffect, useRef } from 'react';
import { formatDateToISO } from '../utils/dateUtils';

const PlanFormFields = ({ form, onChange, submitLabel, onCancel, isSaving }) => (
  <div className="space-y-4">
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1.5">
        Plan Name <span className="text-red-400">*</span>
      </label>
      <input
        type="text"
        value={form.name}
        onChange={(e) => onChange('name', e.target.value)}
        placeholder="e.g., Swing Trading, F&O Account"
        maxLength={80}
        required
        className="w-full px-4 py-2.5 rounded-lg bg-slate-900/60 border border-slate-700/60 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
      />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Start Date <span className="text-red-400">*</span>
        </label>
        <input
          type="date"
          value={form.startDate}
          onChange={(e) => onChange('startDate', e.target.value)}
          required
          className="w-full px-4 py-2.5 rounded-lg bg-slate-900/60 border border-slate-700/60 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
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
          className="w-full px-4 py-2.5 rounded-lg bg-slate-900/60 border border-slate-700/60 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
        />
      </div>
    </div>

    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1.5">Target Type</label>
      <div className="grid grid-cols-2 gap-3">
        {[
          { value: 'capital', label: 'Target Capital' },
          { value: 'earnings', label: 'Target Earnings' },
        ].map((opt) => (
          <label
            key={opt.value}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border cursor-pointer text-sm font-medium transition-colors ${
              form.targetType === opt.value
                ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-300'
                : 'bg-slate-900/40 border-slate-700/50 text-slate-300 hover:border-slate-600'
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
      <label className="block text-sm font-medium text-slate-300 mb-1.5">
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
        className="w-full px-4 py-2.5 rounded-lg bg-slate-900/60 border border-slate-700/60 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
      />
    </div>

    <div className="grid grid-cols-3 gap-3">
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
          className="w-full px-3 py-2.5 rounded-lg bg-slate-900/60 border border-slate-700/60 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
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
          className="w-full px-3 py-2.5 rounded-lg bg-slate-900/60 border border-slate-700/60 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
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
          className="w-full px-3 py-2.5 rounded-lg bg-slate-900/60 border border-slate-700/60 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
        />
      </div>
    </div>

    <div className="flex gap-3 pt-2">
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2.5 rounded-lg bg-slate-700/60 hover:bg-slate-700 text-slate-200 font-medium transition-colors"
        >
          Cancel
        </button>
      )}
      <button
        type="submit"
        disabled={isSaving}
        className="flex-1 px-6 py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold shadow-lg hover:shadow-emerald-500/30 transition-all disabled:opacity-60"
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
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-5 sm:p-6 border border-slate-700/50 shadow-2xl max-w-2xl mx-auto">
      <h2 className="text-lg sm:text-xl font-semibold text-slate-200 mb-4 flex items-center gap-2">
        <span className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full"></span>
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
      className="m-auto rounded-2xl bg-slate-800 border border-slate-700/60 text-white p-5 sm:p-6 shadow-2xl w-[calc(100%-2rem)] max-w-lg"
    >
      <div className="flex items-center justify-between mb-4">
        <h1 id="plan-form-dialog-title" className="text-lg sm:text-xl font-semibold text-slate-100 flex items-center gap-2">
          <span className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full"></span>
          {mode === 'edit' ? 'Edit Plan (Trades Kept)' : 'Create New Plan'}
        </h1>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1"
          aria-label="Close"
        >
          ✕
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
