import { useMemo, useState } from 'react';
import { CheckCircle2, Footprints, Info } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import CircularProgress from '../components/CircularProgress';
import { useAuth } from '../context/AuthContext';
import { useFitness } from '../context/FitnessContext';
import {
  aggregateWeeklyMetrics,
  getLocalDateString,
  summarizeActivitiesForDate,
} from '../utils/fitnessUtils';

export default function StepsTrackerPage() {
  const { user } = useAuth();
  const { activities, dashboardActivities, isShowingDemo, saveDailySteps } = useFitness();

  const [selectedDate, setSelectedDate] = useState(getLocalDateString());
  const [stepInput, setStepInput] = useState('');
  const [entryMode, setEntryMode] = useState('add');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const stepGoal = Number(user?.stepGoal || 10000);

  const selectedDaySummary = useMemo(
    () => summarizeActivitiesForDate(dashboardActivities, selectedDate),
    [dashboardActivities, selectedDate]
  );

  const currentSteps = selectedDaySummary.steps;
  const remainingSteps = Math.max(0, stepGoal - currentSteps);
  const pctCompleted = Math.min(100, Math.round((currentSteps / stepGoal) * 100));

  const paceStatus =
    pctCompleted >= 100
      ? 'Goal Reached'
      : pctCompleted >= 50
      ? 'Strong Pace'
      : 'Getting Started';

  const weeklySteps = useMemo(
    () => aggregateWeeklyMetrics(dashboardActivities),
    [dashboardActivities]
  );

  const dailyStepHistory = useMemo(() => {
    const grouped = new Map();
    activities.forEach((act) => {
      if (!act.steps) return;
      grouped.set(act.activityDate, (grouped.get(act.activityDate) || 0) + Number(act.steps));
    });
    return Array.from(grouped.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 14);
  }, [activities]);

  const handleSaveSteps = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const num = Number(stepInput);
    if (stepInput === '' || !Number.isFinite(num) || num < 0 || num > 200000) {
      setError('Please enter a valid step count between 0 and 200,000.');
      return;
    }

    setSaving(true);
    try {
      await saveDailySteps({ date: selectedDate, steps: num, mode: entryMode });
      setFeedback(
        entryMode === 'add'
          ? `Added ${num.toLocaleString()} steps to ${selectedDate}.`
          : `Updated manual step log for ${selectedDate} to ${num.toLocaleString()} steps.`
      );
      setStepInput('');
    } catch (err) {
      setError(err.message || 'Failed to update steps.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F4F7F2]">
            Steps Tracker
          </h1>
          <p className="text-sm text-[#A1ADA5]">
            Update daily step counts and monitor progress against your daily target.
          </p>
        </div>
        <span className="self-start rounded-full border border-[#B6F23A]/30 bg-[#B6F23A]/12 px-3 py-1 text-xs font-bold text-[#B6F23A]">
          {paceStatus}
        </span>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-[#29362F] bg-[#121A17] px-4 py-3 text-xs text-[#A1ADA5]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B6F23A]" />
        <span>
          Steps are tracked from your manual entries and logged activities. Automatic phone step detection requires an external wearable or health API integration.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="bento-card p-6 flex flex-col items-center justify-between gap-5">
          <div className="w-full flex items-center justify-between">
            <h2 className="text-base font-bold text-[#F4F7F2]">Daily Ring</h2>
            <span className="metric-num rounded-lg bg-[#B6F23A]/12 border border-[#B6F23A]/25 px-2.5 py-0.5 text-xs font-semibold text-[#B6F23A]">
              {selectedDate}
            </span>
          </div>

          <CircularProgress
            value={currentSteps}
            max={stepGoal}
            size={190}
            strokeWidth={14}
            color="#B6F23A"
            label="Completed"
            sublabel={`${currentSteps.toLocaleString()} steps`}
          />

          <div className="grid w-full grid-cols-3 gap-2 text-center">
            <div className="bento-subcard p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-[#69766E]">Current</p>
              <p className="metric-num mt-0.5 text-sm font-bold text-[#F4F7F2]">
                {currentSteps.toLocaleString()}
              </p>
            </div>
            <div className="bento-subcard p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-[#69766E]">Goal</p>
              <p className="metric-num mt-0.5 text-sm font-bold text-[#B6F23A]">
                {stepGoal.toLocaleString()}
              </p>
            </div>
            <div className="bento-subcard p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-[#69766E]">Left</p>
              <p className="metric-num mt-0.5 text-sm font-bold text-[#F4F7F2]">
                {remainingSteps.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bento-card p-6 lg:col-span-2 flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-base font-bold text-[#F4F7F2]">Manual Step Entry</h2>
            <p className="text-xs text-[#A1ADA5]">
              Add steps to your daily total or set your exact manual step log.
            </p>

            <form onSubmit={handleSaveSteps} className="mt-4 space-y-4">
              {error && (
                <div className="rounded-xl border border-[#F05252]/40 bg-[#F05252]/12 px-3.5 py-2.5 text-xs text-[#F05252]">
                  {error}
                </div>
              )}
              {feedback && (
                <div className="flex items-center gap-2 rounded-xl border border-[#38C982]/40 bg-[#38C982]/12 px-3.5 py-2.5 text-xs text-[#38C982]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">Date</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">Steps</label>
                  <input
                    type="number"
                    min="0"
                    max="200000"
                    placeholder="e.g., 3500"
                    value={stepInput}
                    onChange={(e) => setStepInput(e.target.value)}
                    className="input-field metric-num"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                    Update Mode
                  </label>
                  <select
                    value={entryMode}
                    onChange={(e) => setEntryMode(e.target.value)}
                    className="input-field"
                  >
                    <option value="add">Add to manual log</option>
                    <option value="set">Set manual log exact</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {[500, 1000, 2500, 5000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setStepInput(String(preset))}
                      className="rounded-lg border border-[#29362F] bg-[#121A17] px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-semibold text-[#A1ADA5] hover:border-[#B6F23A]/50 hover:text-[#B6F23A]"
                    >
                      +{preset.toLocaleString()}
                    </button>
                  ))}
                </div>

                <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto">
                  <Footprints className="h-4 w-4" />
                  {saving ? 'Updating...' : 'Save Steps'}
                </button>
              </div>
            </form>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold text-[#F4F7F2]">
              Weekly Step History {isShowingDemo ? '(Sample Preview)' : ''}
            </h3>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklySteps} margin={{ top: 6, right: 6, left: -14, bottom: 0 }}>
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
                    formatter={(val) => [`${Number(val).toLocaleString()} steps`, 'Steps']}
                  />
                  <ReferenceLine y={stepGoal} stroke="#D9FF75" strokeDasharray="4 4" strokeOpacity={0.5} />
                  <Bar dataKey="steps" fill="#B6F23A" radius={[6, 6, 2, 2]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="bento-card p-5">
        <h2 className="text-base font-bold text-[#F4F7F2]">Saved Daily Step History</h2>
        {dailyStepHistory.length === 0 ? (
          <p className="mt-3 text-xs text-[#A1ADA5]">
            No personal step records logged yet. Use the form above to record your daily steps.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {dailyStepHistory.map(([date, total]) => {
              const pct = Math.min(100, Math.round((total / stepGoal) * 100));
              return (
                <div key={date} className="bento-subcard p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#A1ADA5]">{date}</span>
                    <span className="metric-num font-bold text-[#B6F23A]">{pct}%</span>
                  </div>
                  <p className="metric-num mt-1.5 text-lg font-bold text-[#F4F7F2]">
                    {total.toLocaleString()} <span className="text-xs font-sans font-normal text-[#69766E]">steps</span>
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
