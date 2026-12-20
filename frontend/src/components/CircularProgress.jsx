export default function CircularProgress({
  value = 0,
  max = 100,
  size = 152,
  strokeWidth = 11,
  color = '#B6F23A',
  label,
  sublabel,
}) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.min(100, Math.round((value / safeMax) * 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const isCompact = size <= 100;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#29362F"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span className={`metric-num font-bold text-[#F4F7F2] ${isCompact ? 'text-base' : 'text-2xl'}`}>
          {pct}%
        </span>
        {label && (
          <span className={`font-semibold text-[#A1ADA5] ${isCompact ? 'text-[10px]' : 'mt-0.5 text-[11px]'}`}>
            {label}
          </span>
        )}
        {sublabel && (
          <span className="text-[10px] text-[#69766E] truncate max-w-full">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
