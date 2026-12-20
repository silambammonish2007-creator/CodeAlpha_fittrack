import { useMemo, useState } from 'react';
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

const METRICS = [
  { key: 'steps', label: 'Steps', unit: 'steps', color: '#B6F23A' },
  { key: 'calories', label: 'Calories', unit: 'kcal', color: '#78D64B' },
  { key: 'duration', label: 'Duration', unit: 'min', color: '#38C982' },
];

export default function WeeklyActivityChart({ data, goals = {} }) {
  const [activeMetric, setActiveMetric] = useState('steps');
  const metricMeta = METRICS.find((m) => m.key === activeMetric) || METRICS[0];

  const targetValue =
    activeMetric === 'steps'
      ? Number(goals.stepGoal || 10000)
      : activeMetric === 'calories'
      ? Number(goals.calorieGoal || 500)
      : Number(goals.workoutGoal || 60);

  const stats = useMemo(() => {
    const total = data.reduce((sum, d) => sum + Number(d[activeMetric] || 0), 0);
    const avg = Math.round(total / Math.max(1, data.length));
    const best = data.reduce(
      (max, d) => (Number(d[activeMetric] || 0) > Number(max[activeMetric] || 0) ? d : max),
      data[0] || { day: '—', [activeMetric]: 0 }
    );
    return { total, avg, best };
  }, [data, activeMetric]);

  return (
    <div className="bento-card p-5 flex flex-col justify-between gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-[#F4F7F2]">
            Weekly Activity Breakdown
          </h2>
          <p className="text-xs text-[#A1ADA5]">
            Monday–Sunday {metricMeta.label.toLowerCase()} vs daily goal ({targetValue.toLocaleString()} {metricMeta.unit})
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#29362F] bg-[#121A17] p-1 self-start">
          {METRICS.map((m) => {
            const active = m.key === activeMetric;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setActiveMetric(m.key)}
                className={`pill-tab ${
                  active
                    ? 'bg-[#B6F23A] text-[#0B0F0E]'
                    : 'text-[#A1ADA5] hover:text-[#F4F7F2]'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#29362F" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: '#A1ADA5', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#A1ADA5', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(182, 242, 58, 0.06)' }}
              contentStyle={{
                backgroundColor: '#121A17',
                border: '1px solid #29362F',
                borderRadius: '12px',
                color: '#F4F7F2',
                fontSize: '12px',
              }}
              labelStyle={{ color: '#D9FF75', fontWeight: 600 }}
              formatter={(value) => [`${Number(value).toLocaleString()} ${metricMeta.unit}`, metricMeta.label]}
            />
            <ReferenceLine
              y={targetValue}
              stroke="#D9FF75"
              strokeDasharray="4 4"
              strokeOpacity={0.5}
            />
            <Bar
              dataKey={activeMetric}
              fill={metricMeta.color}
              radius={[6, 6, 2, 2]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
        <div className="bento-subcard flex items-center justify-between p-3 sm:block">
          <p className="text-[11px] font-medium text-[#A1ADA5]">Weekly Total</p>
          <p className="metric-num sm:mt-0.5 text-sm font-bold text-[#F4F7F2]">
            {stats.total.toLocaleString()} <span className="text-[10px] font-normal text-[#69766E]">{metricMeta.unit}</span>
          </p>
        </div>
        <div className="bento-subcard flex items-center justify-between p-3 sm:block">
          <p className="text-[11px] font-medium text-[#A1ADA5]">Daily Average</p>
          <p className="metric-num sm:mt-0.5 text-sm font-bold text-[#F4F7F2]">
            {stats.avg.toLocaleString()} <span className="text-[10px] font-normal text-[#69766E]">{metricMeta.unit}</span>
          </p>
        </div>
        <div className="bento-subcard flex items-center justify-between p-3 sm:block">
          <p className="text-[11px] font-medium text-[#A1ADA5]">Peak Day</p>
          <p className="metric-num sm:mt-0.5 text-sm font-bold text-[#B6F23A]">
            {stats.best.day} ({Number(stats.best[activeMetric] || 0).toLocaleString()})
          </p>
        </div>
      </div>
    </div>
  );
}
