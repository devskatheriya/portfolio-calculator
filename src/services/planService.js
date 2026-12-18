import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { getFormData, getTradingData } from './storageService';
import { formatDateToISO } from '../utils/dateUtils';

const PLANS_COLLECTION = 'plans';
const USERS_COLLECTION = 'users';

/**
 * Normalize a trade entry so it conforms to schema
 */
export const normalizeTrade = (t) => {
  const status = ['holiday', 'no_trade'].includes(t.status) ? t.status : 'trade';
  const isTrade = status === 'trade';
  const dayType = ['expiry', 'special'].includes(t.dayType) ? t.dayType : 'regular';
  return {
    date: String(t.date || ''),
    used: isTrade ? Number(t.used) || 0 : 0,
    profit: isTrade ? Number(t.profit) || 0 : 0,
    takeOut: isTrade ? Number(t.takeOut) || 0 : 0,
    status,
    dayType,
    ...(t.note ? { note: String(t.note).slice(0, 240) } : {}),
  };
};

/**
 * Sanitize plan payload to match Firestore Security Rules
 */
const buildPlanPayload = (planInput, now) => {
  const name = String(planInput.name || 'My Trading Plan').trim().slice(0, 80) || 'My Trading Plan';
  const targetType = planInput.targetType === 'earnings' ? 'earnings' : 'capital';
  const startDate = String(planInput.startDate || formatDateToISO(new Date())).slice(0, 10);
  const initialCapital = Math.max(1, Number(planInput.initialCapital) || 10000);
  const targetValue = Math.max(1, Number(planInput.targetValue) || 100000);
  const risk = Math.min(100, Math.max(0, Number(planInput.risk) || 0));
  const reward = Math.min(1000, Math.max(0, Number(planInput.reward) || 0));
  const capitalUsagePercent = Math.min(100, Math.max(1, Number(planInput.capitalUsagePercent) || 50));
  const planGenerated = Boolean(planInput.planGenerated);
  const trades = Array.isArray(planInput.trades) ? planInput.trades.map(normalizeTrade) : [];

  return {
    name,
    startDate,
    targetType,
    targetValue,
    initialCapital,
    risk,
    reward,
    capitalUsagePercent,
    planGenerated,
    trades,
    createdAt: planInput.createdAt ?? now,
    updatedAt: now,
  };
};

export const subscribeToPlans = (uid, onPlans, onError) => {
  const plansRef = collection(db, USERS_COLLECTION, uid, PLANS_COLLECTION);
  const q = query(plansRef, orderBy('createdAt', 'asc'));

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      const plans = snapshot.docs.map((d) => {
        const data = d.data();
        const rawTrades = Array.isArray(data.trades) ? data.trades : [];
        // Two devices can log the same date concurrently; the last entry wins.
        const byDate = new Map(rawTrades.map((t) => [t.date, t]));
        const trades = [...byDate.values()].sort((a, b) =>
          String(a.date).localeCompare(String(b.date))
        );
        return { id: d.id, ...data, trades, rawTrades };
      });
      onPlans(plans, {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
      });
    },
    (error) => {
      console.error('Firestore plans subscription error:', error);
      if (onError) onError(error);
    }
  );
};

export const subscribeToUserPrefs = (uid, onPrefs) => {
  const userRef = doc(db, USERS_COLLECTION, uid);
  return onSnapshot(
    userRef,
    (snap) => {
      onPrefs(snap.exists() ? snap.data() : null);
    },
    (error) => {
      console.error('Firestore user prefs error:', error);
    }
  );
};

// Firestore applies writes to the local cache immediately, but the returned promises
// only settle once the server acknowledges them (never, while offline). UI code must
// not wait on them; it should only attach a .catch() to report rejected writes.

const planRef = (uid, planId) => doc(db, USERS_COLLECTION, uid, PLANS_COLLECTION, planId);

export const setActivePlanIdInFirestore = (uid, planId) =>
  setDoc(
    doc(db, USERS_COLLECTION, uid),
    { activePlanId: planId || null, updatedAt: Date.now() },
    { merge: true }
  );

export const createPlanInFirestore = (uid, planInput, planId = null) => {
  const payload = buildPlanPayload(planInput, Date.now());
  const ref = planId
    ? planRef(uid, planId)
    : doc(collection(db, USERS_COLLECTION, uid, PLANS_COLLECTION));
  return { id: ref.id, saved: setDoc(ref, payload) };
};

/**
 * Update plan settings only. `trades` is deliberately never written here, so a device
 * with a stale copy of the plan cannot overwrite trades logged on another device.
 */
export const updatePlanInFirestore = (uid, planId, existingPlan, updates) => {
  const merged = buildPlanPayload({ ...existingPlan, ...updates }, Date.now());
  return updateDoc(planRef(uid, planId), {
    name: merged.name,
    startDate: merged.startDate,
    targetType: merged.targetType,
    targetValue: merged.targetValue,
    initialCapital: merged.initialCapital,
    risk: merged.risk,
    reward: merged.reward,
    capitalUsagePercent: merged.capitalUsagePercent,
    planGenerated: merged.planGenerated,
    updatedAt: merged.updatedAt,
  });
};

/**
 * Add, replace or remove individual trades using atomic array operations, which merge
 * with changes made on other devices instead of replacing the whole array.
 */
export const changeTradesInFirestore = (uid, plan, { removeDates = [], add = null }) => {
  const ref = planRef(uid, plan.id);
  const batch = writeBatch(db);
  const stale = (plan.rawTrades || []).filter((t) => removeDates.includes(t.date));
  if (stale.length) batch.update(ref, { trades: arrayRemove(...stale) });
  if (add) batch.update(ref, { trades: arrayUnion(normalizeTrade(add)) });
  batch.update(ref, { updatedAt: Date.now() });
  return batch.commit();
};

export const deletePlanInFirestore = (uid, planId) => deleteDoc(planRef(uid, planId));

/**
 * Migrate any existing localStorage data (from before Firebase login) into Firestore once per device+uid.
 */
export const migrateLocalDataToFirestore = async (uid, existingPlans) => {
  const existingPlansCount = existingPlans.length;
  const migrationKey = `migratedUid_${uid}`;
  if (localStorage.getItem(migrationKey) === 'true') {
    return { migrated: false };
  }

  const tradingData = getTradingData();
  const formData = getFormData();

  const hasTrades = Array.isArray(tradingData?.trades) && tradingData.trades.length > 0;
  const hasForm = Boolean(
    formData?.planGenerated ||
    (Number(formData?.initialCapital) > 0 && Number(formData?.targetValue) > 0)
  );

  if (!hasTrades && !hasForm) {
    localStorage.setItem(migrationKey, 'true');
    return { migrated: false };
  }

  // A fixed id per device makes this safe to retry: if the app was closed after the
  // write reached the server but before we recorded that, we find the plan and stop.
  let planId = localStorage.getItem('localMigrationPlanId');
  if (!planId) {
    planId = `device-${crypto.randomUUID()}`;
    localStorage.setItem('localMigrationPlanId', planId);
  }
  if (existingPlans.some((p) => p.id === planId)) {
    localStorage.setItem(migrationKey, 'true');
    return { migrated: false };
  }

  const planName = existingPlansCount === 0 ? 'My Trading Plan' : 'Imported Device Plan';
  const { saved } = createPlanInFirestore(uid, {
    name: planName,
    startDate: formData.startDate || tradingData.startDate || formatDateToISO(new Date()),
    targetType: formData.targetType === 'earnings' ? 'earnings' : 'capital',
    initialCapital: Number(formData.initialCapital) || 10000,
    targetValue: Number(formData.targetValue) || 100000,
    risk: Number(formData.risk) || 2,
    reward: Number(formData.reward) || 5,
    capitalUsagePercent: Number(formData.capitalUsagePercent) || 50,
    planGenerated: true,
    trades: (tradingData?.trades || []).map(normalizeTrade),
  }, planId);
  await saved;

  if (existingPlansCount === 0) {
    await setActivePlanIdInFirestore(uid, planId);
  }

  localStorage.setItem(migrationKey, 'true');
  return { migrated: true, planId, planName };
};
