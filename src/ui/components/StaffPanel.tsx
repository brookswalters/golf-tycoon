import { useGameStore, useActiveCourse } from '../../game/state';
import { SUPERINTENDENT_SIGNING_BONUS, PRO_SIGNING_BONUS, FIRE_REP_PENALTY } from '../../game/constants';
import type { Staff } from '../../game/types';

const ROLE_LABEL: Record<string, string> = { superintendent: 'Superintendent', pro: 'Head Pro' };
const ROLE_DESC: Record<string, string> = {
  superintendent: 'Auto-maintains the course. Higher skill = better condition gains.',
  pro: 'Runs lessons, boosts pro shop revenue, attracts serious golfers.',
};

function StaffCard({ member, day }: { member: Staff; day: number }) {
  const fireStaff = useGameStore(s => s.fireStaff);
  const giveRaise = useGameStore(s => s.giveRaise);
  const isLocked = member.lockedUntilDay ? day < member.lockedUntilDay : false;

  return (
    <div className="bg-white/50 rounded-lg p-3 space-y-2">
      <div className="flex justify-between items-start">
        <div>
          <p className="font-semibold text-[#1a4d2e] text-sm">{member.name}</p>
          <p className="text-xs text-[#5c4033]">{ROLE_LABEL[member.role]}</p>
        </div>
        <span className="bg-[#2d6e4e] text-white text-xs font-bold px-2 py-0.5 rounded-full">Skill {member.skill}</span>
      </div>
      <div className="flex justify-between text-xs text-[#5c4033]">
        <span>${member.weeklyWage.toLocaleString()}/wk</span>
        <span>Day {day - member.hiredDay} employed</span>
      </div>
      {isLocked && <p className="text-xs text-[#c9a961]">Raise locked in — retained until Day {member.lockedUntilDay}</p>}
      <div className="flex gap-2">
        <button
          onClick={() => giveRaise(member.id)}
          disabled={isLocked}
          className="flex-1 text-xs py-1.5 rounded border border-[#c9a961] text-[#1a4d2e] font-semibold hover:bg-[#c9a961]/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          +10% Raise
        </button>
        <button
          onClick={() => { if (confirm(`Fire ${member.name}?${member.skill >= 70 ? ` Warning: -${FIRE_REP_PENALTY} reputation.` : ''}`)) fireStaff(member.id); }}
          className="flex-1 text-xs py-1.5 rounded border border-red-300 text-red-600 font-semibold hover:bg-red-50 transition-colors"
        >
          Fire
        </button>
      </div>
    </div>
  );
}

export function StaffPanel() {
  const course = useActiveCourse();
  const day = useGameStore(s => s.day);
  const setActivePanel = useGameStore(s => s.setActivePanel);

  const superintendent = course.staff.find(s => s.role === 'superintendent');
  const headPro = course.staff.find(s => s.role === 'pro');

  return (
    <div className="bg-[#f5efe0] border border-[#c9a961]/50 rounded-xl p-5 shadow-md space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-serif text-[#1a4d2e] font-bold text-base uppercase tracking-wide">Staff</h3>
        <button
          onClick={() => setActivePanel('hire')}
          className="text-xs font-semibold text-[#2d6e4e] border border-[#2d6e4e] px-3 py-1 rounded-lg hover:bg-[#2d6e4e]/10 transition-colors"
        >
          + Hire
        </button>
      </div>

      {course.staff.length === 0 ? (
        <p className="text-sm text-[#5c4033] italic text-center py-4">No staff hired yet. You're running the place solo.</p>
      ) : (
        <div className="space-y-3">
          {course.staff.map(s => <StaffCard key={s.id} member={s} day={day} />)}
        </div>
      )}

      {/* Role info for unhired roles */}
      {['superintendent', 'pro'].map(role => {
        const hired = course.staff.find(s => s.role === role);
        if (hired) return null;
        return (
          <div key={role} className="bg-[#ede3cc] rounded-lg p-3 opacity-70">
            <p className="font-semibold text-[#3d2b1f] text-sm">{ROLE_LABEL[role]} — Not Hired</p>
            <p className="text-xs text-[#5c4033] mt-1">{ROLE_DESC[role]}</p>
            <p className="text-xs text-[#5c4033] mt-1">Signing bonus: ${(role === 'superintendent' ? SUPERINTENDENT_SIGNING_BONUS : PRO_SIGNING_BONUS).toLocaleString()}</p>
          </div>
        );
      })}

      {course.staff.length > 0 && (
        <div className="border-t border-[#c9a961]/30 pt-3">
          <div className="flex justify-between text-sm">
            <span className="text-[#5c4033]">Weekly payroll</span>
            <span className="font-bold text-[#3d2b1f]">${course.staff.reduce((s, m) => s + m.weeklyWage, 0).toLocaleString()}</span>
          </div>
        </div>
      )}
    </div>
  );
}
