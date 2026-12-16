import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { usePlansManager } from './hooks/usePlansManager';
import {
  Header,
  Summary,
  ChartsPanel,
  TradingTable,
  DailyGuidance,
  LogTradeModal,
  LoginScreen,
  PlanSwitcher,
  PlanFormModal,
  FirstPlanForm,
  CalendarHeatmap,
  ConfirmDialog,
  SplashScreen,
  InstallPrompt,
} from './components';

const AuthenticatedApp = () => {
  const { user, logout } = useAuth();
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
    markHoliday,
    exportBackup,
    importBackup,
  } = usePlansManager();

  const [showLogTradeModal, setShowLogTradeModal] = useState(false);
  const [editingTrade, setEditingTrade] = useState(null);
  const [prefillDate, setPrefillDate] = useState(null);
  const [planModalState, setPlanModalState] = useState({ open: false, mode: 'create' });
  const [confirmState, setConfirmState] = useState({ open: false, type: null, target: null });
  const [statusBanner, setStatusBanner] = useState('');
  const [mobileTab, setMobileTab] = useState('today');

  const handleImportBackup = async (text) => {
    const count = await importBackup(text);
    setStatusBanner(`Imported ${count} plan${count === 1 ? '' : 's'} into your account.`);
  };

  const handleOpenLogModal = () => {
    setEditingTrade(null);
    setPrefillDate(null);
    setShowLogTradeModal(true);
  };

  const handleLogForDate = (dateStr) => {
    setEditingTrade(null);
    setPrefillDate(dateStr);
    setShowLogTradeModal(true);
  };

  const handleEditTrade = (trade) => {
    setPrefillDate(null);
    setEditingTrade(trade);
    setShowLogTradeModal(true);
  };

  const handleRequestDeleteTrade = (dateStr) => {
    setConfirmState({ open: true, type: 'trade', target: dateStr });
  };

  const handleRequestDeletePlan = (planId) => {
    setConfirmState({ open: true, type: 'plan', target: planId });
  };

  const handleConfirmDelete = async () => {
    if (confirmState.type === 'trade' && confirmState.target) {
      await deleteTrade(confirmState.target);
    } else if (confirmState.type === 'plan' && confirmState.target) {
      await deletePlanById(confirmState.target);
    }
    setConfirmState({ open: false, type: null, target: null });
  };

  const currentCapital = result?.actual?.finalCapital || Number(activePlan?.initialCapital) || 0;

  return (
    <div className="min-h-screen bg-[#070b14] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#070b14] to-[#05080f] text-white">
      <div className="container mx-auto px-3 sm:px-5 py-4 sm:py-7 pb-24 lg:pb-10 max-w-7xl">
        <Header
          user={user}
          syncMeta={syncMeta}
          onSignOut={logout}
          onExportBackup={exportBackup}
          onImportBackup={handleImportBackup}
          onLogTrade={handleOpenLogModal}
          hasActivePlan={Boolean(activePlan)}
        />

        {(migrationNotice || statusBanner || syncError) && (
          <div className="mb-4 space-y-2">
            {migrationNotice && (
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs sm:text-sm">
                <span>{migrationNotice}</span>
                <button
                  type="button"
                  onClick={dismissMigrationNotice}
                  className="text-emerald-300 hover:text-white font-semibold"
                >
                  Dismiss
                </button>
              </div>
            )}
            {statusBanner && (
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-200 text-xs sm:text-sm">
                <span>{statusBanner}</span>
                <button
                  type="button"
                  onClick={() => setStatusBanner('')}
                  className="text-cyan-300 hover:text-white font-semibold"
                >
                  Dismiss
                </button>
              </div>
            )}
            {syncError && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-200 text-xs sm:text-sm">
                {syncError}
              </div>
            )}
          </div>
        )}

        {plansLoading ? (
          <div className="py-20 text-center text-slate-400 text-sm">
            Loading your trading plans...
          </div>
        ) : plans.length === 0 ? (
          <FirstPlanForm onSubmit={createNewPlan} />
        ) : (
          <div className="space-y-4 sm:space-y-6">
            <PlanSwitcher
              plans={plans}
              activePlanId={activePlan?.id}
              onSelectPlan={selectPlan}
              onCreatePlan={() => setPlanModalState({ open: true, mode: 'create' })}
              onEditPlan={() => setPlanModalState({ open: true, mode: 'edit' })}
              onDeletePlan={handleRequestDeletePlan}
            />

            {activePlan && result && (
              <>
                {/* Mobile Focus Mode Tabs */}
                <div
                  className="lg:hidden grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-900/90 border border-slate-800 sticky top-2 z-30 backdrop-blur-md shadow-lg"
                  role="tablist"
                  aria-label="Dashboard sections"
                >
                  {[
                    { id: 'today', label: 'Today' },
                    { id: 'analytics', label: 'Analytics' },
                    { id: 'journal', label: 'Journal' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={mobileTab === tab.id}
                      onClick={() => setMobileTab(tab.id)}
                      className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        mobileTab === tab.id
                          ? 'bg-slate-800 text-emerald-300 border border-slate-700/80 shadow-sm'
                          : 'text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Today / Overview Section */}
                <div
                  className={`${
                    mobileTab === 'today' ? 'flex flex-col' : 'hidden'
                  } lg:block gap-4 sm:gap-5 lg:space-y-5`}
                >
                  <DailyGuidance guidance={dailyGuidance} />

                  <Summary plan={activePlan} result={result} stats={stats} />
                </div>

                {/* Analytics Section (Side-by-side Bento on xl desktop) */}
                <div className={`${mobileTab === 'analytics' ? 'block' : 'hidden'} lg:block`}>
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5 items-start">
                    <div className="xl:col-span-7">
                      <ChartsPanel
                        mergedRows={result.mergedRows}
                        actualRows={result.actual.rows}
                        startDate={activePlan.startDate}
                        defaultTab="totalEarnings"
                      />
                    </div>
                    <div className="xl:col-span-5">
                      <CalendarHeatmap
                        trades={activePlan.trades}
                        startDate={activePlan.startDate}
                        onSelectDate={handleEditTrade}
                      />
                    </div>
                  </div>
                </div>

                {/* Journal Section */}
                <div className={`${mobileTab === 'journal' ? 'block' : 'hidden'} lg:block`}>
                  <TradingTable
                    rows={result.actual.rows}
                    onLogTrade={handleOpenLogModal}
                    onLogForDate={handleLogForDate}
                    onEditTrade={handleEditTrade}
                    onDeleteTrade={handleRequestDeleteTrade}
                    onMarkHoliday={markHoliday}
                  />
                </div>
              </>
            )}
          </div>
        )}

        {activePlan && (
          <LogTradeModal
            isOpen={showLogTradeModal}
            onClose={() => {
              setShowLogTradeModal(false);
              setEditingTrade(null);
              setPrefillDate(null);
            }}
            onLogTrade={logTrade}
            onDeleteTrade={handleRequestDeleteTrade}
            editingTrade={editingTrade}
            prefillDate={prefillDate}
            currentCapital={currentCapital}
            capitalUsagePercent={activePlan.capitalUsagePercent}
            risk={activePlan.risk}
            reward={activePlan.reward}
            existingTrades={activePlan.trades}
          />
        )}

        <PlanFormModal
          isOpen={planModalState.open}
          mode={planModalState.mode}
          initialPlan={activePlan}
          onClose={() => setPlanModalState({ open: false, mode: 'create' })}
          onSave={async (formData) => {
            if (planModalState.mode === 'edit') {
              await updateActivePlan(formData);
            } else {
              await createNewPlan(formData);
            }
          }}
        />

        <ConfirmDialog
          isOpen={confirmState.open}
          title={confirmState.type === 'plan' ? 'Delete Trading Plan?' : 'Delete Logged Trade?'}
          message={
            confirmState.type === 'plan'
              ? `This will permanently delete "${activePlan?.name || 'this plan'}" and all its logged trades across your devices.`
              : `Remove the trade logged on ${confirmState.target}? Your capital and stats will recalculate.`
          }
          confirmLabel="Delete"
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmState({ open: false, type: null, target: null })}
        />
      </div>

      {/* Sticky Mobile Log Trade CTA */}
      {activePlan && !plansLoading && (
        <div className="sm:hidden fixed bottom-0 inset-x-0 p-3 bg-gradient-to-t from-[#070b14] via-[#070b14]/95 to-transparent z-30 pointer-events-none">
          <button
            type="button"
            onClick={handleOpenLogModal}
            className="pointer-events-auto w-full py-3 rounded-xl bg-emerald-500 active:bg-emerald-400 text-slate-950 font-semibold text-sm shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 touch-manipulation"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
            </svg>
            Log Trade
          </button>
        </div>
      )}
    </div>
  );
};

const AppShell = () => {
  const { user, loading, authError, signInWithGoogle } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <SplashScreen isVisible={true} />;
  }

  if (!user) {
    return <LoginScreen onSignIn={signInWithGoogle} authError={authError} loading={loading} />;
  }

  return (
    <>
      <AuthenticatedApp />
      <InstallPrompt />
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

export default App;
