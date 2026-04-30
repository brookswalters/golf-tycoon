# Golf Tycoon — Design Document

## Phase Roadmap

| Phase | Name | Status |
|-------|------|--------|
| 1 | Pine Hollow Par-3 — Survive the First Season | ✅ **Current** |
| 2 | Full 18-Hole Course + Membership System | 🔒 Locked (need $25k + 60 rep) |
| 3 | Staff, Buildings, Pro Shop, Restaurant | 🔒 |
| 4 | 3D Course Map + Visual Course Builder | 🔒 |
| 5 | Tournaments — Club Events → Regional Opens | 🔒 |
| 6 | Championship Status + PGA-Level Events | 🔒 |
| 7 | Host a Major | 🔒 |

## Phase 1 — Current Status

**Working:**
- Daily simulation loop (demand, pricing, weather, maintenance)
- Price elasticity curve
- Condition + reputation system
- Off-season (Nov–Mar) handling
- Auto-save / load / new game
- Phase 2 unlock detection

**Unlock condition:** Cash ≥ $12,000 AND Reputation ≥ 55

## Balance Changelog

| Date | Change | Reason |
|------|--------|--------|
| v1.0 | Initial values from spec | Baseline |
| v1.1 | Phase 2 unlock: $25k → $12k cash, rep 60 → 55 | No upgrades in Phase 1 means no cash sink — target was too extreme for a no-upgrade run |

## Open Questions / TODOs

- [ ] Does the Phase 2 unlock feel achievable in one season? (Play test)
- [ ] Is the price curve too punishing at >$25?
- [ ] Add a "close course for a day" option for bad weather days?
- [ ] Phase 2: membership system design
- [ ] Phase 4: Vite + Three.js or full rewrite for 3D?
