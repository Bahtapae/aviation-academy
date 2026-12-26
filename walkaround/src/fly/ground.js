// The land under the flying exercises, for the lessons (view.js) and the videos (../plan/demo/jdstage.js). Drawn by makeFinal in
// ../plan/demo/jdfinal.js; what the keys mean stands there. Metres, x east, y north. The place is made up: training only.
import { RECT } from './flights.js';
const M = 1609, far = 4300, [cx, cy] = RECT.c, fx = [cx - RECT.w / 2, cx + RECT.w / 2], fy = [cy - RECT.d / 2, cy + RECT.d / 2];
export const GROUNDS = {
  // the practice area: roads every mile with the crossroads at [0, 0], and one large golden field for the rectangular course
  practice: { rwy: false, seed: 12, size: 8000, apt: false,
    roads: [[[0, -far], [0, far + 900]], [[-far, 0], [far, 0]], [[M, -far], [M, far + 900]], [[-M, -far], [-M, far + 900]], [[-far, M], [far, M]], [[-far, -M], [far, -M]]],
    fields: [
      { box: [fx[0], fy[0], fx[1], fy[1]], kind: 'gold', seed: 3, rot: false },
      { box: [12, fy[1] + 8, 800, M - 12], kind: 'crop', seed: 5, rot: true }, { box: [808, fy[1] + 8, M - 12, M - 12], kind: 'grass', seed: 7 },
      { box: [12, -M + 12, 790, -12], kind: 'crop', seed: 9 }, { box: [798, -M + 12, M - 12, -700], kind: 'plowed', seed: 11 }, { box: [798, -692, M - 12, -12], kind: 'corn', seed: 12, rot: true },
      { box: [-790, 12, -12, 800], kind: 'grass', seed: 13 }, { box: [-M + 12, 12, -798, 800], kind: 'crop', seed: 15, rot: true }, { box: [-M + 12, 808, -12, M - 12], kind: 'corn', seed: 17 },
      { box: [-790, -800, -12, -12], kind: 'stubble', seed: 19, rot: true }, { box: [-M + 12, -M + 12, -798, -12], kind: 'grass', seed: 21 }, { box: [-790, -M + 12, -12, -808], kind: 'crop', seed: 22 },
      { box: [M + 12, 12, 2500, M - 12], kind: 'crop', seed: 23 }, { box: [M + 12, -M + 12, 2700, -12], kind: 'grass', seed: 25 }],
    lake: [[-1190, 1180, 190]], houses: [[-58, 62, 180], [-90, 420, 90], [1660, -300, 270], [-1560, -250, 90], [640, -1560, 0], [2100, 1560, 180], [-420, 1660, 180]],
    trees: [[-98, 96, 26, 70, 60], [-60, 440, 14, 60, 40], [-1050, 1360, 60, 260, 120], [560, -1480, 60, 300, 130], [1950, 420, 70, 260, 240], [-1250, -1200, 80, 420, 260], [350, 1500, 40, 420, 60]], nearAt: [[0, 0, 420]] },
  // one runway with a crosswind sock: slips, crosswinds, the normal landing
  strip: { rwy: { w: 23, len: 1200, no: '36', far: '18' }, apt: 'small', seed: 8, papi: false, sockX: 34, roads: [[[-3200, -900], [3200, -900]]] },
  // the airport of the first parts: runway 36/18, a taxiway beside it (x = -105) with hold lines, hangars, a tower; the traffic pattern is in the west
  port: { rwy: { w: 23, len: 1200, no: '36', far: '18' }, apt: 'big', holds: true, seed: 8, papi: false, sockX: 34, size: 7200, roads: [[[-3500, -1000], [3500, -1000]], [[-2100, -2600], [-2100, 3600]]], lake: [[-1750, 1500, 240]], houses: [[-1500, -880, 180], [-900, -880, 180], [700, -880, 180], [-1980, 300, 90], [-1980, 900, 90]] },
  // a short runway with trees 50 feet high at both ends
  short: { rwy: { w: 18, len: 480, no: '36', far: '18' }, apt: 'small', seed: 14, papi: false, sockX: 30, trees: [[0, -134, 64, 170, 20, 1.2, 15.2], [0, 612, 72, 190, 22, 1.2, 15.2]] },
  // a grass runway: mown, with white markers (soft.js puts them there)
  soft: { rwy: false, seed: 21, apt: false, grass: true, fields: [{ box: [-22, -30, 22, 960], kind: 'mown', seed: 4, rot: true }, { box: [-330, -420, -26, 1100], kind: 'grass', seed: 6 }, { box: [26, -420, 360, 1100], kind: 'crop', seed: 8, rot: true }], houses: [[-120, 210, 90], [-150, 330, 90]], trees: [[-170, 270, 26, 60, 160]], nearAt: [[0, 0, 420], [0, 400, 420], [0, 800, 420]] },
};
GROUNDS.high = GROUNDS.practice;
