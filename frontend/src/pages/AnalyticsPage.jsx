import { useMemo, useState } from 'react';
import { Clock, Dumbbell, Flame, Footprints } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import CircularProgress from '../components/CircularProgress';
import DemoBanner from '../components/DemoBanner';
import ProgressBar from '../components/ProgressBar';
import { useAuth } from '../context/AuthContext';
import { useFitness } from '../context/FitnessContext';
import {
  aggregateWeeklyMetrics,
  getLastNDaysDates,
  getLocalDateString,
  isWorkoutActivity,
} from '../utils/fitnessUtils';

const PERIODS = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
];

export default function AnalyticsPage() {
  const { user } = useAuth();
  const { dashboardActivities, isShowingDemo } = useFitness();
  const [period, setPeriod] = useState('weekly');

  const todayStr = getLocalDateString();
  const stepGoal = Number(user?.stepGoal || 10000);
  const calorieGoal = Number(user?.calorieGoal || 500);
  const workoutGoal = Number(user?.workoutGoal || 60);

  const periodData = useMemo(() => {
    if (period === 'daily') {
      const todayActs = dashboardActivities.filter((a) => a.activityDate === todayStr);
      if (todayActs.length === 0) {
        return [{ label: 'Today', steps: 0, calories: 0, duration: 0, workouts: 0 }];
      }
      return todayActs.map((a) => ({
        label: a.startTime || a.activityName,
        steps: Number(a.steps || 0),
        calories: Number(a.caloriesBurned || 0),
        duration: Number(a.duration || 0),
        workouts: isWorkoutActivity(a) ? 1 : 0,
      }));
    }

    if (period === 'weekly') {
      return aggregateWeeklyMetrics(dashboardActivities).map((d) => ({
        label: d.day,
        steps: d.steps,
        calories: d.calories,
        duration: d.duration,
        workouts: d.workouts,
      }));
    }

    const last30 = getLastNDaysDates(30);
    const map = new Map();
    last30.forEach((d) => {
      map.set(d.date, { label: d.label, steps: 0, calories: 0, duration: 0, workouts: 0 });
    });
    dashboardActivities.forEach((a) => {
      const slot = map.get(a.activityDate);
      if (!slot) return;
      slot.steps += Number(a.steps || 0);
      slot.calories += Number(a.caloriesBurned || 0);
      slot.duration += Number(a.duration || 0);
      if (isWorkoutActivity(a)) slot.workouts += 1;
    });
    return Array.from(map.values());
  }, [dashboardActivities, period, todayStr]);

  const totals = useMemo(
    () =>
      periodData.reduce(
        (acc, row) => {
          acc.steps += row.steps;
          acc.calories += row.calories;
          acc.duration += row.duration;
          acc.workouts += row.workouts;
          return acc;
        },
        { steps: 0, calories: 0, duration: 0, workouts: 0 }
      ),
    [periodData]
  );

  const categoryBreakdown = useMemo(() => {
    const counts = new Map();
    dashboardActivities.forEach((a) => {
      if (!isWorkoutActivity(a)) return;
      counts.set(a.category, (counts.get(a.category) || 0) + Number(a.duration || 0));
    });
    const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    const totalMins = entries.reduce((sum, [, v]) => sum + v, 0) || 1;
    return entries.map(([cat, mins]) => ({ cat, mins, pct: Math.round((mins / totalMins) * 100) }));
  }, [dashboardActivities]);

  const multiplier = period === 'daily' ? 1 : period === 'weekly' ? 7 : 30;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#151821]">
            Progress & Analytics
          </h1>
          <p className="text-sm text-stone-500">
            Interactive visualizations across daily, weekly, and monthly fitness records{' '}
            {isShowingDemo ? '(Sample Preview)' : ''}.
          </p>
        </div>

        <div className="grid grid-cols-3 w-full sm:w-auto sm:inline-flex rounded-xl border border-[#e4e2da] bg-white p-1 self-start">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPeriod(p.key)}
              className={`pill-tab ${
                period === p.key
                  ? 'bg-[#151821] text-white shadow-sm'
                  : 'text-stone-500 hover:text-[#151821]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <DemoBanner />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="bento-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Total Steps
            </p>
            <p className="metric-num mt-1.5 text-2xl font-bold text-[#151821]">
              {totals.steps.toLocaleString()}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 border border-teal-200">
            <Footprints className="h-5 w-5" />
          </div>
        </div>

        <div className="bento-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Total Calories
            </p>
            <p className="metric-num mt-1.5 text-2xl font-bold text-[#151821]">
              {totals.calories.toLocaleString()} <span className="text-xs font-sans font-normal text-stone-400">kcal</span>
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600 border border-orange-200">
            <Flame className="h-5 w-5" />
          </div>
        </div>

        <div className="bento-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Workout Duration
            </p>
            <p className="metric-num mt-1.5 text-2xl font-bold text-[#151821]">
              {totals.duration.toLocaleString()} <span className="text-xs font-sans font-normal text-stone-400">min</span>
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        <div className="bento-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Completed Workouts
            </p>
            <p className="metric-num mt-1.5 text-2xl font-bold text-[#151821]">
              {totals.workouts}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 border border-teal-200">
            <Dumbbell className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="bento-card p-6 lg:col-span-2">
          <h2 className="text-base font-bold text-[#151821]">
            Goal Progress ({period.charAt(0).toUpperCase() + period.slice(1)})
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-3 place-items-center">
            <CircularProgress
              value={totals.steps}
              max={stepGoal * multiplier}
              color="#0d9488"
              label="Steps Target"
              sublabel={`${(stepGoal * multiplier).toLocaleString()} goal`}
            />
            <CircularProgress
              value={totals.calories}
              max={calorieGoal * multiplier}
              color="#f97316"
              label="Calories Target"
              sublabel={`${(calorieGoal * multiplier).toLocaleString()} kcal`}
            />
            <CircularProgress
              value={totals.duration}
              max={workoutGoal * multiplier}
              color="#4f46e5"
              label="Duration Target"
              sublabel={`${(workoutGoal * multiplier).toLocaleString()} min`}
            />
          </div>
        </div>

        <div className="bento-card p-6">
          <h2 className="text-base font-bold text-[#151821]">Training Mix</h2>
          <p className="text-xs text-stone-500">Minutes spent per exercise category</p>
          {categoryBreakdown.length === 0 ? (
            <p className="mt-6 text-xs text-stone-500">
              Log workouts to view category breakdown.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {categoryBreakdown.map(({ cat, mins, pct }) => (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#151821]">{cat}</span>
                    <span className="metric-num text-stone-500">
                      {mins}m ({pct}%)
                    </span>
                  </div>
                  <ProgressBar value={pct} max={100} color="indigo" height="h-1.5" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="bento-card p-5">
          <h2 className="text-base font-bold text-[#151821]">Steps Comparison</h2>
          <p className="text-xs text-stone-500">Steps recorded across the selected window</p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={periodData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5dc" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e4e2da',
                    borderRadius: '12px',
                    color: '#151821',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="steps" fill="#0d9488" radius={[6, 6, 2, 2]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bento-card p-5">
          <h2 className="text-base font-bold text-[#151821]">Calories & Duration Trend</h2>
          <p className="text-xs text-stone-500">
            Calories burned (kcal) and workout duration (min)
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={periodData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5dc" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e4e2da',
                    borderRadius: '12px',
                    color: '#151821',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="calories"
                  name="Calories (kcal)"
                  stroke="#f97316"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="duration"
                  name="Duration (min)"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
