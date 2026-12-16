import { useState } from 'react';
import { Bell, CheckCircle2, LogOut, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, saveProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [stepGoal, setStepGoal] = useState(String(user?.stepGoal || 10000));
  const [calorieGoal, setCalorieGoal] = useState(String(user?.calorieGoal || 500));
  const [workoutGoal, setWorkoutGoal] = useState(String(user?.workoutGoal || 60));
  const [notifications, setNotifications] = useState(
    user?.notifications || {
      dailyReminder: true,
      goalAchieved: true,
      weeklySummary: true,
    }
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    setError('');

    if (!fullName.trim()) return setError('Full name is required.');
    const sg = Number(stepGoal);
    const cg = Number(calorieGoal);
    const wg = Number(workoutGoal);
    if (!Number.isFinite(sg) || sg < 500) return setError('Step goal must be at least 500.');
    if (!Number.isFinite(cg) || cg < 50) return setError('Calorie goal must be at least 50.');
    if (!Number.isFinite(wg) || wg < 5) return setError('Workout goal must be at least 5 minutes.');

    setSaving(true);
    try {
      await saveProfile({
        fullName: fullName.trim(),
        stepGoal: sg,
        calorieGoal: cg,
        workoutGoal: wg,
        notifications,
      });
      setSavedMsg('All settings and preferences have been saved.');
    } catch (err) {
      setError(err.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#151821]">
          Settings
        </h1>
        <p className="text-sm text-stone-500">
          Customize your fitness targets, profile details, and notification preferences.
        </p>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-600" />
          <span>{savedMsg}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="bento-card p-6 space-y-6">
        <div className="space-y-4">
          <h2 className="text-base font-bold text-[#151821]">
            Profile & Fitness Goals
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="bento-subcard p-3.5 space-y-2">
              <label className="block text-xs font-semibold text-stone-700">
                Daily Step Goal
              </label>
              <input
                type="number"
                min="500"
                value={stepGoal}
                onChange={(e) => setStepGoal(e.target.value)}
                className="input-field metric-num"
              />
              <input
                type="range"
                min="2000"
                max="25000"
                step="500"
                value={Math.min(25000, Math.max(2000, Number(stepGoal) || 10000))}
                onChange={(e) => setStepGoal(e.target.value)}
                className="w-full accent-teal-600"
              />
            </div>

            <div className="bento-subcard p-3.5 space-y-2">
              <label className="block text-xs font-semibold text-stone-700">
                Daily Calories (kcal)
              </label>
              <input
                type="number"
                min="50"
                value={calorieGoal}
                onChange={(e) => setCalorieGoal(e.target.value)}
                className="input-field metric-num"
              />
              <input
                type="range"
                min="200"
                max="2000"
                step="50"
                value={Math.min(2000, Math.max(200, Number(calorieGoal) || 500))}
                onChange={(e) => setCalorieGoal(e.target.value)}
                className="w-full accent-orange-500"
              />
            </div>

            <div className="bento-subcard p-3.5 space-y-2">
              <label className="block text-xs font-semibold text-stone-700">
                Workout Goal (min)
              </label>
              <input
                type="number"
                min="5"
                value={workoutGoal}
                onChange={(e) => setWorkoutGoal(e.target.value)}
                className="input-field metric-num"
              />
              <input
                type="range"
                min="15"
                max="180"
                step="5"
                value={Math.min(180, Math.max(15, Number(workoutGoal) || 60))}
                onChange={(e) => setWorkoutGoal(e.target.value)}
                className="w-full accent-indigo-600"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-[#eceae2] pt-5 space-y-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-bold text-[#151821]">
              Notification Preferences
            </h2>
          </div>

          {[
            {
              key: 'dailyReminder',
              title: 'Daily Activity Reminder',
              desc: 'Remind me to log daily workouts and step counts',
            },
            {
              key: 'goalAchieved',
              title: 'Goal Achievement Alerts',
              desc: 'Highlight when daily step or calorie targets are met',
            },
            {
              key: 'weeklySummary',
              title: 'Weekly Progress Digest',
              desc: 'Show Monday–Sunday performance comparison summary',
            },
          ].map((pref) => (
            <label
              key={pref.key}
              className="bento-subcard flex cursor-pointer items-center justify-between p-3.5"
            >
              <div>
                <p className="text-sm font-semibold text-[#151821]">{pref.title}</p>
                <p className="text-xs text-stone-500">{pref.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={Boolean(notifications[pref.key])}
                onChange={(e) =>
                  setNotifications((prev) => ({ ...prev, [pref.key]: e.target.checked }))
                }
                className="h-4 w-4 rounded border-stone-300 text-orange-500 focus:ring-orange-500"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eceae2] pt-4">
          <button
            type="button"
            onClick={handleLogout}
            className="btn-secondary text-red-600"
          >
            <LogOut className="h-4 w-4" />
            Account Logout
          </button>

          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
