import { useGameStore, useActiveCourse } from '../../game/state';
import { BUILDINGS } from '../../game/constants';
import type { BuildingType } from '../../game/types';

const BUILDING_INFO: Record<string, { emoji: string; desc: string; revenue: string }> = {
  snack_bar: {
    emoji: '🌭',
    desc: 'Hot dogs and drinks for every round played.',
    revenue: '$1.50 × rounds/day',
  },
  pro_shop: {
    emoji: '🛍️',
    desc: 'Merchandise sales — requires Head Pro on staff to generate revenue.',
    revenue: '$80–$220/day (needs pro)',
  },
  driving_range: {
    emoji: '🏌️',
    desc: 'Bucket sales plus a 10% demand boost — people stop by to warm up.',
    revenue: '$105–$280/day + 10% more rounds',
  },
};

export function BuildingsPanel() {
  const course = useActiveCourse();
  const cash = useGameStore(s => s.cash);
  const day = useGameStore(s => s.day);
  const startBuilding = useGameStore(s => s.startBuilding);

  return (
    <div className="bg-[#f5efe0] border border-[#c9a961]/50 rounded-xl p-5 shadow-md space-y-4">
      <h3 className="font-serif text-[#1a4d2e] font-bold text-base uppercase tracking-wide">Build Facilities</h3>

      <div className="space-y-3">
        {(Object.keys(BUILDINGS) as BuildingType[]).map(type => {
          const def = BUILDINGS[type as keyof typeof BUILDINGS];
          if (!def) return null;
          const info = BUILDING_INFO[type];
          const existing = course.buildings.find(b => b.type === type);
          const isBuilt = existing && !existing.completesOnDay;
          const isBuilding = existing && !!existing.completesOnDay;
          const daysLeft = isBuilding ? existing.completesOnDay! - day : null;
          const canAfford = cash >= def.cost;

          return (
            <div key={type} className={`rounded-lg p-4 space-y-2 border ${isBuilt ? 'bg-[#2d6e4e]/10 border-[#2d6e4e]/30' : 'bg-[#ede3cc] border-[#c9a961]/20'}`}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{info?.emoji}</span>
                  <div>
                    <p className="font-bold text-[#1a4d2e] text-sm">{def.label}</p>
                    <p className="text-xs text-[#5c4033]">{info?.revenue}</p>
                  </div>
                </div>
                {isBuilt && <span className="text-xs text-[#2d6e4e] font-bold bg-[#2d6e4e]/10 px-2 py-0.5 rounded-full">✓ Open</span>}
                {isBuilding && <span className="text-xs text-[#c9a961] font-bold">🔨 {daysLeft}d left</span>}
              </div>

              {!isBuilt && !isBuilding && (
                <>
                  <p className="text-xs text-[#5c4033]">{info?.desc}</p>
                  <div className="flex justify-between text-xs text-[#5c4033]">
                    <span>Build: ${def.cost.toLocaleString()} · {def.days} days</span>
                    <span>Upkeep: ${def.dailyUpkeep}/day</span>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm(`Build ${def.label} for $${def.cost.toLocaleString()}? Takes ${def.days} days.`)) {
                        startBuilding(type as keyof typeof BUILDINGS);
                      }
                    }}
                    disabled={!canAfford}
                    className="w-full py-2 rounded-lg bg-[#1a4d2e] text-white text-sm font-bold hover:bg-[#2d6e4e] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    {canAfford ? `Build — $${def.cost.toLocaleString()}` : `Need $${(def.cost - cash).toLocaleString()} more`}
                  </button>
                </>
              )}

              {isBuilt && (
                <div className="flex justify-between text-xs text-[#5c4033]">
                  <span>Upkeep: ${def.dailyUpkeep}/day</span>
                  <span className="text-[#2d6e4e] font-semibold">Generating revenue</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
