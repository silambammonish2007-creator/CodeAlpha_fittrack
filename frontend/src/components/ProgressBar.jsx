const BAR_COLORS = {
  teal: 'bg-gradient-to-r from-teal-600 to-emerald-500',
  coral: 'bg-gradient-to-r from-orange-500 to-amber-500',
  indigo: 'bg-gradient-to-r from-indigo-600 to-blue-500',
  // Aliases kept compatible
  green: 'bg-gradient-to-r from-teal-600 to-emerald-500',
  purple: 'bg-gradient-to-r from-orange-500 to-amber-500',
  blue: 'bg-gradient-to-r from-indigo-600 to-blue-500',
};

export default function ProgressBar({ value = 0, max = 100, color = 'teal', height = 'h-2' }) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.min(100, Math.round((value / safeMax) * 100));

  return (
    <div className={`w-full overflow-hidden rounded-full bg-[#eceae2] ${height}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[color] || BAR_COLORS.teal}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
