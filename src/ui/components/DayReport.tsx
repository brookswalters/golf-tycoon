import { useGameStore } from '../../game/state';

const WEATHER_EMOJI: Record<string, string> = {
  sunny: '☀️', cloudy: '⛅', rainy: '🌧️', stormy: '⛈️', cold: '🥶',
};

function Delta({ value }: { value: number }) {
  const sign = value >= 0 ? '+' : '';
  const cls = value > 0 ? 'text-green-600' : value < 0 ? 'text-red-600' : 'text-[#5c4033]';
  return <span className={`font-semibold ${cls}`}>{sign}{value.toFixed(1)}</span>;
}

function Row({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="flex justify-between items-baseline py-1.5 border-b border-[#c9a961]/20 last:border-0">
      <span className="text-sm text-[#5c4033]">{label}</span>
      <span className="text-sm font-semibold text-[#3d2b1f] text-right">
        {value}
        {sub && <span className="ml-2 text-xs font-normal text-[#5c4033]">{sub}</span>}
      </span>
    </div>
  );
}

export function DayReport() {
  const result = useGameStore(s => s.lastDayResult);
  const modalOpen = useGameStore(s => s.modalOpen);
  const closeModal = useGameStore(s => s.closeModal);
  const history = useGameStore(s => s.history);
  const phase2Unlocked = useGameStore(s => s.unlocks.phase2);
  const phase3Unlocked = useGameStore(s => s.unlocks.phase3);

  if (!modalOpen || !result) return null;

  const prevRounds = history.length >= 2 ? history[history.length - 2].roundsPlayed : null;
  const roundsDelta = prevRounds !== null ? result.roundsPlayed - prevRounds : null;

  const { archetypeBreakdown: ab } = result;
  const archetypeStr = [
    ab.local > 0 && `${ab.local} locals`,
    ab.senior > 0 && `${ab.senior} seniors`,
    ab.junior > 0 && `${ab.junior} juniors`,
    ab.serious > 0 && `${ab.serious} serious`,
    ab.tourist > 0 && `${ab.tourist} tourists`,
  ].filter(Boolean).join(', ');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#f5efe0] rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-[#1a4d2e] rounded-t-2xl px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{WEATHER_EMOJI[result.weather] ?? '⛅'}</span>
            <div>
              <h2 className="text-white font-serif font-bold text-lg">End of Day Report</h2>
              <p className="text-[#c9a961] text-sm">{result.date}</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {phase3Unlocked && (
            <div className="bg-[#c9a961] rounded-lg p-4 text-center">
              <p className="text-[#1a4d2e] font-bold text-lg">🏆 Phase 3 Unlocked — Country Club!</p>
              <p className="text-[#3d2b1f] text-sm mt-1">Time to build a true destination club.</p>
            </div>
          )}
          {phase2Unlocked && !phase3Unlocked && (
            <div className="bg-[#c9a961] rounded-lg p-4 text-center">
              <p className="text-[#1a4d2e] font-bold text-lg">🏆 Phase 2 Unlocked!</p>
              <p className="text-[#3d2b1f] text-sm mt-1">You've earned the right to expand to a full 18-hole course.</p>
            </div>
          )}

          {/* Rounds + breakdown */}
          <div className="bg-[#ede3cc] rounded-lg p-4">
            <p className="text-xs font-semibold text-[#5c4033] uppercase tracking-wide mb-1">Rounds Played</p>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-[#1a4d2e]">{result.roundsPlayed}</span>
              {roundsDelta !== null && <Delta value={roundsDelta} />}
            </div>
            {archetypeStr && <p className="text-xs text-[#5c4033] mt-1">{archetypeStr}</p>}
          </div>

          {/* Revenue */}
          <div>
            <h3 className="font-serif font-bold text-[#1a4d2e] text-sm uppercase tracking-wide mb-2">Revenue</h3>
            <div className="bg-white/50 rounded-lg px-4 py-1">
              <Row label="Green Fees" value={`$${result.greenFeeRevenue.toLocaleString()}`} />
              {result.lessonsRevenue > 0 && <Row label="Lessons" value={`$${result.lessonsRevenue.toLocaleString()}`} />}
              {result.buildingRevenue > 0 && <Row label="Buildings" value={`$${result.buildingRevenue.toLocaleString()}`} />}
              <Row label="Total Revenue" value={<span className="text-green-700 font-bold">${result.revenue.toLocaleString()}</span>} />
            </div>
          </div>

          {/* Expenses */}
          <div>
            <h3 className="font-serif font-bold text-[#1a4d2e] text-sm uppercase tracking-wide mb-2">Expenses</h3>
            <div className="bg-white/50 rounded-lg px-4 py-1">
              <Row label="Operations" value={`-$${(result.expenses - result.payrollDeducted).toLocaleString()}`} />
              {result.payrollDeducted > 0 && <Row label="Weekly Payroll" value={<span className="text-red-600">-${result.payrollDeducted.toLocaleString()}</span>} />}
              <Row label="Net Today" value={<span className={result.net >= 0 ? 'text-green-700 font-bold' : 'text-red-600 font-bold'}>{result.net >= 0 ? '+' : ''}${result.net.toLocaleString()}</span>} />
            </div>
          </div>

          {/* Cash + Status */}
          <div>
            <h3 className="font-serif font-bold text-[#1a4d2e] text-sm uppercase tracking-wide mb-2">Summary</h3>
            <div className="bg-white/50 rounded-lg px-4 py-1">
              <Row label="Cash" value={`$${result.cashAfter.toLocaleString()}`} sub={`was $${result.cashBefore.toLocaleString()}`} />
              <Row label="Condition" value={<>{Math.round(result.conditionAfter)} <Delta value={result.conditionChange} /></>} />
              <Row label="Reputation" value={<>{Math.round(result.reputationAfter)} <Delta value={result.reputationChange} /></>} />
            </div>
          </div>

          {result.notes.length > 0 && (
            <div className="space-y-2">
              {result.notes.map((note, i) => (
                <div key={i} className="flex gap-2 text-sm text-[#3d2b1f] bg-[#ede3cc] rounded-lg px-3 py-2">
                  <span>📋</span><span>{note}</span>
                </div>
              ))}
            </div>
          )}

          <button onClick={closeModal} className="w-full bg-[#1a4d2e] hover:bg-[#2d6e4e] text-white font-bold py-3 rounded-xl text-base transition-colors cursor-pointer">
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
