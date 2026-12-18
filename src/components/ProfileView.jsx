import React, { useState } from 'react';
import { formatCurrency } from '../utils/formatters';
import { Avatar, Icon, Row } from './ui';
import { BackupActions } from './BackupActions';

const PROVIDERS = { 'google.com': 'Google', password: 'Email and password', phone: 'Phone' };

const formatDateTime = (value) => {
  const date = new Date(value || '');
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
};

/** The signed-in account, plan management, backup and sign out */
export const ProfileView = ({
  user,
  plans,
  activePlan,
  syncLabel,
  onSelect,
  onCreate,
  onEdit,
  onDelete,
  onExport,
  onImport,
  onSignOut,
}) => {
  const [copied, setCopied] = useState(false);
  const providers = (user?.providerData || []).map((p) => PROVIDERS[p.providerId] || p.providerId);

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-3">
      <section className="card flex items-center gap-4">
        <Avatar user={user} className="w-14 h-14 text-xl" />
        <div className="min-w-0">
          <h2 className="text-base font-medium truncate">{user?.displayName || 'Trader'}</h2>
          <div className="text-sm text-muted break-all">{user?.email}</div>
        </div>
      </section>

      <section className="card">
        <h2 className="text-xs text-muted mb-1">Trading plans</h2>
        {plans.map((plan) => (
          <Row
            key={plan.id}
            label={<span className={plan.id === activePlan.id ? 'font-medium' : ''}>{plan.name}</span>}
            onClick={() => onSelect(plan.id)}
          >
            {plan.id === activePlan.id ? (
              <Icon name="check" className="w-4 h-4 text-good" />
            ) : (
              <span className="text-muted">Switch</span>
            )}
          </Row>
        ))}
        <Row label={<span className="text-accent-fg">New plan</span>} onClick={onCreate} />
      </section>

      <section className="card">
        <div className="flex items-center justify-between gap-3 mb-1">
          <h2 className="text-xs text-muted truncate">Rules for {activePlan.name}</h2>
          <button type="button" onClick={onEdit} className="chip">
            Edit plan
          </button>
        </div>
        <Row label="Goal">
          {formatCurrency(activePlan.targetValue)} {activePlan.targetType === 'capital' ? 'capital' : 'earnings'}
        </Row>
        <Row label="Starting capital">{formatCurrency(activePlan.initialCapital)}</Row>
        <Row label="Capital per day">{activePlan.capitalUsagePercent}%</Row>
        <Row label="Stop / target">
          {activePlan.risk}% / {activePlan.reward}%
        </Row>
        <Row label={<span className="text-bad">Delete plan</span>} onClick={() => onDelete(activePlan.id)} />
      </section>

      <section className="card">
        <h2 className="text-xs text-muted mb-1">Account</h2>
        <Row label="Signed in with">{providers.join(', ') || '—'}</Row>
        <Row label="Email verified">{user?.emailVerified ? 'Yes' : 'No'}</Row>
        <Row label="Account created">{formatDateTime(user?.metadata?.creationTime)}</Row>
        <Row label="Last sign-in">{formatDateTime(user?.metadata?.lastSignInTime)}</Row>
        <Row label="Data">{syncLabel}</Row>
        <div className="border-t border-line pt-2.5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span>User ID</span>
            <button type="button" onClick={copyId} className="chip">
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="text-xs text-muted break-all mt-1">{user?.uid}</div>
        </div>
      </section>

      <section className="card">
        <h2 className="text-xs text-muted mb-1">Backup</h2>
        <BackupActions onExport={onExport} onImport={onImport} />
      </section>

      <button type="button" onClick={onSignOut} className="btn-secondary w-full bg-bad-bg !border-transparent text-bad">
        Sign out
      </button>
    </div>
  );
};
