import ProgressBar from './ProgressBar';

const ACCENT_MAP = {
  neon: {
    pill: 'bg-[#B6F23A]/12 text-[#B6F23A] border-[#B6F23A]/25',
    pctText: 'text-[#B6F23A]',
    bar: 'neon',
  },
  secondary: {
    pill: 'bg-[#78D64B]/12 text-[#78D64B] border-[#78D64B]/25',
    pctText: 'text-[#78D64B]',
    bar: 'secondary',
  },
  success: {
    pill: 'bg-[#38C982]/12 text-[#38C982] border-[#38C982]/25',
    pctText: 'text-[#38C982]',
    bar: 'success',
  },
};

export default function SummaryCard({
  title,
  value,
  unit = '',
  targetLabel,
  remainingLabel,
  progressValue,
  progressMax,
  accent = 'neon',
  icon: Icon,
  subtitle,
}) {
  const style = ACCENT_MAP[accent] || ACCENT_MAP.neon;
  const hasProgress = typeof progressValue === 'number' && typeof progressMax === 'number' && progressMax > 0;
  const pct = hasProgress ? Math.min(100, Math.round((progressValue / progressMax) * 100)) : null;

  return (
    <div className="bento-card-interactive p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A1ADA5]">
            {title}
          </p>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="metric-num text-3xl font-bold text-[#F4F7F2]">
              {value}
            </span>
            {unit && (
              <span className="text-xs font-medium text-[#69766E]">{unit}</span>
            )}
          </div>
        </div>

        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${style.pill}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="space-y-2">
        {hasProgress && <ProgressBar value={progressValue} max={progressMax} color={style.bar} height="h-2" />}
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[#A1ADA5]">
            {remainingLabel || targetLabel || subtitle}
          </span>
          {pct !== null && (
            <span className={`metric-num font-bold ${style.pctText}`}>{pct}%</span>
          )}
        </div>
      </div>
    </div>
  );
}
