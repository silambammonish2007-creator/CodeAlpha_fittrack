import { useState } from 'react';
import { CheckCircle2, Clock, Flame, Footprints, PlusCircle, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFitness } from '../context/FitnessContext';
import { getCategoryMeta } from '../utils/categoryMeta';
import { EXERCISE_CATEGORIES, getLocalDateString } from '../utils/fitnessUtils';

function createInitialForm() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return {
    activityName: '',
    category: 'Walking',
    activityDate: getLocalDateString(now),
    startTime: `${hh}:${mm}`,
    duration: '',
    caloriesBurned: '',
    steps: '',
    distance: '',
    notes: '',
  };
}

export default function AddActivityPage() {
  const { addActivity } = useFitness();
  const navigate = useNavigate();

  const [form, setForm] = useState(createInitialForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setSuccessMsg('');
    setSubmitError('');
  };

  const validate = () => {
    const next = {};
    if (!form.activityName.trim()) next.activityName = 'Please enter an activity name.';
    if (!EXERCISE_CATEGORIES.includes(form.category)) next.category = 'Choose a valid category.';
    if (!form.activityDate) next.activityDate = 'Please select a date.';
    if (!form.startTime) next.startTime = 'Please select a start time.';

    const durationNum = Number(form.duration);
    if (form.duration === '' || !Number.isFinite(durationNum) || durationNum <= 0 || durationNum > 1440) {
      next.duration = 'Duration must be between 1 and 1,440 minutes.';
    }

    const caloriesNum = Number(form.caloriesBurned);
    if (form.caloriesBurned === '' || !Number.isFinite(caloriesNum) || caloriesNum < 0 || caloriesNum > 10000) {
      next.caloriesBurned = 'Calories burned must be between 0 and 10,000 kcal.';
    }

    if (form.steps !== '') {
      const stepsNum = Number(form.steps);
      if (!Number.isFinite(stepsNum) || stepsNum < 0 || stepsNum > 200000) {
        next.steps = 'Steps must be between 0 and 200,000.';
      }
    }

    if (form.distance !== '') {
      const distNum = Number(form.distance);
      if (!Number.isFinite(distNum) || distNum < 0 || distNum > 500) {
        next.distance = 'Distance must be between 0 and 500 km.';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError('');
    setSuccessMsg('');

    try {
      await addActivity({
        activityName: form.activityName.trim(),
        category: form.category,
        activityDate: form.activityDate,
        startTime: form.startTime,
        duration: Number(form.duration),
        caloriesBurned: Number(form.caloriesBurned),
        steps: form.steps !== '' ? Number(form.steps) : 0,
        distance: form.distance !== '' ? Number(form.distance) : 0,
        notes: form.notes.trim(),
      });
      setSuccessMsg('Activity saved! Your dashboard and analytics have been updated.');
      setForm(createInitialForm());
    } catch (err) {
      setSubmitError(err.message || 'Unable to save activity. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(createInitialForm());
    setErrors({});
    setSubmitError('');
    setSuccessMsg('');
  };

  const selectedMeta = getCategoryMeta(form.category);
  const SelectedIcon = selectedMeta.icon;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F4F7F2]">
            Log New Activity
          </h1>
          <p className="text-sm text-[#A1ADA5]">
            Select a category, enter session metrics, and save directly to your fitness timeline.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="btn-secondary text-xs self-start"
        >
          Back to Dashboard
        </button>
      </div>

      {successMsg && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#38C982]/40 bg-[#38C982]/12 p-4 text-sm text-[#38C982]">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="text-xs font-bold text-[#D9FF75] underline hover:no-underline"
          >
            View Dashboard →
          </button>
        </div>
      )}

      {submitError && (
        <div className="rounded-xl border border-[#F05252]/40 bg-[#F05252]/12 p-4 text-sm text-[#F05252]">
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} noValidate className="bento-card p-6 lg:col-span-2 space-y-5">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#A1ADA5]">
              1. Choose Exercise Category *
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {EXERCISE_CATEGORIES.map((cat) => {
                const meta = getCategoryMeta(cat);
                const Icon = meta.icon;
                const active = form.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, category: cat }))}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[#B6F23A] bg-[#B6F23A]/15 text-[#B6F23A]'
                        : 'border-[#29362F] bg-[#121A17] text-[#A1ADA5] hover:text-[#F4F7F2]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
            {errors.category && <p className="mt-1 text-xs text-[#F05252]">{errors.category}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="activityName" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                Activity Name *
              </label>
              <input
                id="activityName"
                name="activityName"
                type="text"
                placeholder="e.g., Morning 5K Run, Push Day Strength"
                value={form.activityName}
                onChange={handleChange}
                className="input-field"
                required
              />
              {errors.activityName && (
                <p className="mt-1 text-xs text-[#F05252]">{errors.activityName}</p>
              )}
            </div>

            <div>
              <label htmlFor="activityDate" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                Date *
              </label>
              <input
                id="activityDate"
                name="activityDate"
                type="date"
                value={form.activityDate}
                onChange={handleChange}
                className="input-field"
                required
              />
              {errors.activityDate && (
                <p className="mt-1 text-xs text-[#F05252]">{errors.activityDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="startTime" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                Start Time *
              </label>
              <input
                id="startTime"
                name="startTime"
                type="time"
                value={form.startTime}
                onChange={handleChange}
                className="input-field"
                required
              />
              {errors.startTime && (
                <p className="mt-1 text-xs text-[#F05252]">{errors.startTime}</p>
              )}
            </div>

            <div>
              <label htmlFor="duration" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                Duration (minutes) *
              </label>
              <input
                id="duration"
                name="duration"
                type="number"
                min="1"
                max="1440"
                placeholder="45"
                value={form.duration}
                onChange={handleChange}
                className="input-field metric-num"
                required
              />
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {[15, 30, 45, 60, 90].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setForm((p) => ({ ...p, duration: String(mins) }));
                      setErrors((e) => ({ ...e, duration: '' }));
                    }}
                    className="rounded-lg border border-[#29362F] bg-[#121A17] px-2.5 py-0.5 text-[11px] font-semibold text-[#A1ADA5] hover:border-[#B6F23A]/50 hover:text-[#B6F23A]"
                  >
                    {mins}m
                  </button>
                ))}
              </div>
              {errors.duration && <p className="mt-1 text-xs text-[#F05252]">{errors.duration}</p>}
            </div>

            <div>
              <label htmlFor="caloriesBurned" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                Calories Burned (kcal) *
              </label>
              <input
                id="caloriesBurned"
                name="caloriesBurned"
                type="number"
                min="0"
                max="10000"
                placeholder="320"
                value={form.caloriesBurned}
                onChange={handleChange}
                className="input-field metric-num"
                required
              />
              {errors.caloriesBurned && (
                <p className="mt-1 text-xs text-[#F05252]">{errors.caloriesBurned}</p>
              )}
            </div>

            <div>
              <label htmlFor="steps" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                Steps <span className="text-[#69766E] font-normal">(optional)</span>
              </label>
              <input
                id="steps"
                name="steps"
                type="number"
                min="0"
                placeholder="e.g., 6500"
                value={form.steps}
                onChange={handleChange}
                className="input-field metric-num"
              />
              {errors.steps && <p className="mt-1 text-xs text-[#F05252]">{errors.steps}</p>}
            </div>

            <div>
              <label htmlFor="distance" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                Distance in km <span className="text-[#69766E] font-normal">(optional)</span>
              </label>
              <input
                id="distance"
                name="distance"
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g., 4.8"
                value={form.distance}
                onChange={handleChange}
                className="input-field metric-num"
              />
              {errors.distance && <p className="mt-1 text-xs text-[#F05252]">{errors.distance}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="notes" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                Notes <span className="text-[#69766E] font-normal">(optional)</span>
              </label>
              <textarea
                id="notes"
                name="notes"
                rows="3"
                placeholder="How did the session feel? Any milestones or notes?"
                value={form.notes}
                onChange={handleChange}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#29362F] pt-4">
            <button type="button" onClick={handleReset} className="btn-secondary">
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              {submitting ? 'Saving...' : 'Save Activity'}
            </button>
          </div>
        </form>

        {/* Live Session Preview */}
        <div className="bento-card p-6 h-fit space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#69766E]">
              Live Session Preview
            </p>
            <h2 className="mt-1 text-sm font-bold text-[#F4F7F2]">
              How it appears in your feed
            </h2>
          </div>

          <div className="bento-subcard p-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${selectedMeta.iconBgClass}`}>
                <SelectedIcon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#F4F7F2]">
                  {form.activityName.trim() || 'Untitled Activity'}
                </p>
                <span className={`mt-1 inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold ${selectedMeta.badgeClass}`}>
                  {form.category}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-[#29362F] bg-[#19231F] p-2">
                <Clock className="mx-auto h-3.5 w-3.5 text-[#38C982]" />
                <p className="metric-num mt-1 text-xs font-bold text-[#F4F7F2]">
                  {form.duration || '0'}m
                </p>
              </div>
              <div className="rounded-lg border border-[#29362F] bg-[#19231F] p-2">
                <Flame className="mx-auto h-3.5 w-3.5 text-[#78D64B]" />
                <p className="metric-num mt-1 text-xs font-bold text-[#F4F7F2]">
                  {form.caloriesBurned || '0'}
                </p>
              </div>
              <div className="rounded-lg border border-[#29362F] bg-[#19231F] p-2">
                <Footprints className="mx-auto h-3.5 w-3.5 text-[#B6F23A]" />
                <p className="metric-num mt-1 text-xs font-bold text-[#F4F7F2]">
                  {form.steps ? Number(form.steps).toLocaleString() : '—'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#69766E]">
              <span>{form.activityDate}</span>
              <span>{form.startTime}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
