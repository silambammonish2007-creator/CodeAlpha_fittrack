import { useState } from 'react';
import { CheckCircle2, LogOut, Save, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, saveProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    stepGoal: String(user?.stepGoal || 10000),
    calorieGoal: String(user?.calorieGoal || 500),
    workoutGoal: String(user?.workoutGoal || 60),
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!form.fullName.trim()) return setError('Full name cannot be empty.');
    const stepGoal = Number(form.stepGoal);
    const calorieGoal = Number(form.calorieGoal);
    const workoutGoal = Number(form.workoutGoal);

    if (!Number.isFinite(stepGoal) || stepGoal < 500) {
      return setError('Daily step goal must be at least 500.');
    }
    if (!Number.isFinite(calorieGoal) || calorieGoal < 50) {
      return setError('Daily calorie goal must be at least 50 kcal.');
    }
    if (!Number.isFinite(workoutGoal) || workoutGoal < 5) {
      return setError('Daily workout duration goal must be at least 5 minutes.');
    }

    setSaving(true);
    try {
      await saveProfile({
        fullName: form.fullName.trim(),
        stepGoal,
        calorieGoal,
        workoutGoal,
      });
      setMessage('Profile and daily goals updated successfully.');
      setEditing(false);
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#151821]">
            My Profile
          </h1>
          <p className="text-sm text-stone-500">
            Manage your athlete profile and customize daily fitness targets.
          </p>
        </div>

        <button type="button" onClick={handleLogout} className="btn-secondary text-red-600 self-start">
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-600" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bento-card p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eceae2] pb-5">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 border border-orange-200">
              <User className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#151821]">{user?.fullName}</h2>
              <p className="text-sm text-stone-500">{user?.email}</p>
            </div>
          </div>

          {!editing && (
            <button type="button" onClick={() => setEditing(true)} className="btn-primary text-xs">
              Edit Profile
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Full Name
              </label>
              <input
                type="text"
                disabled={!editing}
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                className="input-field disabled:opacity-70"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="input-field opacity-60 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Daily Step Goal
              </label>
              <input
                type="number"
                disabled={!editing}
                min="500"
                value={form.stepGoal}
                onChange={(e) => setForm((p) => ({ ...p, stepGoal: e.target.value }))}
                className="input-field metric-num disabled:opacity-70"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Daily Calorie Goal (kcal)
              </label>
              <input
                type="number"
                disabled={!editing}
                min="50"
                value={form.calorieGoal}
                onChange={(e) => setForm((p) => ({ ...p, calorieGoal: e.target.value }))}
                className="input-field metric-num disabled:opacity-70"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Daily Workout Duration Goal (minutes)
              </label>
              <input
                type="number"
                disabled={!editing}
                min="5"
                value={form.workoutGoal}
                onChange={(e) => setForm((p) => ({ ...p, workoutGoal: e.target.value }))}
                className="input-field metric-num disabled:opacity-70"
              />
            </div>
          </div>

          {editing && (
            <div className="flex justify-end gap-3 border-t border-[#eceae2] pt-4">
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setForm({
                    fullName: user?.fullName || '',
                    stepGoal: String(user?.stepGoal || 10000),
                    calorieGoal: String(user?.calorieGoal || 500),
                    workoutGoal: String(user?.workoutGoal || 60),
                  });
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
