import { useGameStore } from '../../game/state';

const WEATHER_EMOJI: Record<string, string> = {
  sunny: '☀️', cloudy: '⛅', rainy: '🌧️', stormy: '⛈️', cold: '🥶',
};

function Delta({ value, unit = '' }: { value: number; unit?: string }) {
  const sign = value >= 0 ? '+' : '';
  const cls = value > 0 ? 'text-green-600' : value < 0 ? 'text-red-600' : 'text-[#5c4033]';
  return <span className={`font-semibold ${cls}`}>{sign}{typeof value === 'number' ? value.toFixed(value % 1 === 0 ? 0 : 1) : value}{unit}</span>;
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

  if (!modalOpen || !result) return null;

  const prevRounds = history.length >= 2 ? history[history.length - 2].roundsPlayed : null;
  const roundsDelta = prevRounds !== null ? result.roundsPlayed - prevRounds : null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#f5efe0] rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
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
          {/* Phase 2 unlock banner */}
          {phase2Unlocked && (
            <div className="bg-[#c9a961] rounded-lg p-4 text-center">
              <p className="text-[#1a4d2e] font-bold text-lg">🏆 Phase 2 Unlocked!</p>
              <p className="text-[#3d2b1f] text-sm mt-1">You've earned the right to expand to a full 18-hole course.</p>
            </div>
          )}

          {/* Rounds */}
          <div className="bg-[#ede3cc] rounded-lg p-4">
            <p className="text-xs font-semibold text-[#5c4033] uppercase tracking-wide mb-1">Rounds Played</p>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-[#1a4d2e]">{result.roundsPlayed}</span>
              {roundsDelta !== null && (
                <Delta value={roundsDelta} unit=" from yesterday" />
              )}
            </div>
          </div>

          {/* Financials */}
          <div>
            <h3 className="font-serif font-bold text-[#1a4d2e] text-sm uppercase tracking-wide mb-2">Financials</h3>
            <div className="bg-white/50 rounded-lg px-4 py-1">
              <Row label="Green Fee Revenue" value={`$${result.revenue.toLocaleString()}`} />
              <Row label="Maintenance" value={`-$${result.expenses > 35 ? (result.expenses - 35).toLocaleString() : 0}`} />
              <Row label="Fixed Expenses" value="-$35" />
              <Row
                label="Net Today"
                value={
                  <span className={result.net >= 0 ? 'text-green-700' : 'text-red-600'}>
                    {result.net >= 0 ? '+' : ''}${result.net.toLocaleString()}
                  </span>
                }
              />
            </div>
          </div>

          {/* Cash flow */}
          <div>
            <h3 className="font-serif font-bold text-[#1a4d2e] text-sm uppercase tracking-wide mb-2">Cash</h3>
            <div className="bg-white/50 rounded-lg px-4 py-1">
              <Row label="Opening Cash" value={`$${result.cashBefore.toLocaleString()}`} />
              <Row label="Closing Cash" value={`$${result.cashAfter.toLocaleString()}`} />
            </div>
          </div>

          {/* Condition & Reputation */}
          <div>
            <h3 className="font-serif font-bold text-[#1a4d2e] text-sm uppercase tracking-wide mb-2">Course Status</h3>
            <div className="bg-white/50 rounded-lg px-4 py-1">
              <Row
                label="Condition"
                value={<>{Math.round(result.conditionAfter)} <Delta value={result.conditionChange} /></>}
                sub={`was ${Math.round(result.conditionBefore)}`}
              />
              <Row
                label="Reputation"
                value={<>{Math.round(result.reputationAfter)} <Delta value={result.reputationChange} /></>}
                sub={`was ${Math.round(result.reputationBefore)}`}
              />
            </div>
          </div>

          {/* Notes */}
          {result.notes.length > 0 && (
            <div className="space-y-2">
              {result.notes.map((note, i) => (
                <div key={i} className="flex gap-2 text-sm text-[#3d2b1f] bg-[#ede3cc] rounded-lg px-3 py-2">
                  <span>📋</span>
                  <span>{note}</span>
                </div>
              ))}
            </div>
          )}

          {/* Continue */}
          <button
            onClick={closeModal}
            className="w-full bg-[#1a4d2e] hover:bg-[#2d6e4e] text-white font-bold py-3 rounded-xl text-base transition-colors cursor-pointer"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
