import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  subscribeToPlans,
  subscribeToUserPrefs,
  setActivePlanIdInFirestore,
  createPlanInFirestore,
  updatePlanInFirestore,
  deletePlanInFirestore,
  migrateLocalDataToFirestore,
  normalizeTrade,
} from '../services/planService';
import {
  simulatePlanned,
  calculateActual,
  calculateTradeStats,
  mergePlannedAndActual,
  getDailyGuidanceForPlan,
} from '../utils/portfolioEngine';
import { parseLocalDate, formatDateToISO } from '../utils/dateUtils';

export const usePlansManager = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [activePlanId, setActivePlanId] = useState(null);
  const [plansLoading, setPlansLoading] = useState(true);
  const [syncMeta, setSyncMeta] = useState({ fromCache: false, hasPendingWrites: false });
  const [syncError, setSyncError] = useState('');
  const [migrationNotice, setMigrationNotice] = useState('');
  const migrationAttemptedRef = useRef(null);

  // Subscribe to plans & user prefs when logged in
  useEffect(() => {
    if (!user?.uid) {
      setPlans([]);
      setActivePlanId(null);
      setPlansLoading(false);
      migrationAttemptedRef.current = null;
      return;
    }

    setPlansLoading(true);
    setSyncError('');

    const unsubPlans = subscribeToPlans(
      user.uid,
      async (loadedPlans, meta) => {
        setPlans(loadedPlans);
        setSyncMeta(meta);
        setPlansLoading(false);

        // Run one-time local data migration on first snapshot
        if (migrationAttemptedRef.current !== user.uid) {
          migrationAttemptedRef.current = user.uid;
          try {
            const res = await migrateLocalDataToFirestore(user.uid, loadedPlans.length);
            if (res.migrated) {
              setMigrationNotice(`Synced your existing device data into "${res.planName}".`);
            }
          } catch (err) {
            console.error('Migration error:', err);
          }
        }
      },
      (err) => {
        setSyncError(err.message || 'Failed to sync plans from Firestore');
        setPlansLoading(false);
      }
    );

    const unsubPrefs = subscribeToUserPrefs(user.uid, (prefs) => {
      if (prefs?.activePlanId) {
        setActivePlanId(prefs.activePlanId);
      }
    });

    return () => {
      unsubPlans();
      unsubPrefs();
    };
  }, [user?.uid]);

  // Resolve activePlan (fallback to first plan if activePlanId is missing/deleted)
  const activePlan = useMemo(() => {
    if (!plans.length) return null;
    const found = plans.find((p) => p.id === activePlanId);
    return found || plans[0];
  }, [plans, activePlanId]);

  const selectPlan = useCallback(
    async (planId) => {
      setActivePlanId(planId);
      if (user?.uid) {
        await setActivePlanIdInFirestore(user.uid, planId);
      }
    },
    [user?.uid]
  );

  const createNewPlan = useCallback(
    async (planInput) => {
      if (!user?.uid) return null;
      const created = await createPlanInFirestore(user.uid, {
        ...planInput,
        planGenerated: true,
        trades: planInput.trades || [],
      });
      await setActivePlanIdInFirestore(user.uid, created.id);
      setActivePlanId(created.id);
      return created;
    },
    [user?.uid]
  );

  const updateActivePlan = useCallback(
    async (updates) => {
      if (!user?.uid || !activePlan) return;
      await updatePlanInFirestore(user.uid, activePlan.id, activePlan, updates);
    },
    [user?.uid, activePlan]
  );

  const deletePlanById = useCallback(
    async (planId) => {
      if (!user?.uid) return;
      await deletePlanInFirestore(user.uid, planId);
      const remaining = plans.filter((p) => p.id !== planId);
      const nextId = remaining.length > 0 ? remaining[0].id : null;
      setActivePlanId(nextId);
      await setActivePlanIdInFirestore(user.uid, nextId);
    },
    [user?.uid, plans]
  );

  const logTrade = useCallback(
    async (tradeData, originalDate = null) => {
      if (!user?.uid || !activePlan) return;
      const existingTrades = [...(activePlan.trades || [])];
      const entry = normalizeTrade(tradeData);

      // If editing a trade and date changed, remove old date first
      const filtered = originalDate && originalDate !== entry.date
        ? existingTrades.filter((t) => t.date !== originalDate)
        : existingTrades;

      const idx = filtered.findIndex((t) => t.date === entry.date);
      if (idx >= 0) {
        filtered[idx] = entry;
      } else {
        filtered.push(entry);
      }

      filtered.sort((a, b) => parseLocalDate(a.date) - parseLocalDate(b.date));
      await updatePlanInFirestore(user.uid, activePlan.id, activePlan, { trades: filtered });
    },
    [user?.uid, activePlan]
  );

  const deleteTrade = useCallback(
    async (dateStr) => {
      if (!user?.uid || !activePlan) return;
      const filtered = (activePlan.trades || []).filter((t) => t.date !== dateStr);
      await updatePlanInFirestore(user.uid, activePlan.id, activePlan, { trades: filtered });
    },
    [user?.uid, activePlan]
  );

  const exportBackup = useCallback(() => {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      plans: plans.map((p) => {
        const copy = { ...p };
        delete copy.id;
        return copy;
      }),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-backup-${formatDateToISO(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [plans]);

  const importBackup = useCallback(
    async (rawJson) => {
      if (!user?.uid) return 0;
      const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;

      let importedPlans = [];
      if (Array.isArray(parsed?.plans)) {
        importedPlans = parsed.plans;
      } else if (parsed?.trades || parsed?.initialCapital) {
        // Support legacy single-plan backup shape
        importedPlans = [{ name: 'Imported Plan', ...parsed, planGenerated: true }];
      } else {
        throw new Error('Unrecognized backup file format.');
      }

      let count = 0;
      let lastCreatedId = null;
      for (const p of importedPlans) {
        const created = await createPlanInFirestore(user.uid, {
          name: p.name || `Imported Plan ${count + 1}`,
          startDate: p.startDate || formatDateToISO(new Date()),
          targetType: p.targetType === 'earnings' ? 'earnings' : 'capital',
          targetValue: Number(p.targetValue) || 100000,
          initialCapital: Number(p.initialCapital) || 10000,
          risk: Number(p.risk) || 2,
          reward: Number(p.reward) || 5,
          capitalUsagePercent: Number(p.capitalUsagePercent) || 50,
          planGenerated: true,
          trades: Array.isArray(p.trades) ? p.trades.map(normalizeTrade) : [],
        });
        lastCreatedId = created.id;
        count++;
      }

      if (lastCreatedId && plans.length === 0) {
        await setActivePlanIdInFirestore(user.uid, lastCreatedId);
        setActivePlanId(lastCreatedId);
      }
      return count;
    },
    [user?.uid, plans.length]
  );

  // Derived calculations for activePlan
  const result = useMemo(() => {
    if (!activePlan || !activePlan.planGenerated) return null;
    const planned = simulatePlanned(activePlan);
    const actual = calculateActual(activePlan);
    if (!planned || !actual) return null;
    const mergedRows = mergePlannedAndActual(planned, actual);
    return { planned, actual, mergedRows };
  }, [activePlan]);

  const stats = useMemo(() => {
    if (!activePlan) return null;
    return calculateTradeStats(activePlan.trades, activePlan.initialCapital);
  }, [activePlan]);

  const dailyGuidance = useMemo(() => {
    return getDailyGuidanceForPlan(activePlan);
  }, [activePlan]);

  return {
    plans,
    activePlan,
    plansLoading,
    syncMeta,
    syncError,
    migrationNotice,
    dismissMigrationNotice: () => setMigrationNotice(''),
    result,
    stats,
    dailyGuidance,
    selectPlan,
    createNewPlan,
    updateActivePlan,
    deletePlanById,
    logTrade,
    deleteTrade,
    exportBackup,
    importBackup,
  };
};
