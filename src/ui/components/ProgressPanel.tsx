import { useGameStore, useActiveCourse } from '../../game/state';
import { getPhaseGoal } from '../../game/progression';

export function ProgressPanel() {
  const state = useGameStore(s => s);
  const course = useActiveCourse();
  const goal = getPhaseGoal({ ...state, courses: [course] });

  const history = useGameStore(s => s.history);
  const last30 = history.slice(-30);
  const maxAbs = Math.max(1, ...last30.map(d => Math.abs(d.net)));

  return (
    <div className="bg-[#f5efe0] border border-[#c9a961]/50 rounded-xl p-5 shadow-md space-y-4">
      <h3 className="font-serif text-[#1a4d2e] font-bold text-base uppercase tracking-wide">
        {goal.unlocked ? '🏆 Phase 2 Ready!' : 'Goal: ' + goal.label}
      </h3>

      {!goal.unlocked && (
        <p className="text-[#5c4033] text-xs">{goal.description}</p>
      )}

      {/* Milestone progress bars */}
      <div className="space-y-3">
        {goal.milestones.map(m => (
          <div key={m.label} className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-[#5c4033]">
              <span className="uppercase tracking-wide">{m.label}</span>
              <span>{m.format(m.current)} / {m.format(m.target)}</span>
            </div>
            <div className="h-2.5 bg-[#ede3cc] rounded-full overflow-hidden border border-[#c9a961]/30">
              <div
                className={`h-full rounded-full transition-all duration-500 ${m.progress >= 1 ? 'bg-[#c9a961]' : 'bg-[#2d6e4e]'}`}
                style={{ width: `${m.progress * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Income chart */}
      {last30.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-[#5c4033] uppercase tracking-wide mb-2">
            Last {last30.length} Days — Net Income
          </p>
          <div className="flex items-end gap-0.5 h-16">
            {last30.map((d, i) => {
              const pct = Math.abs(d.net) / maxAbs;
              const isPos = d.net >= 0;
              return (
                <div key={i} className="flex-1 flex flex-col justify-end" title={`Day ${d.day}: ${d.net >= 0 ? '+' : ''}$${d.net}`}>
                  <div
                    className={`rounded-sm ${isPos ? 'bg-[#2d6e4e]' : 'bg-red-500'}`}
                    style={{ height: `${Math.max(2, pct * 100)}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-xs text-[#5c4033] mt-1">
            <span>{last30.length} days ago</span>
            <span>Today</span>
          </div>
        </div>
      )}
    </div>
  );
}
