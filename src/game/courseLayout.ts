export interface HoleLayout {
  holeNumber: number;
  fairwayPath: string;   // SVG polygon points
  greenPos: { x: number; y: number };
  teePos: { x: number; y: number };
  labelPos: { x: number; y: number };
  underConstructionBatch?: number; // 1, 2, or 3 for back-9 batches
}

export interface BuildingPlot {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
}

// Front 9 — laid out in a loop on the left half of the 1000x700 canvas
export const FRONT_9_LAYOUT: HoleLayout[] = [
  {
    holeNumber: 1,
    teePos: { x: 80, y: 90 },
    greenPos: { x: 200, y: 145 },
    fairwayPath: '75,80 90,100 210,155 195,135',
    labelPos: { x: 140, y: 100 },
  },
  {
    holeNumber: 2,
    teePos: { x: 225, y: 130 },
    greenPos: { x: 340, y: 78 },
    fairwayPath: '220,120 235,140 350,88 338,68',
    labelPos: { x: 275, y: 90 },
  },
  {
    holeNumber: 3,
    teePos: { x: 360, y: 95 },
    greenPos: { x: 445, y: 175 },
    fairwayPath: '355,85 368,105 455,185 442,165',
    labelPos: { x: 395, y: 120 },
  },
  {
    holeNumber: 4,
    teePos: { x: 465, y: 195 },
    greenPos: { x: 395, y: 300 },
    fairwayPath: '455,185 475,205 405,310 385,290',
    labelPos: { x: 418, y: 242 },
  },
  {
    holeNumber: 5,
    teePos: { x: 370, y: 320 },
    greenPos: { x: 250, y: 355 },
    fairwayPath: '365,310 375,330 260,365 245,345',
    labelPos: { x: 305, y: 330 },
  },
  {
    holeNumber: 6,
    teePos: { x: 225, y: 375 },
    greenPos: { x: 130, y: 300 },
    fairwayPath: '220,365 230,385 140,310 125,290',
    labelPos: { x: 168, y: 330 },
  },
  {
    holeNumber: 7,
    teePos: { x: 108, y: 275 },
    greenPos: { x: 72, y: 400 },
    fairwayPath: '100,268 116,282 80,410 65,392',
    labelPos: { x: 80, y: 335 },
  },
  {
    holeNumber: 8,
    teePos: { x: 88, y: 425 },
    greenPos: { x: 205, y: 480 },
    fairwayPath: '82,415 94,435 215,490 200,470',
    labelPos: { x: 145, y: 448 },
  },
  {
    holeNumber: 9,
    teePos: { x: 228, y: 500 },
    greenPos: { x: 118, y: 578 },
    fairwayPath: '222,490 234,510 128,588 112,568',
    labelPos: { x: 168, y: 535 },
  },
];

// Back 9 — right half of canvas, holes 10-18 in 3 batches
export const BACK_9_LAYOUT: HoleLayout[] = [
  // Batch 1 — holes 10-12
  {
    holeNumber: 10,
    teePos: { x: 560, y: 95 },
    greenPos: { x: 680, y: 130 },
    fairwayPath: '554,85 566,105 690,140 675,120',
    labelPos: { x: 615, y: 105 },
    underConstructionBatch: 1,
  },
  {
    holeNumber: 11,
    teePos: { x: 705, y: 118 },
    greenPos: { x: 800, y: 80 },
    fairwayPath: '700,108 712,128 810,90 795,70',
    labelPos: { x: 750, y: 90 },
    underConstructionBatch: 1,
  },
  {
    holeNumber: 12,
    teePos: { x: 820, y: 95 },
    greenPos: { x: 900, y: 195 },
    fairwayPath: '815,85 825,105 910,205 895,185',
    labelPos: { x: 860, y: 138 },
    underConstructionBatch: 1,
  },
  // Batch 2 — holes 13-15
  {
    holeNumber: 13,
    teePos: { x: 912, y: 215 },
    greenPos: { x: 820, y: 310 },
    fairwayPath: '906,205 918,225 830,320 815,300',
    labelPos: { x: 858, y: 260 },
    underConstructionBatch: 2,
  },
  {
    holeNumber: 14,
    teePos: { x: 800, y: 328 },
    greenPos: { x: 690, y: 280 },
    fairwayPath: '795,318 805,338 700,290 685,270',
    labelPos: { x: 742, y: 298 },
    underConstructionBatch: 2,
  },
  {
    holeNumber: 15,
    teePos: { x: 665, y: 268 },
    greenPos: { x: 560, y: 320 },
    fairwayPath: '660,258 670,278 570,330 555,310',
    labelPos: { x: 608, y: 290 },
    underConstructionBatch: 2,
  },
  // Batch 3 — holes 16-18
  {
    holeNumber: 16,
    teePos: { x: 545, y: 340 },
    greenPos: { x: 640, y: 435 },
    fairwayPath: '540,330 550,350 650,445 635,425',
    labelPos: { x: 588, y: 388 },
    underConstructionBatch: 3,
  },
  {
    holeNumber: 17,
    teePos: { x: 660, y: 452 },
    greenPos: { x: 775, y: 410 },
    fairwayPath: '655,442 665,462 785,420 770,400',
    labelPos: { x: 712, y: 428 },
    underConstructionBatch: 3,
  },
  {
    holeNumber: 18,
    teePos: { x: 798, y: 425 },
    greenPos: { x: 880, y: 530 },
    fairwayPath: '793,415 803,435 890,540 875,520',
    labelPos: { x: 838, y: 475 },
    underConstructionBatch: 3,
  },
];

export const ALL_HOLES_LAYOUT = [...FRONT_9_LAYOUT, ...BACK_9_LAYOUT];

export const BUILDING_PLOTS: BuildingPlot[] = [
  { id: 'clubhouse',     type: 'clubhouse',     x: 30,  y: 590, width: 70, height: 50, label: 'Clubhouse' },
  { id: 'driving_range', type: 'driving_range',  x: 30,  y: 430, width: 30, height: 80, label: 'Range' },
  { id: 'pro_shop',      type: 'pro_shop',       x: 30,  y: 50,  width: 40, height: 30, label: 'Pro Shop' },
  { id: 'snack_bar',     type: 'snack_bar',      x: 200, y: 230, width: 35, height: 25, label: 'Snack Bar' },
];
