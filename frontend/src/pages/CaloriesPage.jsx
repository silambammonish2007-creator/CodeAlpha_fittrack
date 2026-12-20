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
        <h1 className="text-2xl font-bold tracking-tight text-[#F4F7F2]">
          Calories Tracking
        </h1>
        <p className="text-sm text-[#A1ADA5]">
          Energy expenditure summed directly from your recorded activity entries.
        </p>
      </div>

      <DemoBanner />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bento-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A1ADA5]">
              Daily Calories
            </p>
            <Flame className="h-5 w-5 text-[#B6F23A]" />
          </div>
          <p className="metric-num mt-2 text-3xl font-bold text-[#F4F7F2]">
            {dailyCalories.toLocaleString()} <span className="text-xs font-sans font-normal text-[#69766E]">kcal</span>
          </p>
          <p className="mt-1 text-xs text-[#69766E]">Recorded today ({todayStr})</p>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A1ADA5]">
              Weekly Calories
            </p>
            <TrendingUp className="h-5 w-5 text-[#78D64B]" />
          </div>
          <p className="metric-num mt-2 text-3xl font-bold text-[#F4F7F2]">
            {weeklyCalories.toLocaleString()} <span className="text-xs font-sans font-normal text-[#69766E]">kcal</span>
          </p>
          <p className="mt-1 text-xs text-[#69766E]">Monday – Sunday total</p>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A1ADA5]">
              Monthly Calories
            </p>
            <Calendar className="h-5 w-5 text-[#38C982]" />
          </div>
          <p className="metric-num mt-2 text-3xl font-bold text-[#F4F7F2]">
            {monthlyCalories.toLocaleString()} <span className="text-xs font-sans font-normal text-[#69766E]">kcal</span>
          </p>
          <p className="mt-1 text-xs text-[#69766E]">Month ({currentMonthPrefix})</p>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A1ADA5]">
              Daily Goal
            </p>
            <Target className="h-5 w-5 text-[#B6F23A]" />
          </div>
          <p className="metric-num mt-2 text-3xl font-bold text-[#F4F7F2]">
            {calorieGoal.toLocaleString()} <span className="text-xs font-sans font-normal text-[#69766E]">kcal</span>
          </p>
          <p className="metric-num mt-1 text-xs text-[#B6F23A] font-bold">{dailyPct}% achieved today</p>
        </div>
      </div>

      <div className="bento-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#F4F7F2]">Daily Calorie Goal Progress</h2>
            <p className="text-xs text-[#A1ADA5]">
              {dailyCalories.toLocaleString()} kcal burned of {calorieGoal.toLocaleString()} kcal goal
            </p>
          </div>
          <span className="metric-num text-sm font-bold text-[#B6F23A]">{dailyPct}%</span>
        </div>
        <ProgressBar value={dailyCalories} max={calorieGoal} color="neon" height="h-3" />
      </div>

      <div className="bento-card p-5">
        <h2 className="text-base font-bold text-[#F4F7F2]">
          Weekly Calories Burned {isShowingDemo ? '(Sample Preview)' : ''}
        </h2>
        <p className="text-xs text-[#A1ADA5]">
          Daily sum of calories burned across all saved records
        </p>

        <div className="mt-5 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#B6F23A" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#B6F23A" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#29362F" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: '#A1ADA5', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#A1ADA5', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#121A17',
                  border: '1px solid #29362F',
                  borderRadius: '12px',
                  color: '#F4F7F2',
                  fontSize: '12px',
                }}
                formatter={(val) => [`${Number(val).toLocaleString()} kcal`, 'Calories']}
              />
              <ReferenceLine y={calorieGoal} stroke="#D9FF75" strokeDasharray="4 4" strokeOpacity={0.5} />
              <Area
                type="monotone"
                dataKey="calories"
                stroke="#B6F23A"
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
