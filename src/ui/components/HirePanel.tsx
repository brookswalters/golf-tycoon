import { useGameStore } from '../../game/state';
import { SUPERINTENDENT_SIGNING_BONUS, PRO_SIGNING_BONUS, CANDIDATE_REFRESH_COST } from '../../game/constants';
import type { CandidateStaff } from '../../game/types';

const ROLE_LABEL: Record<string, string> = { superintendent: 'Superintendent', pro: 'Head Pro' };
const SIGNING_BONUS: Record<string, number> = { superintendent: SUPERINTENDENT_SIGNING_BONUS, pro: PRO_SIGNING_BONUS };

function CandidateCard({ candidate }: { candidate: CandidateStaff }) {
  const cash = useGameStore(s => s.cash);
  const hireStaff = useGameStore(s => s.hireStaff);
  const course = useGameStore(s => s.courses.find(c => c.id === s.activeCourseId)!);
  const alreadyHired = course.staff.some(s => s.role === candidate.role);
  const bonus = SIGNING_BONUS[candidate.role] ?? 1500;
  const canAfford = cash >= bonus;

  return (
    <div className="bg-white/50 rounded-lg p-3 space-y-2">
      <div className="flex justify-between items-start">
        <div>
          <p className="font-semibold text-[#1a4d2e] text-sm">{candidate.name}</p>
          <p className="text-xs text-[#5c4033]">{ROLE_LABEL[candidate.role]}</p>
        </div>
        <span className="bg-[#2d6e4e] text-white text-xs font-bold px-2 py-0.5 rounded-full">Skill {candidate.skill}</span>
      </div>
      <p className="text-xs text-[#5c4033] italic">"{candidate.bio}"</p>
      <div className="flex justify-between text-xs text-[#5c4033]">
        <span>${candidate.weeklyWage.toLocaleString()}/wk wage</span>
        <span>+${bonus.toLocaleString()} signing</span>
      </div>
      <button
        onClick={() => hireStaff(candidate)}
        disabled={!canAfford || alreadyHired}
        className="w-full text-sm py-2 rounded-lg bg-[#1a4d2e] text-white font-semibold hover:bg-[#2d6e4e] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {alreadyHired ? 'Role Filled' : !canAfford ? 'Not Enough Cash' : `Hire — $${bonus.toLocaleString()} signing`}
      </button>
    </div>
  );
}

export function HirePanel() {
  const candidates = useGameStore(s => s.candidatePool);
  const refreshCandidates = useGameStore(s => s.refreshCandidates);
  const cash = useGameStore(s => s.cash);
  const setActivePanel = useGameStore(s => s.setActivePanel);
  const refreshDay = useGameStore(s => s.candidatePoolRefreshedDay);
  const day = useGameStore(s => s.day);

  const supers = candidates.filter(c => c.role === 'superintendent');
  const pros   = candidates.filter(c => c.role === 'pro');

  return (
    <div className="bg-[#f5efe0] border border-[#c9a961]/50 rounded-xl p-5 shadow-md space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-serif text-[#1a4d2e] font-bold text-base uppercase tracking-wide">Help Wanted</h3>
        <button onClick={() => setActivePanel('staff')} className="text-[#5c4033] text-sm hover:text-[#3d2b1f]">← Back</button>
      </div>

      <div className="flex justify-between items-center">
        <p className="text-xs text-[#5c4033]">Refreshes every 14 days · Last: Day {refreshDay}</p>
        <button
          onClick={refreshCandidates}
          disabled={cash < CANDIDATE_REFRESH_COST}
          className="text-xs font-semibold text-[#2d6e4e] border border-[#2d6e4e] px-2 py-1 rounded hover:bg-[#2d6e4e]/10 disabled:opacity-40 transition-colors"
        >
          Refresh Pool — ${CANDIDATE_REFRESH_COST}
        </button>
      </div>

      {supers.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#5c4033] uppercase tracking-wide">Superintendent Candidates</p>
          {supers.map(c => <CandidateCard key={c.id} candidate={c} />)}
        </div>
      )}

      {pros.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#5c4033] uppercase tracking-wide">Head Pro Candidates</p>
          {pros.map(c => <CandidateCard key={c.id} candidate={c} />)}
        </div>
      )}
    </div>
  );
}
