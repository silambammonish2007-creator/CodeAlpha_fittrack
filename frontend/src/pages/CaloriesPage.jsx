import { useMemo } from 'react';
import { Calendar, Flame, Target, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import DemoBanner from '../components/DemoBanner';
import ProgressBar from '../components/ProgressBar';
import { useAuth } from '../context/AuthContext';
import { useFitness } from '../context/FitnessContext';
import {
  aggregateWeeklyMetrics,
  getLocalDateString,
  summarizeActivitiesForDate,
} from '../utils/fitnessUtils';

export default function CaloriesPage() {
  const { user } = useAuth();
  const { dashboardActivities, isShowingDemo } = useFitness();

  const calorieGoal = Number(user?.calorieGoal || 500);
  const todayStr = getLocalDateString();
  const currentMonthPrefix = todayStr.slice(0, 7);

  const dailyCalories = useMemo(
    () => summarizeActivitiesForDate(dashboardActivities, todayStr).calories,
    [dashboardActivities, todayStr]
  );

  const weeklyData = useMemo(
    () => aggregateWeeklyMetrics(dashboardActivities),
    [dashboardActivities]
  );

  const weeklyCalories = useMemo(
    () => weeklyData.reduce((sum, day) => sum + day.calories, 0),
    [weeklyData]
  );

  const monthlyCalories = useMemo(
    () =>
      dashboardActivities
        .filter((act) => String(act.activityDate || '').startsWith(currentMonthPrefix))
        .reduce((sum, act) => sum + Number(act.caloriesBurned || 0), 0),
    [dashboardActivities, currentMonthPrefix]
  );

  const dailyPct = Math.min(100, Math.round((dailyCalories / calorieGoal) * 100));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#151821]">
          Calories Tracking
        </h1>
        <p className="text-sm text-stone-500">
          Energy expenditure summed directly from your recorded activity entries.
        </p>
      </div>

      <DemoBanner />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bento-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Daily Calories
            </p>
            <Flame className="h-5 w-5 text-orange-500" />
          </div>
          <p className="metric-num mt-2 text-3xl font-bold text-[#151821]">
            {dailyCalories.toLocaleString()} <span className="text-xs font-sans font-normal text-stone-400">kcal</span>
          </p>
          <p className="mt-1 text-xs text-stone-500">Recorded today ({todayStr})</p>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Weekly Calories
            </p>
            <TrendingUp className="h-5 w-5 text-teal-600" />
          </div>
          <p className="metric-num mt-2 text-3xl font-bold text-[#151821]">
            {weeklyCalories.toLocaleString()} <span className="text-xs font-sans font-normal text-stone-400">kcal</span>
          </p>
          <p className="mt-1 text-xs text-stone-500">Monday – Sunday total</p>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Monthly Calories
            </p>
            <Calendar className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="metric-num mt-2 text-3xl font-bold text-[#151821]">
            {monthlyCalories.toLocaleString()} <span className="text-xs font-sans font-normal text-stone-400">kcal</span>
          </p>
          <p className="mt-1 text-xs text-stone-500">Month ({currentMonthPrefix})</p>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Daily Goal
            </p>
            <Target className="h-5 w-5 text-orange-500" />
          </div>
          <p className="metric-num mt-2 text-3xl font-bold text-[#151821]">
            {calorieGoal.toLocaleString()} <span className="text-xs font-sans font-normal text-stone-400">kcal</span>
          </p>
          <p className="metric-num mt-1 text-xs text-orange-600 font-bold">{dailyPct}% achieved today</p>
        </div>
      </div>

      <div className="bento-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#151821]">Daily Calorie Goal Progress</h2>
            <p className="text-xs text-stone-500">
              {dailyCalories.toLocaleString()} kcal burned of {calorieGoal.toLocaleString()} kcal goal
            </p>
          </div>
          <span className="metric-num text-sm font-bold text-orange-600">{dailyPct}%</span>
        </div>
        <ProgressBar value={dailyCalories} max={calorieGoal} color="coral" height="h-3" />
      </div>

      <div className="bento-card p-5">
        <h2 className="text-base font-bold text-[#151821]">
          Weekly Calories Burned {isShowingDemo ? '(Sample Preview)' : ''}
        </h2>
        <p className="text-xs text-stone-500">
          Daily sum of calories burned across all saved records
        </p>

        <div className="mt-5 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e7e5dc" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e4e2da',
                  borderRadius: '12px',
                  color: '#151821',
                  fontSize: '12px',
                }}
                formatter={(val) => [`${Number(val).toLocaleString()} kcal`, 'Calories']}
              />
              <ReferenceLine y={calorieGoal} stroke="#f97316" strokeDasharray="4 4" strokeOpacity={0.6} />
              <Area
                type="monotone"
                dataKey="calories"
                stroke="#f97316"
                strokeWidth={2.5}
                fill="url(#calGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
