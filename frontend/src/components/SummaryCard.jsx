import ProgressBar from './ProgressBar';

const ACCENT_MAP = {
  teal: {
    pill: 'bg-teal-50 text-teal-600 border-teal-200',
    pctText: 'text-teal-700',
    bar: 'teal',
  },
  coral: {
    pill: 'bg-orange-50 text-orange-600 border-orange-200',
    pctText: 'text-orange-600',
    bar: 'coral',
  },
  indigo: {
    pill: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    pctText: 'text-indigo-700',
    bar: 'indigo',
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
  accent = 'teal',
  icon: Icon,
  subtitle,
}) {
  const style = ACCENT_MAP[accent] || ACCENT_MAP.teal;
  const hasProgress = typeof progressValue === 'number' && typeof progressMax === 'number' && progressMax > 0;
  const pct = hasProgress ? Math.min(100, Math.round((progressValue / progressMax) * 100)) : null;

  return (
    <div className="bento-card-interactive p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
            {title}
          </p>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="metric-num text-3xl font-bold text-[#151821]">
              {value}
            </span>
            {unit && (
              <span className="text-xs font-semibold text-stone-400">{unit}</span>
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
        {hasProgress && <ProgressBar value={progressValue} max={progressMax} color={style.bar} height="h-1.5" />}
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-stone-500">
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
