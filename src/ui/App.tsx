import { useEffect, useRef, useState } from 'react';
import { useGameStore, useActiveCourse, useIsInSeason } from '../game/state';
import { hasSave } from '../game/save';
import { Dashboard } from './components/Dashboard';
import { PricingPanel } from './components/PricingPanel';
import { DayReport } from './components/DayReport';
import { ProgressPanel } from './components/ProgressPanel';
import { CourseMap } from './components/CourseMap';
import { HoleDetailPanel } from './components/HoleDetailPanel';
import { StaffPanel } from './components/StaffPanel';
import { HirePanel } from './components/HirePanel';
import { ExpansionPanel } from './components/ExpansionPanel';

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
      <button onClick={() => setOpen(o => !o)} className="text-[#c9a961] hover:text-white text-sm font-semibold px-3 py-1 rounded-lg border border-[#c9a961]/30 hover:border-[#c9a961] transition-colors">
        ⚙ Menu
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 bg-[#3d2b1f] border border-[#c9a961]/30 rounded-xl shadow-xl z-50 w-40 overflow-hidden">
          <button onClick={() => { manualSave(); setOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-[#f5efe0] hover:bg-[#5c4033] transition-colors">💾 Save</button>
          {hasSave() && <button onClick={() => { loadSavedGame(); setOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-[#f5efe0] hover:bg-[#5c4033] transition-colors">📂 Load</button>}
          <button onClick={() => { if (confirm('Start a new game?')) { newGame(); setOpen(false); } }} className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-[#5c4033] transition-colors">🔄 New Game</button>
        </div>
      )}
    </div>
  );
}

type Tab = 'course' | 'manage' | 'expand';

export function App() {
  const advanceDay = useGameStore(s => s.advanceDay);
  const modalOpen = useGameStore(s => s.modalOpen);
  const loadSavedGame = useGameStore(s => s.loadSavedGame);
  const inSeason = useIsInSeason();
  const course = useActiveCourse();
  const activePanel = useGameStore(s => s.activePanel);
  const setActivePanel = useGameStore(s => s.setActivePanel);
  const [tab, setTab] = useState<Tab>('course');

  useEffect(() => { if (hasSave()) loadSavedGame(); }, []);

  const underConstruction = course.buildings.filter(b => b.completesOnDay).length
    + course.holes.filter(h => h.constructionCompletesOnDay).length;

  return (
    <div className="min-h-screen bg-[#1a4d2e] font-sans">
      {/* Header */}
      <header className="bg-[#0f2e1a] border-b border-[#c9a961]/20 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">⛳</span>
          <div>
            <h1 className="text-[#c9a961] font-serif font-bold text-lg leading-none">Golf Tycoon</h1>
            <p className="text-[#4a9168] text-xs">{course.name} · {course.region}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {underConstruction > 0 && (
            <span className="text-[#c9a961] text-xs font-semibold">🔨 {underConstruction} under construction</span>
          )}
          <SaveMenu />
        </div>
      </header>

      {/* Tab bar */}
      <div className="bg-[#0f2e1a] border-b border-[#c9a961]/10 px-4 flex gap-1">
        {([['course', '⛳ Course'], ['manage', '👥 Manage'], ['expand', '🏗️ Expand']] as [Tab, string][]).map(([t, label]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-semibold transition-colors ${tab === t ? 'text-[#c9a961] border-b-2 border-[#c9a961]' : 'text-[#4a9168] hover:text-[#c9a961]'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <main className="max-w-5xl mx-auto px-4 py-5">
        {tab === 'course' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
            <div className="space-y-4">
              <CourseMap />
              {activePanel === 'none' && <HoleDetailPanel />}
            </div>
            <div className="space-y-4">
              <Dashboard />
              <PricingPanel />
              <button
                onClick={advanceDay}
                disabled={modalOpen}
                className={`w-full py-4 rounded-xl text-lg font-bold transition-all shadow-lg
                  ${modalOpen ? 'bg-[#5c4033]/50 text-[#5c4033] cursor-not-allowed'
                    : inSeason ? 'bg-[#c9a961] hover:bg-[#a8863c] text-[#1a4d2e] active:scale-[0.98] cursor-pointer'
                    : 'bg-[#5c4033] hover:bg-[#3d2b1f] text-[#f5efe0] active:scale-[0.98] cursor-pointer'
                  }`}
              >
                {inSeason ? '⛳ Advance Day' : '❄️ Advance Day (Off Season)'}
              </button>
              <ProgressPanel />
            </div>
          </div>
        )}

        {tab === 'manage' && (
          <div className="max-w-lg mx-auto space-y-4">
            {activePanel === 'hire' ? <HirePanel /> : <StaffPanel />}

            {/* Buildings status */}
            <div className="bg-[#f5efe0] border border-[#c9a961]/50 rounded-xl p-5 shadow-md space-y-3">
              <h3 className="font-serif text-[#1a4d2e] font-bold text-base uppercase tracking-wide">Facilities</h3>
              {course.buildings.length === 0 ? (
                <p className="text-sm text-[#5c4033] italic text-center py-3">No facilities built yet. Use the Course tab to build.</p>
              ) : (
                course.buildings.map(b => (
                  <div key={b.id} className="flex justify-between items-center bg-[#ede3cc] rounded-lg px-3 py-2">
                    <div>
                      <p className="font-semibold text-[#1a4d2e] text-sm capitalize">{b.type.replace('_', ' ')}</p>
                      <p className="text-xs text-[#5c4033]">${b.dailyUpkeep}/day upkeep</p>
                    </div>
                    {b.completesOnDay
                      ? <span className="text-xs text-[#c9a961] font-semibold">🔨 Building…</span>
                      : <span className="text-xs text-[#2d6e4e] font-semibold">✓ Open</span>
                    }
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'expand' && (
          <div className="max-w-lg mx-auto">
            <ExpansionPanel />
          </div>
        )}
      </main>

      <DayReport />
    </div>
  );
}
