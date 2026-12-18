import React, { useState, useSyncExternalStore } from 'react';
import { formatDateToISO } from '../utils/dateUtils';
import { formatCurrency, formatSignedCurrency, formatTradingDate } from '../utils/formatters';
import { getGoalProgress } from '../utils/viewHelpers';
import { GoalCard, NotesCard, StatStrip, TodayCard } from './TodayPanel';
import { ProgressChart } from './ProgressChart';
import { JournalView } from './JournalView';
import { InsightsView } from './InsightsView';
import { ProfileView } from './ProfileView';
import { BackupActions } from './BackupActions';
import { PlanPicker } from './PlanPicker';
import { PlanGap } from './PlanGap';
import { DayActions } from './DayActions';
import { LogTradeModal } from './LogTradeModal';
import { FirstPlanForm, PlanFormModal } from './PlanFormModal';
import { ConfirmDialog } from './ConfirmDialog';
import { Avatar, Icon } from './ui';

const SECTIONS = [
  { id: 'today', label: 'Today' },
  { id: 'journal', label: 'Journal' },
  { id: 'insights', label: 'Insights' },
  { id: 'profile', label: 'Profile' },
];

const desktopQuery = '(min-width: 1024px)';
const useIsDesktop = () =>
  useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(desktopQuery);
      media.addEventListener('change', notify);
      return () => media.removeEventListener('change', notify);
    },
    () => window.matchMedia(desktopQuery).matches
  );

const Banner = ({ tone, children, onDismiss }) => (
  <div className={`flex items-center justify-between gap-3 rounded-xl p-3 mb-3 text-sm ${tone}`}>
    <span>{children}</span>
    {onDismiss && (
      <button type="button" onClick={onDismiss} className="font-medium cursor-pointer">
        Dismiss
      </button>
    )}
  </div>
);

const RecentEntries = ({ rows, onSelectDay, onShowAll }) => (
  <section className="card">
    <div className="flex items-center justify-between mb-2">
      <h2 className="text-xs text-muted">Recent days</h2>
      <button type="button" onClick={onShowAll} className="chip">
        Open journal
      </button>
    </div>
    {[...rows]
      .reverse()
      .slice(0, 5)
      .map((row) => (
        <button
          key={row.date}
          type="button"
          onClick={() => onSelectDay(row.date)}
          className="w-full grid grid-cols-3 gap-3 py-2.5 border-t border-line text-sm text-left tabular-nums cursor-pointer"
        >
          <span>{formatTradingDate(row.date)}</span>
          {row.status === 'trade' ? (
            <span className={`text-right ${row.profit >= 0 ? 'text-good' : 'text-bad'}`}>
              {formatSignedCurrency(row.profit)}
            </span>
          ) : (
            <span className="text-right text-muted">{row.status === 'holiday' ? 'Holiday' : 'No trade'}</span>
          )}
          <span className="text-right">{formatCurrency(row.finalCapital)}</span>
        </button>
      ))}
    {!rows.length && <div className="text-sm text-muted">Nothing logged yet.</div>}
  </section>
);

/** Signed-in app: navigation, the four sections and their dialogs */
export const Dashboard = ({ user, onSignOut, manager }) => {
  const {
    plans,
    activePlan,
    plansLoading,
    syncMeta,
    syncError,
    migrationNotice,
    dismissMigrationNotice,
    result,
    stats,
    dailyGuidance,
    selectPlan,
    createNewPlan,
    updateActivePlan,
    deletePlanById,
    logTrade,
    deleteTrade,
    markDay,
    exportBackup,
    importBackup,
  } = manager;

  const isDesktop = useIsDesktop();
  const [section, setSection] = useState('today');
  const [sheet, setSheet] = useState({ open: false, trade: null, date: null });
  const [dayDate, setDayDate] = useState(null);
  const [planModal, setPlanModal] = useState({ open: false, mode: 'create' });
  const [confirm, setConfirm] = useState({ open: false, type: null, target: null });
  const [statusBanner, setStatusBanner] = useState('');

  const openLog = (date = formatDateToISO(new Date())) => setSheet({ open: true, trade: null, date });
  const openEdit = (trade) => setSheet({ open: true, trade, date: null });
  const closeSheet = () => setSheet({ open: false, trade: null, date: null });
  const entryFor = (date) => activePlan?.trades?.find((t) => t.date === date);
  const selectDay = (date) => {
    const entry = entryFor(date);
    if (entry && entry.status !== 'holiday' && entry.status !== 'no_trade') openEdit(entry);
    else setDayDate(date);
  };

  const handleImport = async (text) => {
    const count = await importBackup(text);
    setStatusBanner(`Imported ${count} plan${count === 1 ? '' : 's'} into your account.`);
  };

  const handleConfirmDelete = async () => {
    if (confirm.type === 'trade') await deleteTrade(confirm.target);
    else if (confirm.type === 'plan') await deletePlanById(confirm.target);
    setConfirm({ open: false, type: null, target: null });
  };

  const syncLabel = syncMeta?.hasPendingWrites ? 'Syncing…' : syncMeta?.fromCache ? 'Offline' : 'Synced';
  const ready = !plansLoading && activePlan && result;

  const todayProps = ready && {
    plan: activePlan,
    result,
    stats,
    guidance: dailyGuidance,
    onLog: openLog,
    onEdit: openEdit,
    onMark: markDay,
    onClear: deleteTrade,
  };

  const nav = (id) => ({
    type: 'button',
    onClick: () => setSection(id),
    'aria-current': section === id ? 'page' : undefined,
  });

  const today = formatTradingDate(formatDateToISO(new Date()));

  const content = ready && (
    <>
      {section !== 'profile' && (
        <header className="flex items-center justify-between gap-3 mb-3">
          <PlanPicker plans={plans} activePlan={activePlan} onSelect={selectPlan} />
          <div className="text-right text-xs text-muted shrink-0">
            <div>{today}</div>
            <div className={syncLabel === 'Synced' ? 'text-good' : 'text-warn'}>{syncLabel}</div>
          </div>
        </header>
      )}

      {section === 'today' && !isDesktop && (
        <div className="space-y-3">
          <TodayCard {...todayProps} />
          <GoalCard plan={activePlan} result={result} />
          <StatStrip result={result} stats={stats} />
          <NotesCard {...todayProps} />
        </div>
      )}

      {section === 'today' && isDesktop && (
        <div className="space-y-3">
          <StatStrip result={result} stats={stats} />
          <section className="card">
            <div className="mb-3">
              <PlanGap result={result} />
            </div>
            <div className="flex justify-between gap-3 text-xs mb-2 tabular-nums">
              <span className="text-muted">
                {formatCurrency(getGoalProgress(activePlan, result).current)} of{' '}
                {formatCurrency(activePlan.targetValue)}
              </span>
              <span className={getGoalProgress(activePlan, result).daysDiff < 0 ? 'text-warn' : 'text-good'}>
                {getGoalProgress(activePlan, result).pace}
              </span>
            </div>
            <ProgressChart
              plan={activePlan}
              rows={result.mergedRows}
              metric={activePlan.targetType === 'capital' ? 'capital' : 'earnings'}
            />
          </section>
          <RecentEntries rows={result.actual.rows} onSelectDay={selectDay} onShowAll={() => setSection('journal')} />
        </div>
      )}

      {section === 'journal' && (
        <JournalView
          key={activePlan.id}
          plan={activePlan}
          rows={result.actual.rows}
          isDesktop={isDesktop}
          onSelectDay={selectDay}
        />
      )}

      {section === 'insights' && <InsightsView key={activePlan.id} plan={activePlan} result={result} />}

      {section === 'profile' && (
        <ProfileView
          user={user}
          plans={plans}
          activePlan={activePlan}
          onSelect={selectPlan}
          onCreate={() => setPlanModal({ open: true, mode: 'create' })}
          onEdit={() => setPlanModal({ open: true, mode: 'edit' })}
          onDelete={(id) => setConfirm({ open: true, type: 'plan', target: id })}
          syncLabel={syncLabel}
          onExport={exportBackup}
          onImport={handleImport}
          onSignOut={onSignOut}
        />
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-page text-fg">
      <div className="mx-auto px-3 py-4 pb-28 max-w-xl lg:max-w-7xl lg:px-6 lg:py-6">
        {migrationNotice && (
          <Banner tone="bg-good-bg text-good" onDismiss={dismissMigrationNotice}>
            {migrationNotice}
          </Banner>
        )}
        {statusBanner && (
          <Banner tone="bg-accent-bg text-accent-fg" onDismiss={() => setStatusBanner('')}>
            {statusBanner}
          </Banner>
        )}
        {syncError && <Banner tone="bg-bad-bg text-bad">{syncError}</Banner>}

        {plansLoading ? (
          <div className="py-20 text-center text-muted text-sm">Loading your trading plans...</div>
        ) : plans.length === 0 ? (
          <div className="max-w-xl mx-auto space-y-3">
            <FirstPlanForm onSubmit={createNewPlan} />
            <section className="card">
              <BackupActions onImport={handleImport} onSignOut={onSignOut} />
            </section>
          </div>
        ) : (
          ready &&
          (isDesktop ? (
            <div className="grid grid-cols-[160px_minmax(0,1fr)_300px] gap-5 items-start">
              <nav className="sticky top-6 space-y-1" aria-label="Sections">
                <div className="px-3 pb-3 text-sm font-medium">Portfolio Calculator</div>
                {SECTIONS.map((item) => (
                  <button
                    key={item.id}
                    {...nav(item.id)}
                    className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm cursor-pointer ${
                      section === item.id ? 'bg-accent-bg text-accent-fg' : 'text-muted hover:text-fg'
                    }`}
                  >
                    {item.id === 'profile' ? <Avatar user={user} className="w-4 h-4 text-[10px]" /> : <Icon name={item.id} />}
                    {item.label}
                  </button>
                ))}
              </nav>
              <main className="min-w-0">{content}</main>
              <aside className="sticky top-6 space-y-3">
                <TodayCard {...todayProps} />
                <NotesCard {...todayProps} />
              </aside>
            </div>
          ) : (
            <main>{content}</main>
          ))
        )}
      </div>

      {ready && !isDesktop && (
        <nav
          aria-label="Sections"
          className="fixed bottom-0 inset-x-0 z-30 bg-card border-t border-line pb-[env(safe-area-inset-bottom)]"
        >
          <div className="max-w-xl mx-auto grid grid-cols-5 items-center">
            {[...SECTIONS.slice(0, 2), { id: 'log' }, ...SECTIONS.slice(2)].map((item) =>
              item.id === 'log' ? (
                <button
                  key="log"
                  type="button"
                  onClick={() => openLog()}
                  aria-label="Log result"
                  className="mx-auto w-11 h-11 rounded-full bg-accent text-white flex items-center justify-center cursor-pointer"
                >
                  <Icon name="plus" className="w-5 h-5" />
                </button>
              ) : (
                <button
                  key={item.id}
                  {...nav(item.id)}
                  className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] cursor-pointer ${
                    section === item.id ? 'text-accent-fg' : 'text-muted'
                  }`}
                >
                  {item.id === 'profile' ? (
                    <Avatar user={user} className="w-5 h-5 text-[10px]" />
                  ) : (
                    <Icon name={item.id} className="w-5 h-5" />
                  )}
                  {item.label}
                </button>
              )
            )}
          </div>
        </nav>
      )}

      {activePlan && (
        <LogTradeModal
          isOpen={sheet.open}
          onClose={closeSheet}
          onLogTrade={logTrade}
          onDeleteTrade={(date) => setConfirm({ open: true, type: 'trade', target: date })}
          editingTrade={sheet.trade}
          prefillDate={sheet.date}
          currentCapital={result?.actual?.finalCapital ?? (Number(activePlan.initialCapital) || 0)}
          capitalUsagePercent={activePlan.capitalUsagePercent}
          existingTrades={activePlan.trades}
        />
      )}

      <DayActions
        date={dayDate}
        entry={dayDate ? entryFor(dayDate) : null}
        onClose={() => setDayDate(null)}
        onLog={openLog}
        onMark={markDay}
        onClear={deleteTrade}
      />

      <PlanFormModal
        isOpen={planModal.open}
        mode={planModal.mode}
        initialPlan={activePlan}
        onClose={() => setPlanModal({ open: false, mode: 'create' })}
        onSave={async (formData) => {
          if (planModal.mode === 'edit') await updateActivePlan(formData);
          else await createNewPlan(formData);
        }}
      />

      <ConfirmDialog
        isOpen={confirm.open}
        title={confirm.type === 'plan' ? 'Delete trading plan?' : 'Delete this result?'}
        message={
          confirm.type === 'plan'
            ? `This will permanently delete "${activePlan?.name || 'this plan'}" and all its logged trades across your devices.`
            : `Remove the entry logged on ${confirm.target}? Your capital and stats will recalculate.`
        }
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, type: null, target: null })}
      />
    </div>
  );
};
