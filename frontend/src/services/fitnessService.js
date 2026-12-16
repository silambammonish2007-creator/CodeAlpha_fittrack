import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

const ACTIVITIES_CACHE_PREFIX = 'ft_activities_cache_';

function sortActivities(list) {
  return [...list].sort((a, b) => {
    const dateA = `${a.activityDate || ''}T${a.startTime || '00:00'}`;
    const dateB = `${b.activityDate || ''}T${b.startTime || '00:00'}`;
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });
}

function readCachedActivities(userId) {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(`${ACTIVITIES_CACHE_PREFIX}${userId}`);
    return raw ? sortActivities(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

function writeCachedActivities(userId, activities) {
  if (!userId) return;
  try {
    localStorage.setItem(`${ACTIVITIES_CACHE_PREFIX}${userId}`, JSON.stringify(sortActivities(activities)));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeTimestamp(value) {
  if (!value) return new Date().toISOString();
  if (typeof value === 'string') return value;
  if (typeof value.toDate === 'function') return value.toDate().toISOString();
  return new Date().toISOString();
}

export async function getUserActivities(userId) {
  if (!userId) return [];

  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'activities'), where('userId', '==', userId));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => {
        const data = d.data();
        return {
          activityId: d.id,
          userId: data.userId,
          activityName: data.activityName,
          category: data.category,
          activityDate: data.activityDate,
          startTime: data.startTime || '08:00',
          duration: Number(data.duration || 0),
          caloriesBurned: Number(data.caloriesBurned || 0),
          steps: Number(data.steps || 0),
          distance: Number(data.distance || 0),
          notes: data.notes || '',
          isStepLog: Boolean(data.isStepLog),
          createdAt: normalizeTimestamp(data.createdAt),
          updatedAt: normalizeTimestamp(data.updatedAt),
        };
      });
      const sorted = sortActivities(list);
      writeCachedActivities(userId, sorted);
      return sorted;
    } catch (err) {
      const cached = readCachedActivities(userId);
      if (cached.length > 0) return cached;
      throw err;
    }
  }

  return readCachedActivities(userId);
}

export async function createActivity(userId, payload) {
  if (!userId) throw new Error('Authenticated user required.');

  const nowIso = new Date().toISOString();
  const baseData = {
    userId,
    activityName: payload.activityName.trim(),
    category: payload.category,
    activityDate: payload.activityDate,
    startTime: payload.startTime || '08:00',
    duration: Number(payload.duration || 0),
    caloriesBurned: Number(payload.caloriesBurned || 0),
    steps: payload.steps ? Number(payload.steps) : 0,
    distance: payload.distance ? Number(payload.distance) : 0,
    notes: (payload.notes || '').trim(),
    isStepLog: Boolean(payload.isStepLog),
  };

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, 'activities'), {
      ...baseData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(docRef, { activityId: docRef.id });

    const created = {
      ...baseData,
      activityId: docRef.id,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    const existing = readCachedActivities(userId);
    writeCachedActivities(userId, [created, ...existing]);
    return created;
  }

  const activityId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const created = {
    ...baseData,
    activityId,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  const existing = readCachedActivities(userId);
  writeCachedActivities(userId, [created, ...existing]);
  return created;
}

export async function updateActivity(userId, activityId, updates) {
  if (!userId || !activityId) throw new Error('Activity ID and user ID are required.');

  const nowIso = new Date().toISOString();
  const cleanUpdates = {
    activityName: updates.activityName.trim(),
    category: updates.category,
    activityDate: updates.activityDate,
    startTime: updates.startTime || '08:00',
    duration: Number(updates.duration || 0),
    caloriesBurned: Number(updates.caloriesBurned || 0),
    steps: updates.steps ? Number(updates.steps) : 0,
    distance: updates.distance ? Number(updates.distance) : 0,
    notes: (updates.notes || '').trim(),
  };

  if (isFirebaseConfigured && db) {
    const actRef = doc(db, 'activities', activityId);
    await updateDoc(actRef, {
      ...cleanUpdates,
      updatedAt: serverTimestamp(),
    });
  }

  const existing = readCachedActivities(userId);
  const updatedList = existing.map((item) =>
    item.activityId === activityId ? { ...item, ...cleanUpdates, updatedAt: nowIso } : item
  );
  writeCachedActivities(userId, updatedList);
  return updatedList.find((item) => item.activityId === activityId);
}

export async function deleteActivity(userId, activityId) {
  if (!userId || !activityId) throw new Error('Activity ID and user ID are required.');

  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'activities', activityId));
  }

  const existing = readCachedActivities(userId);
  const filtered = existing.filter((item) => item.activityId !== activityId);
  writeCachedActivities(userId, filtered);
  return true;
}

export async function upsertDailyStepLog(userId, existingActivities, { date, steps, mode = 'set' }) {
  const existingLog = existingActivities.find(
    (act) => act.isStepLog && act.activityDate === date
  );
  const numericSteps = Math.max(0, Number(steps || 0));

  if (existingLog) {
    const nextSteps = mode === 'add' ? Number(existingLog.steps || 0) + numericSteps : numericSteps;
    return updateActivity(userId, existingLog.activityId, {
      activityName: 'Daily Steps Log',
      category: 'Walking',
      activityDate: date,
      startTime: existingLog.startTime || '08:00',
      duration: 0,
      caloriesBurned: 0,
      steps: nextSteps,
      distance: 0,
      notes: 'Manual daily step entry',
    });
  }

  return createActivity(userId, {
    activityName: 'Daily Steps Log',
    category: 'Walking',
    activityDate: date,
    startTime: '08:00',
    duration: 0,
    caloriesBurned: 0,
    steps: numericSteps,
    distance: 0,
    notes: 'Manual daily step entry',
    isStepLog: true,
  });
}
