import { useEffect, useRef, useState } from 'react';
import { useGameStore, useActiveCourse, useIsInSeason } from '../game/state';
import { hasSave } from '../game/save';
import { Dashboard } from './components/Dashboard';
import { PricingPanel } from './components/PricingPanel';
import { DayReport } from './components/DayReport';
import { ProgressPanel } from './components/ProgressPanel';

function SaveMenu() {
  const [open, setOpen] = useState(false);
  const manualSave = useGameStore(s => s.manualSave);
  const loadSavedGame = useGameStore(s => s.loadSavedGame);
  const newGame = useGameStore(s => s.newGame);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="text-[#c9a961] hover:text-white text-sm font-semibold px-3 py-1 rounded-lg border border-[#c9a961]/30 hover:border-[#c9a961] transition-colors"
      >
        ⚙ Menu
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 bg-[#3d2b1f] border border-[#c9a961]/30 rounded-xl shadow-xl z-50 w-40 overflow-hidden">
          <button onClick={() => { manualSave(); setOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-[#f5efe0] hover:bg-[#5c4033] transition-colors">💾 Save</button>
          {hasSave() && <button onClick={() => { loadSavedGame(); setOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-[#f5efe0] hover:bg-[#5c4033] transition-colors">📂 Load</button>}
          <button onClick={() => { if (confirm('Start a new game? Your current game will be lost.')) { newGame(); setOpen(false); } }} className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-[#5c4033] transition-colors">🔄 New Game</button>
        </div>
      )}
    </div>
  );
}

export function App() {
  const advanceDay = useGameStore(s => s.advanceDay);
  const modalOpen = useGameStore(s => s.modalOpen);
  const loadSavedGame = useGameStore(s => s.loadSavedGame);
  const inSeason = useIsInSeason();
  const course = useActiveCourse();

  // Load save on first mount if one exists
  useEffect(() => {
    if (hasSave()) loadSavedGame();
  }, []);

  return (
    <div className="min-h-screen bg-[#1a4d2e] font-sans">
      {/* Top nav */}
      <header className="bg-[#0f2e1a] border-b border-[#c9a961]/20 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">⛳</span>
          <div>
            <h1 className="text-[#c9a961] font-serif font-bold text-lg leading-none">Golf Tycoon</h1>
            <p className="text-[#4a9168] text-xs">{course.name} · {course.region}</p>
          </div>
        </div>
        <SaveMenu />
      </header>

      {/* Main layout */}
      <main className="max-w-4xl mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-[1fr_320px] gap-5">
        {/* Left column */}
        <div className="space-y-5">
          <Dashboard />
          <PricingPanel />

          {/* Advance Day button */}
          <button
            onClick={advanceDay}
            disabled={modalOpen}
            className={`w-full py-4 rounded-xl text-lg font-bold transition-all duration-150 shadow-lg
              ${modalOpen
                ? 'bg-[#5c4033]/50 text-[#5c4033] cursor-not-allowed'
                : inSeason
                  ? 'bg-[#c9a961] hover:bg-[#a8863c] text-[#1a4d2e] active:scale-[0.98] cursor-pointer'
                  : 'bg-[#5c4033] hover:bg-[#3d2b1f] text-[#f5efe0] active:scale-[0.98] cursor-pointer'
              }`}
          >
            {inSeason ? '⛳ Advance Day' : '❄️ Advance Day (Off Season)'}
          </button>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          <ProgressPanel />

          {/* Holes mini-list */}
          <div className="bg-[#f5efe0] border border-[#c9a961]/50 rounded-xl p-5 shadow-md">
            <h3 className="font-serif text-[#1a4d2e] font-bold text-base uppercase tracking-wide mb-3">
              The Course — 9 Holes
            </h3>
            <div className="space-y-1">
              {course.holes.map(hole => (
                <div key={hole.number} className="flex items-center gap-2 text-sm">
                  <span className="w-6 text-[#5c4033] font-mono text-xs">{hole.number}</span>
                  <div className="flex-1 h-1.5 bg-[#ede3cc] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${hole.condition > 70 ? 'bg-[#2d6e4e]' : hole.condition > 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ width: `${hole.condition}%` }}
                    />
                  </div>
                  <span className="text-xs text-[#5c4033] w-8 text-right">{Math.round(hole.condition)}</span>
                  <span className="text-xs text-[#3d2b1f] w-12 text-right font-mono">{hole.yardage}y</span>
                  {hole.signature && <span className="text-xs text-[#c9a961]">★</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Day report modal */}
      <DayReport />
    </div>
  );
}
