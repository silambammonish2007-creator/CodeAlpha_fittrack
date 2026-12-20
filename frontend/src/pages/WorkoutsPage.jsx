import { useMemo, useState } from 'react';
import { Clock, Dumbbell, Edit3, Flame, PlusCircle, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import ActivityModal from '../components/ActivityModal';
import { useFitness } from '../context/FitnessContext';
import { getCategoryMeta } from '../utils/categoryMeta';
import { EXERCISE_CATEGORIES, isWorkoutActivity } from '../utils/fitnessUtils';

export default function WorkoutsPage() {
  const { activities, loading, editActivity, removeActivity } = useFitness();
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [editing, setEditing] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState('');

  const workouts = useMemo(() => activities.filter(isWorkoutActivity), [activities]);

  const filteredWorkouts = useMemo(() => {
    return workouts.filter((w) => {
      if (categoryFilter !== 'All' && w.category !== categoryFilter) return false;
      if (dateFilter && w.activityDate !== dateFilter) return false;
      return true;
    });
  }, [workouts, categoryFilter, dateFilter]);

  const summary = useMemo(() => {
    return filteredWorkouts.reduce(
      (acc, w) => {
        acc.totalWorkouts += 1;
        acc.totalDuration += Number(w.duration || 0);
        acc.totalCalories += Number(w.caloriesBurned || 0);
        return acc;
      },
      { totalWorkouts: 0, totalDuration: 0, totalCalories: 0 }
    );
  }, [filteredWorkouts]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F4F7F2]">
            Workout History
          </h1>
          <p className="text-sm text-[#A1ADA5]">
            Filter workouts by category or date, inspect totals, and edit records.
          </p>
        </div>
        <Link to="/add-activity" className="btn-primary text-xs self-start">
          <PlusCircle className="h-4 w-4" />
          Add New Workout
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="bento-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A1ADA5]">
              Total Workouts
            </p>
            <p className="metric-num mt-1.5 text-3xl font-bold text-[#F4F7F2]">
              {summary.totalWorkouts}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B6F23A]/12 text-[#B6F23A] border border-[#B6F23A]/25">
            <Dumbbell className="h-5 w-5" />
          </div>
        </div>

        <div className="bento-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A1ADA5]">
              Total Duration
            </p>
            <p className="metric-num mt-1.5 text-3xl font-bold text-[#F4F7F2]">
              {summary.totalDuration.toLocaleString()} <span className="text-xs font-sans font-normal text-[#69766E]">min</span>
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#38C982]/12 text-[#38C982] border border-[#38C982]/25">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        <div className="bento-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A1ADA5]">
              Calories Burned
            </p>
            <p className="metric-num mt-1.5 text-3xl font-bold text-[#F4F7F2]">
              {summary.totalCalories.toLocaleString()} <span className="text-xs font-sans font-normal text-[#69766E]">kcal</span>
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#78D64B]/12 text-[#78D64B] border border-[#78D64B]/25">
            <Flame className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="bento-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {['All', ...EXERCISE_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`shrink-0 rounded-full border px-3 py-1.5 sm:py-1 text-xs font-semibold transition ${
                  categoryFilter === cat
                    ? 'border-[#B6F23A] bg-[#B6F23A] text-[#0B0F0E]'
                    : 'border-[#29362F] bg-[#121A17] text-[#A1ADA5] hover:text-[#F4F7F2]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input-field py-1.5 text-sm sm:text-xs"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="btn-secondary min-h-[38px] py-1.5 px-3 text-xs"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bento-card p-5">
        {loading ? (
          <p className="py-10 text-center text-sm text-[#A1ADA5]">Loading workouts...</p>
        ) : filteredWorkouts.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-[#F4F7F2]">No workouts found</p>
            <p className="mt-1 text-xs text-[#A1ADA5]">
              Add a new workout or adjust your category/date filters.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredWorkouts.map((w) => {
              const meta = getCategoryMeta(w.category);
              const Icon = meta.icon;
              const isConfirming = confirmDeleteId === w.activityId;

              return (
                <div
                  key={w.activityId}
                  className="bento-subcard flex flex-col gap-3 p-4 hover:border-[#3A4D43] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta.iconBgClass}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-[#F4F7F2]">{w.activityName}</p>
                        <span className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}>
                          {w.category}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#69766E]">
                        {w.activityDate} • {w.startTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                    <div className="flex items-center gap-2">
                      <span className="metric-num rounded-lg bg-[#19231F] border border-[#29362F] px-2.5 py-1 text-xs font-semibold text-[#38C982]">
                        {w.duration} min
                      </span>
                      <span className="metric-num rounded-lg bg-[#19231F] border border-[#29362F] px-2.5 py-1 text-xs font-semibold text-[#78D64B]">
                        {Number(w.caloriesBurned || 0).toLocaleString()} kcal
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(w)}
                        className="rounded-xl border border-[#29362F] bg-[#19231F] p-2 text-[#A1ADA5] hover:border-[#B6F23A]/50 hover:text-[#B6F23A]"
                        title="Edit workout"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      {isConfirming ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => removeActivity(w.activityId)}
                            className="rounded-lg bg-[#F05252] px-2.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId('')}
                            className="rounded-lg border border-[#29362F] bg-[#19231F] px-2 py-1.5 text-xs text-[#A1ADA5]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(w.activityId)}
                          className="rounded-xl border border-[#29362F] bg-[#19231F] p-2 text-[#A1ADA5] hover:border-[#F05252]/50 hover:text-[#F05252]"
                          title="Delete workout"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editing && (
        <ActivityModal
          activity={editing}
          onClose={() => setEditing(null)}
          onSave={editActivity}
        />
      )}
    </div>
  );
}
