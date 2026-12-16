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
  PlanProgressCard,
  TradingStatsStrip,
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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-7xl">
        <Header
          user={user}
          syncMeta={syncMeta}
          onSignOut={logout}
          onExportBackup={exportBackup}
          onImportBackup={handleImportBackup}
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
              onDeletePlan={handleRequestDeletePlan}
            />

            {activePlan && result && (
              <>
                <PlanProgressCard
                  plan={activePlan}
                  result={result}
                  onEditPlan={() => setPlanModalState({ open: true, mode: 'edit' })}
                />

                <DailyGuidance guidance={dailyGuidance} />

                <TradingStatsStrip stats={stats} />

                <Summary result={result} targetType={activePlan.targetType} />

                <ChartsPanel
                  mergedRows={result.mergedRows}
                  actualRows={result.actual.rows}
                  startDate={activePlan.startDate}
                  defaultTab="totalEarnings"
                />

                <CalendarHeatmap
                  trades={activePlan.trades}
                  startDate={activePlan.startDate}
                  onSelectDate={handleEditTrade}
                />

                <TradingTable
                  rows={result.actual.rows}
                  onLogTrade={handleOpenLogModal}
                  onLogForDate={handleLogForDate}
                  onEditTrade={handleEditTrade}
                  onDeleteTrade={handleRequestDeleteTrade}
                  onMarkHoliday={markHoliday}
                />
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
