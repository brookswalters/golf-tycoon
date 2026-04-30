import { useGameStore, useActiveCourse } from '../../game/state';
import { FRONT_9_LAYOUT, BACK_9_LAYOUT, BUILDING_PLOTS } from '../../game/courseLayout';
import { BUILDINGS } from '../../game/constants';

function conditionColor(condition: number, opacity = 1): string {
  if (condition < 40) return `rgba(180,40,40,${opacity})`;
  if (condition < 70) return `rgba(200,160,30,${opacity})`;
  return `rgba(34,100,54,${opacity})`;
}

export function CourseMap() {
  const course = useActiveCourse();
  const selectedHole = useGameStore(s => s.selectedHole);
  const selectHole = useGameStore(s => s.selectHole);
  const setActivePanel = useGameStore(s => s.setActivePanel);
  const startBuilding = useGameStore(s => s.startBuilding);
  const cash = useGameStore(s => s.cash);

  const holeMap = new Map(course.holes.map(h => [h.number, h]));

  function handleBuildingPlotClick(plotType: string) {
    if (plotType === 'clubhouse') return;
    const existing = course.buildings.find(b => b.type === plotType);
    if (existing) return; // already built or building
    const def = BUILDINGS[plotType as keyof typeof BUILDINGS];
    if (!def) return;
    if (cash >= def.cost) {
      if (confirm(`Build ${def.label} for $${def.cost.toLocaleString()}? (${def.days} days construction)`)) {
        startBuilding(plotType as keyof typeof BUILDINGS);
      }
    }
  }

  const allLayouts = [...FRONT_9_LAYOUT, ...BACK_9_LAYOUT];

  return (
    <div className="bg-[#f5efe0] border border-[#c9a961]/50 rounded-xl shadow-md overflow-hidden">
      <div className="px-4 py-3 border-b border-[#c9a961]/30">
        <h3 className="font-serif text-[#1a4d2e] font-bold text-base uppercase tracking-wide">Course Map</h3>
      </div>
      <div className="w-full overflow-x-auto">
        <svg viewBox="0 0 1000 700" className="w-full" style={{ minWidth: 420, background: '#e8f0e0' }}>
          {/* Background */}
          <rect width="1000" height="700" fill="#d4e8c2" />

          {/* Dividing line between front/back 9 */}
          {course.has18Holes && (
            <line x1="520" y1="0" x2="520" y2="700" stroke="#a0c080" strokeWidth="1" strokeDasharray="6,4" opacity="0.5" />
          )}

          {/* Building plots */}
          {BUILDING_PLOTS.map(plot => {
            const existing = course.buildings.find(b => b.type === plot.type);
            const isBuilt = existing && !existing.completesOnDay;
            const isUnderConstruction = existing && !!existing.completesOnDay;
            const isClubhouse = plot.type === 'clubhouse';
            const def = BUILDINGS[plot.type as keyof typeof BUILDINGS];
            const canAfford = def && cash >= def.cost;

            let fill = isClubhouse ? '#5c3d1e' : isBuilt ? '#4a7c59' : isUnderConstruction ? '#c9a961' : canAfford ? '#b0c890' : '#c0b8a8';
            let stroke = isBuilt || isClubhouse ? '#2d4a1e' : '#8a9878';

            return (
              <g key={plot.id} onClick={() => handleBuildingPlotClick(plot.type)} style={{ cursor: isClubhouse || isBuilt ? 'default' : 'pointer' }}>
                <rect x={plot.x} y={plot.y} width={plot.width} height={plot.height} fill={fill} stroke={stroke} strokeWidth="1.5" rx="3" opacity={isBuilt || isClubhouse ? 1 : 0.75} />
                {isUnderConstruction && (
                  <text x={plot.x + plot.width / 2} y={plot.y + plot.height / 2 + 4} textAnchor="middle" fontSize="8" fill="#3d2b1f" fontWeight="bold">🔨</text>
                )}
                {!existing && !isClubhouse && (
                  <text x={plot.x + plot.width / 2} y={plot.y + plot.height / 2 + 4} textAnchor="middle" fontSize="10" fill="#5c4033">+</text>
                )}
                <text x={plot.x + plot.width / 2} y={plot.y - 3} textAnchor="middle" fontSize="7" fill="#3d2b1f">{plot.label}</text>
              </g>
            );
          })}

          {/* Holes */}
          {allLayouts.map(layout => {
            const holeData = holeMap.get(layout.holeNumber);
            const isBack9 = layout.holeNumber >= 10;
            const batch = layout.underConstructionBatch;

            // Show back 9 as locked if not started
            if (isBack9 && !holeData) {
              return (
                <g key={layout.holeNumber} opacity="0.3">
                  <polygon points={layout.fairwayPath} fill="#b0c890" stroke="#8aaa70" strokeWidth="0.5" />
                  <circle cx={layout.greenPos.x} cy={layout.greenPos.y} r="10" fill="#80b060" stroke="#5a8040" strokeWidth="0.5" />
                  <text x={layout.labelPos.x} y={layout.labelPos.y} textAnchor="middle" fontSize="9" fill="#506040" fontWeight="bold">{layout.holeNumber}</text>
                </g>
              );
            }

            if (!holeData) return null;

            const isUnderConstruction = !!holeData.constructionCompletesOnDay;
            const isSelected = selectedHole === layout.holeNumber;
            const fill = isUnderConstruction ? '#c9a961' : conditionColor(holeData.condition, 0.85);
            const greenFill = isUnderConstruction ? '#b89040' : conditionColor(holeData.condition, 1);

            return (
              <g key={layout.holeNumber} onClick={() => selectHole(isSelected ? null : layout.holeNumber)} style={{ cursor: 'pointer' }}>
                {isSelected && (
                  <polygon points={layout.fairwayPath} fill="none" stroke="#c9a961" strokeWidth="3" />
                )}
                <polygon points={layout.fairwayPath} fill={fill} stroke={isSelected ? '#c9a961' : '#2d4a1e'} strokeWidth={isSelected ? 0 : 0.5} />
                {isUnderConstruction ? (
                  <g>
                    <circle cx={layout.greenPos.x} cy={layout.greenPos.y} r="10" fill="#b89040" stroke="#8a6020" strokeWidth="1" />
                    <text x={layout.greenPos.x} y={layout.greenPos.y + 4} textAnchor="middle" fontSize="9" fill="#3d2b1f">🔨</text>
                  </g>
                ) : (
                  <>
                    <circle cx={layout.greenPos.x} cy={layout.greenPos.y} r="10" fill={greenFill} stroke="#1a4d2e" strokeWidth="1" />
                    <rect x={layout.teePos.x - 4} y={layout.teePos.y - 3} width="8" height="6" fill="#f5efe0" stroke="#3d2b1f" strokeWidth="0.5" rx="1" />
                    {holeData.signature && (
                      <text x={layout.greenPos.x} y={layout.greenPos.y - 14} textAnchor="middle" fontSize="9">⭐</text>
                    )}
                  </>
                )}
                <text x={layout.labelPos.x} y={layout.labelPos.y} textAnchor="middle" fontSize="9" fill={isUnderConstruction ? '#3d2b1f' : '#f5efe0'} fontWeight="bold">{layout.holeNumber}</text>
              </g>
            );
          })}

          {/* Legend */}
          <g transform="translate(535, 640)">
            <rect width="200" height="50" fill="rgba(245,239,224,0.85)" rx="4" />
            <circle cx="16" cy="14" r="5" fill="#22643a" /><text x="26" y="18" fontSize="8" fill="#3d2b1f">Good (70+)</text>
            <circle cx="16" cy="28" r="5" fill="#c8a01e" /><text x="26" y="32" fontSize="8" fill="#3d2b1f">Fair (40–70)</text>
            <circle cx="16" cy="42" r="5" fill="#b42828" /><text x="26" y="46" fontSize="8" fill="#3d2b1f">Poor (&lt;40)</text>
            <circle cx="106" cy="14" r="5" fill="#c9a961" /><text x="116" y="18" fontSize="8" fill="#3d2b1f">Construction</text>
          </g>
        </svg>
      </div>
    </div>
  );
}
