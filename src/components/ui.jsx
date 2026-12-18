import React from 'react';

const PATHS = {
  today: 'M12 3a9 9 0 100 18 9 9 0 000-18zm0 5a4 4 0 100 8 4 4 0 000-8zm0 3v2',
  journal: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  insights: 'M4 4v16h16M7 15l4-5 3 3 5-7',
  plan: 'M4 8h10m4 0h2M4 16h2m4 0h10M16 6v4M8 14v4',
  plus: 'M12 5v14M5 12h14',
  down: 'M6 9l6 6 6-6',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  check: 'M5 12l5 5L20 7',
  alert: 'M12 4l9 16H3L12 4zm0 6v4m0 3h.01',
  close: 'M6 6l12 12M18 6L6 18',
  profile: 'M12 4a4 4 0 100 8 4 4 0 000-8zM5 20c1-4 4-5 7-5s6 1 7 5',
};

export const Icon = ({ name, className = 'w-4 h-4' }) => (
  <svg
    className={`shrink-0 ${className}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={PATHS[name]} />
  </svg>
);

/** Account photo, or the first letter when there is none */
export const Avatar = ({ user, className = 'w-6 h-6 text-xs' }) =>
  user?.photoURL ? (
    <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className={`rounded-full object-cover shrink-0 ${className}`} />
  ) : (
    <span
      aria-hidden="true"
      className={`rounded-full bg-accent-bg text-accent-fg font-medium flex items-center justify-center shrink-0 ${className}`}
    >
      {(user?.displayName || user?.email || 'U')[0].toUpperCase()}
    </span>
  );

export const Chips = ({ options, value, onChange, label }) => (
  <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
    {options.map((opt) => (
      <button
        key={opt.id}
        type="button"
        aria-pressed={value === opt.id}
        onClick={() => onChange(opt.id)}
        className={`chip ${value === opt.id ? 'chip-on' : ''}`}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

export const Row = ({ label, children, onClick, className = '' }) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      {...(onClick ? { type: 'button', onClick } : {})}
      className={`w-full flex items-center justify-between gap-3 py-2.5 text-sm text-left border-t border-line first:border-t-0 ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <span>{label}</span>
      {children !== undefined && <span className="text-right tabular-nums">{children}</span>}
    </Tag>
  );
};
