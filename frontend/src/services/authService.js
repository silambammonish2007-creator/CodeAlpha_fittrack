import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';

const LOCAL_USERS_KEY = 'ft_local_users_v1';
const LOCAL_SESSION_KEY = 'ft_local_session_v1';
const USER_PROFILE_CACHE_PREFIX = 'ft_profile_cache_';

export const DEFAULT_GOALS = {
  stepGoal: 10000,
  calorieGoal: 500,
  workoutGoal: 60,
};

export const DEFAULT_PROFILE_DETAILS = {
  age: '',
  gender: 'Male',
  profileImage: '',
};

export const DEFAULT_PREFERENCES = {
  notifications: {
    dailyReminder: true,
    goalAchieved: true,
    weeklySummary: true,
  },
};

function readLocalUsers() {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

async function hashPassword(password) {
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(password);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(password);
}

export function cacheUserProfile(userId, profile) {
  if (!userId || !profile) return;
  try {
    localStorage.setItem(`${USER_PROFILE_CACHE_PREFIX}${userId}`, JSON.stringify(profile));
  } catch {
    // Ignore quota errors
  }
}

export function getCachedUserProfile(userId) {
  try {
    const raw = localStorage.getItem(`${USER_PROFILE_CACHE_PREFIX}${userId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function subscribeToAuth(callback) {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        callback(null);
        return;
      }
      const profile = await fetchUserProfile(firebaseUser.uid, {
        fullName: firebaseUser.displayName || 'Athlete',
        email: firebaseUser.email || '',
      });
      callback(profile);
    });
  }

  // Local mode auth check
  try {
    const sessionRaw = localStorage.getItem(LOCAL_SESSION_KEY);
    if (!sessionRaw) {
      callback(null);
    } else {
      const session = JSON.parse(sessionRaw);
      const users = readLocalUsers();
      const found = users.find((u) => u.userId === session.userId);
      if (found) {
        const { passwordHash: _ignored, ...safeProfile } = found;
        callback(safeProfile);
      } else {
        localStorage.removeItem(LOCAL_SESSION_KEY);
        callback(null);
      }
    }
  } catch {
    callback(null);
  }
  return () => {};
}

export async function fetchUserProfile(userId, fallback = {}) {
  if (isFirebaseConfigured && db) {
    try {
      const userRef = doc(db, 'users', userId);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data();
        const normalized = {
          userId,
          fullName: data.fullName || fallback.fullName || 'User',
          email: data.email || fallback.email || '',
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || new Date().toISOString(),
          stepGoal: Number(data.stepGoal ?? DEFAULT_GOALS.stepGoal),
          calorieGoal: Number(data.calorieGoal ?? DEFAULT_GOALS.calorieGoal),
          workoutGoal: Number(data.workoutGoal ?? DEFAULT_GOALS.workoutGoal),
          age: data.age !== undefined && data.age !== '' ? Number(data.age) : '',
          gender: data.gender || DEFAULT_PROFILE_DETAILS.gender,
          profileImage: data.profileImage || '',
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt || '',
          notifications: data.notifications || DEFAULT_PREFERENCES.notifications,
        };
        cacheUserProfile(userId, normalized);
        return normalized;
      }
    } catch {
      const cached = getCachedUserProfile(userId);
      if (cached) return cached;
    }

    // Create missing profile document if authenticated user has none yet
    const newProfile = {
      userId,
      fullName: fallback.fullName || 'User',
      email: fallback.email || '',
      createdAt: new Date().toISOString(),
      ...DEFAULT_GOALS,
      ...DEFAULT_PROFILE_DETAILS,
      ...DEFAULT_PREFERENCES,
    };
    try {
      await setDoc(doc(db, 'users', userId), {
        ...newProfile,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Ignore write error offline
    }
    cacheUserProfile(userId, newProfile);
    return newProfile;
  }

  const users = readLocalUsers();
  const found = users.find((u) => u.userId === userId);
  if (found) {
    const { passwordHash: _ignored, ...safeProfile } = found;
    return safeProfile;
  }
  return getCachedUserProfile(userId);
}

export async function registerUser({ fullName, email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName.trim();

  if (isFirebaseConfigured && auth && db) {
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    await updateProfile(cred.user, { displayName: cleanName });

    const profileData = {
      userId: cred.user.uid,
      fullName: cleanName,
      email: cleanEmail,
      createdAt: new Date().toISOString(),
      ...DEFAULT_GOALS,
      ...DEFAULT_PROFILE_DETAILS,
      ...DEFAULT_PREFERENCES,
    };

    await setDoc(doc(db, 'users', cred.user.uid), {
      ...profileData,
      createdAt: serverTimestamp(),
    });
    cacheUserProfile(cred.user.uid, profileData);
    return profileData;
  }

  const users = readLocalUsers();
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email already exists.');
  }

  const passwordHash = await hashPassword(password);
  const userId = `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const newUser = {
    userId,
    fullName: cleanName,
    email: cleanEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
    ...DEFAULT_GOALS,
    ...DEFAULT_PROFILE_DETAILS,
    ...DEFAULT_PREFERENCES,
  };

  users.push(newUser);
  writeLocalUsers(users);
  localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({ userId }));

  const { passwordHash: _ignored, ...safeProfile } = newUser;
  cacheUserProfile(userId, safeProfile);
  return safeProfile;
}

export async function loginUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();

  if (isFirebaseConfigured && auth) {
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    return fetchUserProfile(cred.user.uid, {
      fullName: cred.user.displayName || 'User',
      email: cred.user.email || cleanEmail,
    });
  }

  const users = readLocalUsers();
  const found = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!found) {
    throw new Error('Invalid email or password.');
  }

  const passwordHash = await hashPassword(password);
  if (found.passwordHash !== passwordHash) {
    throw new Error('Invalid email or password.');
  }

  localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({ userId: found.userId }));
  const { passwordHash: _ignored, ...safeProfile } = found;
  cacheUserProfile(found.userId, safeProfile);
  return safeProfile;
}

export async function logoutUser() {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
    return;
  }
  localStorage.removeItem(LOCAL_SESSION_KEY);
}

export async function requestPasswordReset(email) {
  const cleanEmail = email.trim().toLowerCase();
  if (isFirebaseConfigured && auth) {
    await sendPasswordResetEmail(auth, cleanEmail);
    return {
      mode: 'firebase',
      message: `Password reset instructions sent to ${cleanEmail}.`,
    };
  }

  const users = readLocalUsers();
  const exists = users.some((u) => u.email.toLowerCase() === cleanEmail);
  if (!exists) {
    throw new Error('No local account found with that email address.');
  }
  return {
    mode: 'local',
    message: `Account verified for ${cleanEmail}. Connect Firebase Authentication in .env to send real reset emails.`,
  };
}

export async function updateUserProfile(userId, updates) {
  const nowIso = new Date().toISOString();
  const sanitized = {
    ...(updates.fullName !== undefined ? { fullName: updates.fullName.trim() } : {}),
    ...(updates.age !== undefined
      ? { age: updates.age === '' || updates.age === null ? '' : Number(updates.age) }
      : {}),
    ...(updates.gender !== undefined ? { gender: updates.gender } : {}),
    ...(updates.profileImage !== undefined ? { profileImage: updates.profileImage } : {}),
    ...(updates.stepGoal !== undefined ? { stepGoal: Math.max(500, Number(updates.stepGoal)) } : {}),
    ...(updates.calorieGoal !== undefined ? { calorieGoal: Math.max(50, Number(updates.calorieGoal)) } : {}),
    ...(updates.workoutGoal !== undefined ? { workoutGoal: Math.max(5, Number(updates.workoutGoal)) } : {}),
    ...(updates.notifications !== undefined ? { notifications: updates.notifications } : {}),
    updatedAt: nowIso,
  };

  if (isFirebaseConfigured && db) {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { ...sanitized, updatedAt: serverTimestamp() });
    if (sanitized.fullName && auth?.currentUser) {
      await updateProfile(auth.currentUser, { displayName: sanitized.fullName });
    }
    const updated = await fetchUserProfile(userId);
    cacheUserProfile(userId, updated);
    return updated;
  }

  const users = readLocalUsers();
  const idx = users.findIndex((u) => u.userId === userId);
  if (idx === -1) {
    throw new Error('User profile not found.');
  }
  users[idx] = { ...users[idx], ...sanitized };
  writeLocalUsers(users);

  const { passwordHash: _ignored, ...safeProfile } = users[idx];
  cacheUserProfile(userId, safeProfile);
  return safeProfile;
}
