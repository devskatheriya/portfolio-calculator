import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  getDoc,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { getFormData, getTradingData } from './storageService';
import { formatDateToISO } from '../utils/dateUtils';

const PLANS_COLLECTION = 'plans';
const USERS_COLLECTION = 'users';

/**
 * Normalize a trade entry so it conforms to schema
 */
export const normalizeTrade = (t) => ({
  date: String(t.date || ''),
  used: Number(t.used) || 0,
  profit: Number(t.profit) || 0,
  takeOut: Number(t.takeOut) || 0,
  ...(t.note ? { note: String(t.note).slice(0, 240) } : {}),
});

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
      const plans = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        trades: Array.isArray(d.data().trades) ? d.data().trades : [],
      }));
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

export const setActivePlanIdInFirestore = async (uid, planId) => {
  const userRef = doc(db, USERS_COLLECTION, uid);
  const now = Date.now();
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    await updateDoc(userRef, {
      activePlanId: planId || null,
      updatedAt: now,
    });
  } else {
    await setDoc(userRef, {
      activePlanId: planId || null,
      createdAt: now,
      updatedAt: now,
    });
  }
};

export const createPlanInFirestore = async (uid, planInput) => {
  const now = Date.now();
  const payload = buildPlanPayload(planInput, now);
  const plansRef = collection(db, USERS_COLLECTION, uid, PLANS_COLLECTION);
  const docRef = await addDoc(plansRef, payload);
  return { id: docRef.id, ...payload };
};

export const updatePlanInFirestore = async (uid, planId, existingPlan, updates) => {
  const planRef = doc(db, USERS_COLLECTION, uid, PLANS_COLLECTION, planId);
  const now = Date.now();
  const merged = buildPlanPayload(
    {
      ...existingPlan,
      ...updates,
      createdAt: existingPlan.createdAt ?? now,
    },
    now
  );
  // Keep createdAt immutable for security rules
  await updateDoc(planRef, {
    name: merged.name,
    startDate: merged.startDate,
    targetType: merged.targetType,
    targetValue: merged.targetValue,
    initialCapital: merged.initialCapital,
    risk: merged.risk,
    reward: merged.reward,
    capitalUsagePercent: merged.capitalUsagePercent,
    planGenerated: merged.planGenerated,
    trades: merged.trades,
    updatedAt: now,
  });
};

export const deletePlanInFirestore = async (uid, planId) => {
  const planRef = doc(db, USERS_COLLECTION, uid, PLANS_COLLECTION, planId);
  await deleteDoc(planRef);
};

/**
 * Migrate any existing localStorage data (from before Firebase login) into Firestore once per device+uid.
 */
export const migrateLocalDataToFirestore = async (uid, existingPlansCount) => {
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

  const planName = existingPlansCount === 0 ? 'My Trading Plan' : 'Imported Device Plan';
  const created = await createPlanInFirestore(uid, {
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
  });

  if (existingPlansCount === 0) {
    await setActivePlanIdInFirestore(uid, created.id);
  }

  localStorage.setItem(migrationKey, 'true');
  return { migrated: true, planId: created.id, planName };
};
