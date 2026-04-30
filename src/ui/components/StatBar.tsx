interface StatBarProps {
  value: number;
  max?: number;
  label: string;
  showValue?: boolean;
}

function getBarColor(pct: number): string {
  if (pct < 0.4) return 'bg-red-600';
  if (pct < 0.7) return 'bg-yellow-500';
  return 'bg-[#2d6e4e]';
}

export function StatBar({ value, max = 100, label, showValue = true }: StatBarProps) {
  const pct = Math.min(1, Math.max(0, value / max));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-medium text-[#5c4033] uppercase tracking-wide">
        <span>{label}</span>
        {showValue && <span>{Math.round(value)}{max !== 100 ? `/${max}` : ''}</span>}
      </div>
      <div className="h-3 bg-[#ede3cc] rounded-full overflow-hidden border border-[#c9a961]/30">
        <div
          className={`h-full rounded-full transition-all duration-500 ${getBarColor(pct)}`}
          style={{ width: `${pct * 100}%` }}
        />
      </div>
    </div>
  );
}
