import { useGameStore, useActiveCourse } from '../../game/state';
import { EXPANSION_FULL_COST, EXPANSION_FULL_DAYS, EXPANSION_BATCH_COST, EXPANSION_BATCH_DAYS, EXPANSION_DEMAND_MULTIPLIER } from '../../game/constants';

export function ExpansionPanel() {
  const course = useActiveCourse();
  const cash = useGameStore(s => s.cash);
  const startExpansion = useGameStore(s => s.startExpansion);
  const setActivePanel = useGameStore(s => s.setActivePanel);

  if (course.has18Holes) {
    return (
      <div className="bg-[#f5efe0] border border-[#c9a961]/50 rounded-xl p-5 shadow-md">
        <h3 className="font-serif text-[#1a4d2e] font-bold text-base uppercase tracking-wide mb-2">Course Expansion</h3>
        <div className="bg-[#2d6e4e]/10 rounded-lg p-4 text-center">
          <p className="text-2xl mb-1">⛳</p>
          <p className="font-bold text-[#1a4d2e]">Full 18 Holes — Open!</p>
          <p className="text-xs text-[#5c4033] mt-1">Your course is operating at full capacity.</p>
        </div>
      </div>
    );
  }

  // Count which batches are already underway
  const holeNumbers = new Set(course.holes.map(h => h.number));
  const batch1Done = [10,11,12].every(n => holeNumbers.has(n));
  const batch2Done = [13,14,15].every(n => holeNumbers.has(n));
  const batch3Done = [16,17,18].every(n => holeNumbers.has(n));
  const inProgress = course.holes.some(h => h.constructionCompletesOnDay);

  const nextBatch = !batch1Done ? 1 : !batch2Done ? 2 : !batch3Done ? 3 : null;

  return (
    <div className="bg-[#f5efe0] border border-[#c9a961]/50 rounded-xl p-5 shadow-md space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-serif text-[#1a4d2e] font-bold text-base uppercase tracking-wide">Expand to 18 Holes</h3>
        <button onClick={() => setActivePanel('none')} className="text-[#5c4033] text-lg leading-none">×</button>
      </div>

      <p className="text-xs text-[#5c4033]">
        Adding 9 holes increases demand by <strong>{Math.round((EXPANSION_DEMAND_MULTIPLIER - 1) * 100)}%</strong> and raises the green fee ceiling to $90.
      </p>

      {/* Full expansion */}
      <div className="bg-[#ede3cc] rounded-lg p-4 space-y-2">
        <div className="flex justify-between items-baseline">
          <p className="font-bold text-[#1a4d2e]">All 9 Holes at Once</p>
          <p className="text-lg font-bold text-[#c9a961]">${EXPANSION_FULL_COST.toLocaleString()}</p>
        </div>
        <p className="text-xs text-[#5c4033]">{EXPANSION_FULL_DAYS} days construction · Best ROI, big upfront cost</p>
        <button
          onClick={() => {
            if (confirm(`Invest $${EXPANSION_FULL_COST.toLocaleString()} for the full 18-hole expansion? Construction takes ${EXPANSION_FULL_DAYS} days.`)) {
              startExpansion('full');
              setActivePanel('none');
            }
          }}
          disabled={cash < EXPANSION_FULL_COST || inProgress}
          className="w-full py-2 rounded-lg bg-[#1a4d2e] text-white text-sm font-bold hover:bg-[#2d6e4e] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {cash < EXPANSION_FULL_COST ? `Need $${(EXPANSION_FULL_COST - cash).toLocaleString()} more` : 'Build All 9 Holes'}
        </button>
      </div>

      {/* Batch expansion */}
      <div className="bg-[#ede3cc] rounded-lg p-4 space-y-2">
        <div className="flex justify-between items-baseline">
          <p className="font-bold text-[#1a4d2e]">3 Holes at a Time</p>
          <p className="text-lg font-bold text-[#c9a961]">${EXPANSION_BATCH_COST.toLocaleString()} / batch</p>
        </div>
        <p className="text-xs text-[#5c4033]">{EXPANSION_BATCH_DAYS} days per batch · Lower upfront, 3 rounds needed</p>

        <div className="space-y-1 text-xs">
          {[1,2,3].map(b => {
            const done = b === 1 ? batch1Done : b === 2 ? batch2Done : batch3Done;
            const isNext = b === nextBatch;
            return (
              <div key={b} className="flex justify-between items-center">
                <span className={done ? 'text-[#2d6e4e] font-semibold' : 'text-[#5c4033]'}>
                  {done ? '✓' : b === nextBatch ? '→' : '○'} Batch {b} — Holes {(b-1)*3+10}–{(b-1)*3+12}
                </span>
                {done && <span className="text-[#2d6e4e] font-semibold">Complete</span>}
                {isNext && !done && !inProgress && (
                  <button
                    onClick={() => {
                      if (confirm(`Build holes ${(b-1)*3+10}–${(b-1)*3+12} for $${EXPANSION_BATCH_COST.toLocaleString()}?`)) {
                        startExpansion('batch', b);
                        setActivePanel('none');
                      }
                    }}
                    disabled={cash < EXPANSION_BATCH_COST}
                    className="text-xs font-semibold text-white bg-[#1a4d2e] px-2 py-0.5 rounded disabled:opacity-40"
                  >
                    ${EXPANSION_BATCH_COST.toLocaleString()}
                  </button>
                )}
                {isNext && inProgress && <span className="text-[#c9a961]">Building…</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
