const BAR_COLORS = {
  neon: 'bg-[#B6F23A]',
  secondary: 'bg-[#78D64B]',
  success: 'bg-[#38C982]',
  warning: 'bg-[#FFB547]',
  highlight: 'bg-[#D9FF75]',
};

export default function ProgressBar({ value = 0, max = 100, color = 'neon', height = 'h-2' }) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.min(100, Math.round((value / safeMax) * 100));

  return (
    <div className={`w-full overflow-hidden rounded-full bg-[#121A17] border border-[#29362F] ${height}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[color] || BAR_COLORS.neon}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
