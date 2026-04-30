import { useGameStore, useActiveCourse } from '../../game/state';
import { SIGNATURE_HOLE_COST } from '../../game/constants';

export function HoleDetailPanel() {
  const selectedHole = useGameStore(s => s.selectedHole);
  const selectHole = useGameStore(s => s.selectHole);
  const designateSignatureHole = useGameStore(s => s.designateSignatureHole);
  const cash = useGameStore(s => s.cash);
  const course = useActiveCourse();

  if (!selectedHole) return null;
  const hole = course.holes.find(h => h.number === selectedHole);
  if (!hole) return null;

  const condColor = hole.condition < 40 ? 'text-red-600' : hole.condition < 70 ? 'text-yellow-600' : 'text-[#2d6e4e]';
  const isUnderConstruction = !!hole.constructionCompletesOnDay;

  return (
    <div className="bg-[#f5efe0] border border-[#c9a961]/50 rounded-xl p-4 shadow-md">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-serif text-[#1a4d2e] font-bold text-base">
            Hole {hole.number} {hole.signature ? '⭐' : ''}
          </h3>
          <p className="text-[#5c4033] text-xs">Par {hole.par} · {hole.yardage} yards</p>
        </div>
        <button onClick={() => selectHole(null)} className="text-[#5c4033] hover:text-[#3d2b1f] text-lg leading-none">×</button>
      </div>

      {isUnderConstruction ? (
        <div className="bg-[#c9a961]/20 rounded-lg p-3 text-center">
          <p className="text-[#5c4033] font-semibold text-sm">🔨 Under Construction</p>
        </div>
      ) : (
        <>
          <div className="space-y-2 mb-3">
            <div className="flex justify-between text-sm">
              <span className="text-[#5c4033]">Condition</span>
              <span className={`font-bold ${condColor}`}>{Math.round(hole.condition)}/100</span>
            </div>
            <div className="h-2 bg-[#ede3cc] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${hole.condition < 40 ? 'bg-red-500' : hole.condition < 70 ? 'bg-yellow-500' : 'bg-[#2d6e4e]'}`}
                style={{ width: `${hole.condition}%` }}
              />
            </div>
          </div>

          {!hole.signature && (
            <button
              onClick={() => designateSignatureHole(hole.number)}
              disabled={cash < SIGNATURE_HOLE_COST}
              className="w-full text-sm py-2 rounded-lg border border-[#c9a961] text-[#1a4d2e] font-semibold hover:bg-[#c9a961]/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              ⭐ Designate Signature Hole — ${SIGNATURE_HOLE_COST.toLocaleString()}
            </button>
          )}
          {hole.signature && (
            <p className="text-xs text-[#c9a961] font-semibold text-center">This is your signature hole — slower decay, reputation bonus</p>
          )}
        </>
      )}
    </div>
  );
}
