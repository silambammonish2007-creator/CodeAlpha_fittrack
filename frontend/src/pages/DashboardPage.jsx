import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Dumbbell,
  Flame,
  Footprints,
  Plus,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import WeeklyActivityChart from '../charts/WeeklyActivityChart';
import CircularProgress from '../components/CircularProgress';
import DemoBanner from '../components/DemoBanner';
import ProgressBar from '../components/ProgressBar';
import SummaryCard from '../components/SummaryCard';
import { useAuth } from '../context/AuthContext';
import { useFitness } from '../context/FitnessContext';
import { getCategoryMeta } from '../utils/categoryMeta';
import {
  aggregateWeeklyMetrics,
  formatReadableDate,
  getDailyMotivation,
  getGreeting,
  getLocalDateString,
  summarizeActivitiesForDate,
} from '../utils/fitnessUtils';

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    activities,
    dashboardActivities,
    isShowingDemo,
    loading,
    error,
    saveDailySteps,
    enableDemoPreview,
  } = useFitness();

  const [motivation, setMotivation] = useState(() => getDailyMotivation());
  const [quickAddingSteps, setQuickAddingSteps] = useState(false);

  useEffect(() => {
    const isLocalHost =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const configuredApi = import.meta.env.VITE_API_BASE_URL;
    if (!configuredApi && !isLocalHost) return undefined;

    const apiBase = configuredApi || '/api';
    let cancelled = false;
    fetch(`${apiBase}/motivation`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.ok && data.message) {
          setMotivation(data.message);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const todayStr = getLocalDateString();
  const stepGoal = Number(user?.stepGoal || 10000);
  const calorieGoal = Number(user?.calorieGoal || 500);
  const workoutGoal = Number(user?.workoutGoal || 60);

  const todaySummary = useMemo(
    () => summarizeActivitiesForDate(dashboardActivities, todayStr),
    [dashboardActivities, todayStr]
  );

  const weeklyData = useMemo(
    () => aggregateWeeklyMetrics(dashboardActivities),
    [dashboardActivities]
  );

  const weeklyTotals = useMemo(
    () =>
      weeklyData.reduce(
        (acc, day) => {
          acc.steps += day.steps;
          acc.calories += day.calories;
          acc.duration += day.duration;
          acc.workouts += day.workouts;
          return acc;
        },
        { steps: 0, calories: 0, duration: 0, workouts: 0 }
      ),
    [weeklyData]
  );

  const recentActivities = useMemo(
    () => dashboardActivities.slice(0, 5),
    [dashboardActivities]
  );

  const handleQuickAddSteps = async (amount) => {
    if (quickAddingSteps) return;
    setQuickAddingSteps(true);
    try {
      await saveDailySteps({ date: todayStr, steps: amount, mode: 'add' });
    } finally {
      setQuickAddingSteps(false);
    }
  };

  const remainingSteps = Math.max(0, stepGoal - todaySummary.steps);
  const remainingCalories = Math.max(0, calorieGoal - todaySummary.calories);
  const remainingDuration = Math.max(0, workoutGoal - todaySummary.duration);

  const overallDailyScore = Math.round(
    (Math.min(1, todaySummary.steps / stepGoal) +
      Math.min(1, todaySummary.calories / calorieGoal) +
      Math.min(1, todaySummary.duration / workoutGoal)) *
      (100 / 3)
  );

  return (
    <div className="space-y-6">
      {/* Top Bento Hero + Daily Goal Triad */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="bento-card relative overflow-hidden p-6 lg:col-span-2 flex flex-col justify-between gap-6 bg-gradient-to-br from-white via-white to-orange-50/60">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-orange-200 bg-orange-50 px-3 py-0.5 text-[11px] font-bold text-orange-700">
                {formatReadableDate()}
              </span>
              {!isShowingDemo && activities.length === 0 && (
                <button
                  type="button"
                  onClick={enableDemoPreview}
                  className="rounded-full border border-[#dcd9cf] bg-[#faf9f5] px-3 py-0.5 text-[11px] font-semibold text-stone-600 hover:bg-[#f0eee6]"
                >
                  Preview Sample Data
                </button>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#151821] sm:text-3xl">
              {getGreeting()}, {user?.fullName || 'Athlete'}
            </h1>
            <p className="mt-2 flex items-start gap-2 text-sm text-stone-600">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
              <span>{motivation}</span>
            </p>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#eceae2] pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-full text-[11px] font-bold uppercase tracking-wider text-stone-400 sm:w-auto sm:mr-1">
                Quick Log:
              </span>
              <button
                type="button"
                disabled={quickAddingSteps}
                onClick={() => handleQuickAddSteps(1000)}
                className="btn-secondary flex-1 sm:flex-initial py-2 px-3 text-xs"
              >
                <Plus className="h-3.5 w-3.5 text-teal-600" />
                1,000 Steps
              </button>
              <button
                type="button"
                disabled={quickAddingSteps}
                onClick={() => handleQuickAddSteps(2500)}
                className="btn-secondary flex-1 sm:flex-initial py-2 px-3 text-xs"
              >
                <Plus className="h-3.5 w-3.5 text-teal-600" />
                2,500 Steps
              </button>
            </div>

            <Link to="/add-activity" className="btn-primary w-full sm:w-auto py-2.5 sm:py-2 px-4 text-xs">
              <PlusCircle className="h-4 w-4" />
              New Workout / Activity
            </Link>
          </div>
        </div>

        {/* Daily Goal Triad */}
        <div className="bento-card p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#151821]">Today&apos;s Readiness</h2>
              <p className="text-[11px] text-stone-500">Daily goal completion triad</p>
            </div>
            <span className="metric-num rounded-lg bg-teal-50 border border-teal-200 px-2.5 py-1 text-xs font-bold text-teal-700">
              {overallDailyScore}% Score
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-around gap-3 py-1 sm:grid sm:grid-cols-3 sm:gap-2 sm:place-items-center">
            <CircularProgress
              value={todaySummary.steps}
              max={stepGoal}
              size={84}
              strokeWidth={8}
              color="#0d9488"
              label="Steps"
            />
            <CircularProgress
              value={todaySummary.calories}
              max={calorieGoal}
              size={84}
              strokeWidth={8}
              color="#f97316"
              label="Kcal"
            />
            <CircularProgress
              value={todaySummary.duration}
              max={workoutGoal}
              size={84}
              strokeWidth={8}
              color="#4f46e5"
              label="Min"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-stone-500 border-t border-[#eceae2] pt-3">
            <span>Weekly total: {weeklyTotals.steps.toLocaleString()} steps</span>
            <Link to="/analytics" className="font-bold text-orange-600 hover:text-orange-500">
              Analytics →
            </Link>
          </div>
        </div>
      </section>

      <DemoBanner />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* 4 Daily Activity Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Steps Taken"
          value={todaySummary.steps.toLocaleString()}
          unit="steps"
          progressValue={todaySummary.steps}
          progressMax={stepGoal}
          remainingLabel={
            remainingSteps === 0
              ? `Goal of ${stepGoal.toLocaleString()} reached`
              : `${remainingSteps.toLocaleString()} left of ${stepGoal.toLocaleString()}`
          }
          accent="teal"
          icon={Footprints}
        />
        <SummaryCard
          title="Calories Burned"
          value={todaySummary.calories.toLocaleString()}
          unit="kcal"
          progressValue={todaySummary.calories}
          progressMax={calorieGoal}
          remainingLabel={
            remainingCalories === 0
              ? `Goal of ${calorieGoal.toLocaleString()} kcal reached`
              : `${remainingCalories.toLocaleString()} left of ${calorieGoal} kcal`
          }
          accent="coral"
          icon={Flame}
        />
        <SummaryCard
          title="Workout Duration"
          value={todaySummary.duration.toLocaleString()}
          unit="min"
          progressValue={todaySummary.duration}
          progressMax={workoutGoal}
          remainingLabel={
            remainingDuration === 0
              ? `Goal of ${workoutGoal} min reached`
              : `${remainingDuration} min left of ${workoutGoal} min`
          }
          accent="indigo"
          icon={Clock}
        />
        <SummaryCard
          title="Active Workouts"
          value={todaySummary.workouts}
          unit={todaySummary.workouts === 1 ? 'session' : 'sessions'}
          subtitle={
            todaySummary.workouts > 0
              ? `${weeklyTotals.workouts} completed this week`
              : 'Log a workout to start today'
          }
          accent="teal"
          icon={Dumbbell}
        />
      </section>

      {/* Weekly Chart + Activity Progress */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <WeeklyActivityChart
            data={weeklyData}
            goals={{ stepGoal, calorieGoal, workoutGoal }}
          />
        </div>

        <div className="bento-card p-5 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-base font-bold text-[#151821]">Activity Progress</h2>
            <p className="text-xs text-stone-500">Daily progress & weekly comparison</p>
          </div>

          <div className="space-y-3.5">
            <div className="bento-subcard p-3.5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#151821]">Daily Steps</span>
                <span className="metric-num text-teal-700 font-bold">
                  {todaySummary.steps.toLocaleString()} / {stepGoal.toLocaleString()}
                </span>
              </div>
              <ProgressBar value={todaySummary.steps} max={stepGoal} color="teal" />
            </div>

            <div className="bento-subcard p-3.5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#151821]">Daily Calories</span>
                <span className="metric-num text-orange-600 font-bold">
                  {todaySummary.calories.toLocaleString()} / {calorieGoal.toLocaleString()} kcal
                </span>
              </div>
              <ProgressBar value={todaySummary.calories} max={calorieGoal} color="coral" />
            </div>

            <div className="bento-subcard p-3.5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#151821]">Workout Time</span>
                <span className="metric-num text-indigo-700 font-bold">
                  {todaySummary.duration} / {workoutGoal} min
                </span>
              </div>
              <ProgressBar value={todaySummary.duration} max={workoutGoal} color="indigo" />
            </div>

            <div className="bento-subcard p-3.5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#151821]">Weekly Steps Target</span>
                <span className="metric-num text-stone-700 font-semibold">
                  {weeklyTotals.steps.toLocaleString()} / {(stepGoal * 7).toLocaleString()}
                </span>
              </div>
              <ProgressBar value={weeklyTotals.steps} max={stepGoal * 7} color="teal" />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Weekly Calories: <strong className="metric-num text-[#151821]">{weeklyTotals.calories.toLocaleString()} kcal</strong></span>
            <span>Duration: <strong className="metric-num text-[#151821]">{weeklyTotals.duration} min</strong></span>
          </div>
        </div>
      </section>

      {/* Recent Activities Feed */}
      <section className="bento-card p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#151821]">Recent Activities</h2>
            <p className="text-xs text-stone-500">
              Latest 5 sessions {isShowingDemo ? '(Sample Preview)' : ''}
            </p>
          </div>
          <Link
            to="/activities"
            className="inline-flex items-center gap-1 rounded-xl border border-[#dcd9cf] bg-white px-3 py-1.5 text-xs font-semibold text-[#151821] transition hover:bg-[#f4f3ee]"
          >
            View All Activities
            <ArrowUpRight className="h-3.5 w-3.5 text-orange-500" />
          </Link>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-stone-500">Loading activities...</div>
        ) : recentActivities.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#d6d3c8] p-8 text-center">
            <p className="text-sm font-semibold text-[#151821]">No activities recorded yet</p>
            <p className="mt-1 text-xs text-stone-500">
              Record a workout or log your steps to start building your timeline.
            </p>
            <Link to="/add-activity" className="btn-primary mt-4 text-xs">
              <PlusCircle className="h-4 w-4" />
              Log First Activity
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentActivities.map((item) => {
              const meta = getCategoryMeta(item.category);
              const Icon = meta.icon;
              return (
                <div
                  key={item.activityId}
                  className="bento-subcard flex flex-col gap-3 p-3.5 transition hover:border-[#d2cfc3] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.iconBgClass}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-[#151821]">
                          {item.activityName}
                        </p>
                        <span
                          className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                        >
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {item.activityDate} at {item.startTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <span className="metric-num rounded-lg bg-indigo-50 border border-indigo-200/70 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                      {item.duration} min
                    </span>
                    <span className="metric-num rounded-lg bg-orange-50 border border-orange-200/70 px-2.5 py-1 text-xs font-semibold text-orange-700">
                      {Number(item.caloriesBurned || 0).toLocaleString()} kcal
                    </span>
                    {Number(item.steps || 0) > 0 && (
                      <span className="metric-num rounded-lg bg-teal-50 border border-teal-200/70 px-2.5 py-1 text-xs font-semibold text-teal-700">
                        {Number(item.steps).toLocaleString()} steps
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
