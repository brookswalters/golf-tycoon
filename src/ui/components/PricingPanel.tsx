import { useGameStore, useActiveCourse } from '../../game/state';
import type { MaintenanceLevel } from '../../game/types';

const MAINTENANCE_OPTIONS: { level: MaintenanceLevel; label: string; cost: string; desc: string }[] = [
  { level: 'none',     label: 'None',     cost: '$0/day',   desc: 'Course degrades −3/day + wear' },
  { level: 'basic',    label: 'Basic',    cost: '$40/day',  desc: 'Minimal upkeep, −0.5/day + wear' },
  { level: 'thorough', label: 'Thorough', cost: '$120/day', desc: 'Active improvement, +2/day − wear' },
];

export function PricingPanel() {
  const course = useActiveCourse();
  const setGreenFee = useGameStore(s => s.setGreenFee);
  const setMaintenanceLevel = useGameStore(s => s.setMaintenanceLevel);
  const modalOpen = useGameStore(s => s.modalOpen);

  return (
    <div className="bg-[#f5efe0] border border-[#c9a961]/50 rounded-xl p-5 shadow-md space-y-6">
      {/* Green Fee */}
      <div className="space-y-3">
        <div className="flex justify-between items-baseline">
          <h3 className="font-serif text-[#1a4d2e] font-bold text-base uppercase tracking-wide">Green Fee</h3>
          <span className="text-3xl font-bold text-[#1a4d2e]">${course.greenFee}</span>
        </div>
        <input
          type="range"
          min={5}
          max={50}
          step={1}
          value={course.greenFee}
          disabled={modalOpen}
          onChange={e => setGreenFee(Number(e.target.value))}
          className="w-full accent-[#2d6e4e] cursor-pointer disabled:opacity-50"
        />
        <div className="flex justify-between text-xs text-[#5c4033]">
          <span>$5 — Budget</span>
          <span>$50 — Premium</span>
        </div>
      </div>

      {/* Maintenance */}
      <div className="space-y-2">
        <h3 className="font-serif text-[#1a4d2e] font-bold text-base uppercase tracking-wide">Daily Maintenance</h3>
        <div className="space-y-2">
          {MAINTENANCE_OPTIONS.map(opt => (
            <label
              key={opt.level}
              className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                course.maintenanceLevel === opt.level
                  ? 'border-[#2d6e4e] bg-[#2d6e4e]/10'
                  : 'border-[#c9a961]/30 hover:bg-[#ede3cc]'
              }`}
            >
              <input
                type="radio"
                name="maintenance"
                value={opt.level}
                checked={course.maintenanceLevel === opt.level}
                disabled={modalOpen}
                onChange={() => setMaintenanceLevel(opt.level)}
                className="mt-0.5 accent-[#2d6e4e]"
              />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#3d2b1f] text-sm">{opt.label}</span>
                  <span className="text-[#5c4033] text-sm font-mono">{opt.cost}</span>
                </div>
                <p className="text-xs text-[#5c4033] mt-0.5">{opt.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
