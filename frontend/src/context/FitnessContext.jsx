import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createActivity,
  deleteActivity,
  getUserActivities,
  updateActivity,
  upsertDailyStepLog,
} from '../services/fitnessService';
import { buildSampleDemoActivities } from '../utils/fitnessUtils';
import { useAuth } from './AuthContext';

const FitnessContext = createContext(null);
const DEMO_DISMISSED_PREFIX = 'ft_demo_dismissed_';

export function FitnessProvider({ children }) {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoPreviewEnabled, setDemoPreviewEnabled] = useState(false);

  const loadActivities = useCallback(async () => {
    if (!user?.userId) {
      setActivities([]);
      setDemoPreviewEnabled(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const list = await getUserActivities(user.userId);
      setActivities(list);

      const dismissed = localStorage.getItem(`${DEMO_DISMISSED_PREFIX}${user.userId}`) === 'true';
      // Only offer sample demo preview when user has zero real records and hasn't dismissed it
      if (list.length === 0 && !dismissed) {
        setDemoPreviewEnabled(true);
      } else {
        setDemoPreviewEnabled(false);
      }
    } catch (err) {
      setError(err.message || 'Failed to load fitness records.');
    } finally {
      setLoading(false);
    }
  }, [user?.userId]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const dismissDemoPreview = useCallback(() => {
    if (user?.userId) {
      localStorage.setItem(`${DEMO_DISMISSED_PREFIX}${user.userId}`, 'true');
    }
    setDemoPreviewEnabled(false);
  }, [user?.userId]);

  const enableDemoPreview = useCallback(() => {
    if (activities.length > 0) return;
    if (user?.userId) {
      localStorage.removeItem(`${DEMO_DISMISSED_PREFIX}${user.userId}`);
    }
    setDemoPreviewEnabled(true);
  }, [activities.length, user?.userId]);

  const addActivity = useCallback(
    async (payload) => {
      if (!user?.userId) throw new Error('Please sign in first.');
      const created = await createActivity(user.userId, payload);
      setActivities((prev) => [created, ...prev]);
      // Real user activity immediately replaces demo preview
      dismissDemoPreview();
      return created;
    },
    [user?.userId, dismissDemoPreview]
  );

  const editActivity = useCallback(
    async (activityId, updates) => {
      if (!user?.userId) throw new Error('Please sign in first.');
      const updated = await updateActivity(user.userId, activityId, updates);
      setActivities((prev) => prev.map((a) => (a.activityId === activityId ? updated : a)));
      return updated;
    },
    [user?.userId]
  );

  const removeActivity = useCallback(
    async (activityId) => {
      if (!user?.userId) throw new Error('Please sign in first.');
      await deleteActivity(user.userId, activityId);
      setActivities((prev) => prev.filter((a) => a.activityId !== activityId));
    },
    [user?.userId]
  );

  const saveDailySteps = useCallback(
    async ({ date, steps, mode }) => {
      if (!user?.userId) throw new Error('Please sign in first.');
      const saved = await upsertDailyStepLog(user.userId, activities, { date, steps, mode });
      setActivities((prev) => {
        const exists = prev.some((a) => a.activityId === saved.activityId);
        if (exists) {
          return prev.map((a) => (a.activityId === saved.activityId ? saved : a));
        }
        return [saved, ...prev];
      });
      dismissDemoPreview();
      return saved;
    },
    [user?.userId, activities, dismissDemoPreview]
  );

  const demoActivities = useMemo(() => buildSampleDemoActivities(new Date()), []);

  // Strict separation: never mix demo records with actual user records.
  const isShowingDemo = demoPreviewEnabled && activities.length === 0;
  const dashboardActivities = isShowingDemo ? demoActivities : activities;

  return (
    <FitnessContext.Provider
      value={{
        activities,
        dashboardActivities,
        isShowingDemo,
        loading,
        error,
        reloadActivities: loadActivities,
        addActivity,
        editActivity,
        removeActivity,
        saveDailySteps,
        dismissDemoPreview,
        enableDemoPreview,
      }}
    >
      {children}
    </FitnessContext.Provider>
  );
}

export function useFitness() {
  const ctx = useContext(FitnessContext);
  if (!ctx) throw new Error('useFitness must be used within FitnessProvider');
  return ctx;
}
