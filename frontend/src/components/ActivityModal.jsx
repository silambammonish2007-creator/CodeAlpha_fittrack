import { useState } from 'react';
import { X } from 'lucide-react';
import { EXERCISE_CATEGORIES } from '../utils/fitnessUtils';
import { getCategoryMeta } from '../utils/categoryMeta';

export default function ActivityModal({ activity, onClose, onSave }) {
  const [form, setForm] = useState({
    activityName: activity?.activityName || '',
    category: activity?.category || 'Walking',
    activityDate: activity?.activityDate || '',
    startTime: activity?.startTime || '08:00',
    duration: String(activity?.duration ?? ''),
    caloriesBurned: String(activity?.caloriesBurned ?? ''),
    steps: activity?.steps ? String(activity.steps) : '',
    distance: activity?.distance ? String(activity.distance) : '',
    notes: activity?.notes || '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.activityName.trim()) return setError('Activity name is required.');
    if (!form.activityDate) return setError('Date is required.');
    if (!form.startTime) return setError('Start time is required.');

    const durationNum = Number(form.duration);
    if (!Number.isFinite(durationNum) || durationNum < 0 || durationNum > 1440) {
      return setError('Duration must be between 0 and 1,440 minutes.');
    }
    const calNum = Number(form.caloriesBurned);
    if (!Number.isFinite(calNum) || calNum < 0 || calNum > 10000) {
      return setError('Calories burned must be between 0 and 10,000 kcal.');
    }

    setSaving(true);
    try {
      await onSave(activity.activityId, {
        ...form,
        duration: durationNum,
        caloriesBurned: calNum,
        steps: form.steps ? Number(form.steps) : 0,
        distance: form.distance ? Number(form.distance) : 0,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update activity.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="bento-card w-full max-w-xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between border-b border-[#eceae2] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#151821]">Edit Activity</h2>
            <p className="text-xs text-stone-500">Update session metrics and save changes</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-stone-500 hover:bg-stone-100"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              Activity Name *
            </label>
            <input
              type="text"
              name="activityName"
              value={form.activityName}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              Category *
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {EXERCISE_CATEGORIES.map((cat) => {
                const meta = getCategoryMeta(cat);
                const Icon = meta.icon;
                const active = form.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, category: cat }))}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-[#e4e2da] text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="truncate">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">Date *</label>
              <input
                type="date"
                name="activityDate"
                value={form.activityDate}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">Start Time *</label>
              <input
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Duration (min) *
              </label>
              <input
                type="number"
                name="duration"
                min="0"
                max="1440"
                value={form.duration}
                onChange={handleChange}
                className="input-field metric-num"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Calories Burned (kcal) *
              </label>
              <input
                type="number"
                name="caloriesBurned"
                min="0"
                max="10000"
                value={form.caloriesBurned}
                onChange={handleChange}
                className="input-field metric-num"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Steps (optional)
              </label>
              <input
                type="number"
                name="steps"
                min="0"
                value={form.steps}
                onChange={handleChange}
                className="input-field metric-num"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Distance km (optional)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                name="distance"
                value={form.distance}
                onChange={handleChange}
                className="input-field metric-num"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              Notes (optional)
            </label>
            <textarea
              name="notes"
              rows="2"
              value={form.notes}
              onChange={handleChange}
              className="input-field"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#eceae2] pt-4">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
