// Section 6, Weather: the fictional world and its weather days. Every report, forecast and chart on the page is
// SIMULATED for training (the airports KXYZ and KXYW and the reporting point XYZ are fictional). Formats follow the
// FAA Aviation Weather Handbook, FAA-H-8083-28B. Positions are in kilometres east (e) and north (n) of the runway 36
// threshold at KXYZ; heights in the 3D world are metres above the field (1,450 ft MSL).
import { parseMetar, parseTaf, parsePirep, utc, stamp, fbText } from './codes.js';

export const FIELD_FT = 1450;
export const PLACES = {
  KXYZ: { id: 'KXYZ', name: 'Aviationary Field', e: 0, n: 0.76, elev: 1450, note: 'Class E surface area. Runway 18/36, 5,000 ft. The weather station has an observer from 6 AM to 10 PM local time; outside those hours its reports are fully automated (AUTO).' },
  KXYW: { id: 'KXYW', name: 'Cedar Flats', e: -50, n: 6, elev: 1480, note: 'West of the ridge. Its weather station is fully automated.' },
  XYZ: { id: 'XYZ', name: 'XYZ reporting point', e: 0, n: 0.76, elev: 1450, note: 'The navigation aid on the field: pilot reports and winds aloft use it.' },
  PASS: { id: 'PASS', name: 'Ridge Pass', e: -26, n: 3, elev: 4100 },
};
export const RIDGE = { e: -26, n0: -9, n1: 15, crestFt: 5800, crestTypFt: 5400, passFt: 4100, passN: 3 };
export const HILL = { e: 1.9, n: 6.4, topFt: 1440, name: 'Departure Hill' };
export const LAKE = { e: 11.5, n: -2.5, re: 6, rn: 4.2, name: 'the lake' };
export const TZS = { MDT: { name: 'MDT', off: -6 }, MST: { name: 'MST', off: -7 } };
// two ways across: straight through the pass, or around the north end of the ridge
export const ROUTES = {
  pass: { id: 'pass', name: 'Through Ridge Pass', pts: [[0, 0.76], [-26, 3], [-50, 6]], nm: 27.2 },
  north: { id: 'north', name: 'Around the north end', pts: [[0, 0.76], [-26, 19.5], [-50, 6]], nm: 32.6 },
};

// ---------------------------------------------------------------- weather days
// reports: key -> [kind, raw, (pirep day)]. Products for the map: adv (advisories), fronts, radar, sat, gfa.
const poly = (...p) => p;
const SIERRA = poly([-36, -14], [-36, 13.5], [-19, 13.5], [-19, -14]);       // mountain obscuration over the ridge and the pass
const TANGO = poly([-40, -20], [-40, 30], [-4, 30], [-4, -20]);              // turbulence over the ridge and its lee
const ZULU = poly([-60, -20], [-60, 30], [22, 30], [22, -20]);               // icing: the whole map
export const CASES = {
  // ------------------------------------------------ Test days (the question plan's cases A to H)
  A: { title: 'Fog in the valley', date: [2026, 10, 13], tz: 'MDT', what: 'A clear, calm autumn night, then fog at sunrise.',
    reports: { m0153: ['metar', 'METAR KXYZ 130153Z 00000KT 10SM CLR 11/09 A3024 RMK AO2'], m1153: ['metar', 'METAR KXYZ 131153Z AUTO 00000KT 1/4SM FG VV002 05/05 A3027 RMK AO2'],
      taf: ['taf', 'TAF KXYZ 131120Z 1312/1412 00000KT 1/4SM FG VV002 WS015/22035KT\nFM131500 18005KT 3SM BR BKN005\nFM131700 18008KT P6SM SKC'],
      s1512: ['metar', 'SPECI KXYZ 131512Z 18004KT 2SM BR BKN004 08/06 A3028 RMK AO2'], m1653: ['metar', 'METAR KXYZ 131653Z 18006KT 10SM FEW008 13/06 A3026 RMK AO2'] },
    sat: { ir: { t: [13, 9, 0], note: 'Night infrared fog image', fog: [[-4, -4, 5, 1.6, 28], [2, -1.6, 4, 1.4, 22], [7, 0.4, 4, 1.4, 20]] } } },
  B: { title: 'Ceiling or visibility?', date: [2026, 11, 3], tz: 'MST', what: 'Rain and mist under layered cloud.',
    reports: { m1753: ['metar', 'METAR KXYZ 031753Z 35008KT 4SM -RA BR SCT008 BKN014 OVC030 09/07 A2998 RMK AO2'], m1853: ['metar', 'METAR KXYZ 031853Z 34012G20KT 2 1/2SM -SHRA BR FEW006 BKN011 OVC025 08/06 A3001 RMK AO2'], s1921: ['metar', 'SPECI KXYZ 031921Z 34010KT 3SM BR OVC008 08/07 A3002 RMK AO2'] } },
  C: { title: 'Fog off the lake', date: [2026, 4, 18], tz: 'MDT', what: 'An east wind carries moist air from the cold lake over the airport.',
    reports: { m1253: ['metar', 'METAR KXYZ 181253Z 09010KT 10SM FEW015 08/06 A3006 RMK AO2'], m1353: ['metar', 'METAR KXYZ 181353Z 09011KT 5SM BR SCT006 OVC012 08/07 A3007 RMK AO2'], s1418: ['metar', 'SPECI KXYZ 181418Z 09011KT 1SM BR OVC003 07/07 A3007 RMK AO2'],
      w1355: ['metar', 'METAR KXYW 181355Z AUTO 12006KT 10SM CLR 11/03 A3004 RMK AO2'] },
    gfa: { t: [18, 14, 0], kind: 'obs', areas: [{ cat: 'IFR', poly: poly([3, -8], [3, 5], [9, 7], [19, 4], [19, -8]) }, { cat: 'LIFR', poly: poly([-2, -3], [-2, 3], [3, 4], [3, -4]) }, { cat: 'MVFR', poly: poly([-6, -9], [-6, 8], [3, 8], [3, -9]) }] } },
  D: { title: 'A cold front with thunderstorms', date: [2026, 6, 22], tz: 'MDT', what: 'A hot, humid afternoon ahead of a cold front.',
    reports: { m1753: ['metar', 'METAR KXYZ 221753Z 18015G22KT 10SM FEW060 SCT120 31/14 A2981 RMK AO2'],
      taf: ['taf', 'TAF KXYZ 221730Z 2218/2318 18015G25KT P6SM SCT080\nTEMPO 2220/2223 3SM TSRA BKN030CB\nFM230000 31012KT P6SM SCT060'],
      m2053: ['metar', 'METAR KXYZ 222053Z 21018G28KT 7SM VCTS SCT050CB BKN100 30/15 A2976 RMK AO2'], s2137: ['metar', 'SPECI KXYZ 222137Z 30030G45KT 1 1/2SM +TSRA BKN030CB 19/16 A2992 RMK AO2 PRESRR'], m2353: ['metar', 'METAR KXYZ 222353Z 31012KT 10SM SCT060 18/09 A3004 RMK AO2'] },
    fronts: [{ type: 'cold', t: [22, 18, 0], x: -157, tilt: 0.12, kt: 25, toward: 90 }],
    radar: { t: [22, 21, 4], seen: [22, 21, 12], motion: { from: 270, kt: 25 }, line: { x: -17, tilt: 0.12, n0: -110, n1: 110, w: 9 } },
    adv: [{ id: 'cs', kind: 'csigmet', name: 'Convective SIGMET 31C', hazard: 'A line of thunderstorms 40 NM wide, moving from 270° at 25 knots, tops above FL400', issued: [22, 20, 55], until: [22, 22, 55], line: { x: -30, tilt: 0.12, n0: -110, n1: 110, w: 74 }, text: 'WST 31C VALID UNTIL 2255Z\nFROM 60N XYZ-65SSW XYZ\nLINE TS 40 NM WIDE MOV FROM 27025KT. TOPS ABV FL400.' }],
    outlook: { t: [22, 16, 30], areas: [{ cat: 'TSTM', x0: -260, x1: 140 }, { cat: 'SLGT', x0: -90, x1: 60 }] } },
  E: { title: 'Wind over the ridge', date: [2026, 3, 9], tz: 'MDT', what: 'Clear skies and a strong west wind across the ridge.',
    reports: { m1653: ['metar', 'METAR KXYZ 091653Z 27018G28KT 10SM SCT150 14/M04 A2988 RMK AO2'], w1655: ['metar', 'METAR KXYW 091655Z AUTO 27015KT 10SM BKN080 09/M02 A2985 RMK AO2'],
      taf: ['taf', 'TAF KXYZ 091720Z 0918/1018 27018G28KT P6SM SCT150'], ua: ['pirep', 'UA /OV XYZ270012/TM 1620/FL095/TP C182/TB MOD/RM DOWNDRAFT 1000 FPM E SIDE OF RIDGE LENTICULARS', 9] },
    fb: { based: [9, 12, 0], valid: [9, 18, 0], use: [[9, 14, 0], [9, 21, 0]], alts: [3000, 6000, 9000, 12000, 18000], rows: [{ id: 'XYZ', codes: ['2720', '2735+04', '2745-03', '2755-09', '2770-23'] }] },
    adv: [{ id: 'tango', kind: 'gairmet', name: 'G-AIRMET Tango', hazard: 'Moderate turbulence below 16,000 ft MSL', base: 0, top: 16000, issued: [9, 14, 45], snaps: [[9, 15, 0], [9, 18, 0], [9, 21, 0]], poly: TANGO },
      { id: 'sierra', kind: 'gairmet', name: 'G-AIRMET Sierra', hazard: 'Mountains obscured by clouds', issued: [9, 14, 45], snaps: [[9, 15, 0], [9, 18, 0], [9, 21, 0]], poly: SIERRA }] },
  F: { title: 'A cold morning', date: [2026, 1, 27], tz: 'MST', what: 'Frost at dawn, then a cloud layer in freezing air.',
    reports: { m1353: ['metar', 'METAR KXYZ 271353Z 00000KT 10SM CLR M06/M07 A3022 RMK AO2'], m1753: ['metar', 'METAR KXYZ 271753Z 33008KT 8SM OVC035 M01/M04 A3018 RMK AO2'], ua: ['pirep', 'UA /OV XYZ090020/TM 1730/FL060/TP C172/TA M06/IC LGT RIME/RM IN CLOUD', 27] },
    fb: { based: [27, 12, 0], valid: [27, 18, 0], use: [[27, 14, 0], [27, 21, 0]], alts: [3000, 6000, 9000], rows: [{ id: 'XYZ', codes: ['3310', '3215-06', '3020-11'] }] },
    adv: [{ id: 'zulu', kind: 'gairmet', name: 'G-AIRMET Zulu', hazard: 'Moderate icing from the freezing level to 12,000 ft MSL. Freezing level at the surface.', base: 0, top: 12000, issued: [27, 14, 45], snaps: [[27, 15, 0], [27, 18, 0], [27, 21, 0]], poly: ZULU }],
    profile: [[1450, -1, -4], [4950, -5, -5], [6000, -6, -6], [7500, -9, -9], [9000, -11, -14], [12000, -17, -25]] },
  G: { title: 'A warm front on the way', date: [2026, 2, 12], tz: 'MST', what: 'High cloud thickening ahead of a warm front.',
    reports: { m1753: ['metar', 'METAR KXYZ 121753Z 14008KT 10SM SCT120 BKN200 06/M02 A3010 RMK AO2'],
      taf: ['taf', 'TAF KXYZ 121730Z 1218/1318 14008KT P6SM SCT120 BKN200\nFM130000 13010KT 6SM -RA BKN050 OVC080 PROB30 1302/1306 1SM FZRA BR OVC006\nFM130600 12010KT 3SM -RA BR OVC015\nFM131200 18008KT 2SM -DZ BR OVC006'] },
    fronts: [{ type: 'warm', t: [12, 18, 0], x: -230, tilt: -0.2, kt: 12, toward: 80 }] },
  H: { title: 'A summer cumulus day', date: [2026, 7, 15], tz: 'MDT', what: 'A clear dawn, then fair-weather cumulus by midday.',
    reports: { m1053: ['metar', 'METAR KXYZ 151053Z AUTO 00000KT 10SM CLR 16/12 A3013 RMK AO2'], m1753: ['metar', 'METAR KXYZ 151753Z 22012G20KT 180V250 10SM FEW040 25/15 A3008 RMK AO2'] },
    profile: [[1450, 25, 15], [5450, 13, 13], [8000, 4, -2], [12000, -8, -20]], profileAM: [[1450, 16, 12], [2450, 15, 10], [4450, 19, 4], [8000, 9, -5], [12000, -3, -18]] },

  // ------------------------------------------------ Study days (worked examples, guided attempts and fresh cases)
  S1: { title: 'A wet Sunday', date: [2026, 11, 8], tz: 'MST', what: 'Rain under two cloud layers, with a gusty north-west wind.',
    reports: { m1753: ['metar', 'METAR KXYZ 081753Z 32012G20KT 5SM -RA BKN030 OVC050 09/06 A2985 RMK AO2'], s1826: ['metar', 'SPECI KXYZ 081826Z 33015G25KT 3SM RA BR BKN012 OVC030 08/07 A2987 RMK AO2'],
      m1853: ['metar', 'METAR KXYZ 081853Z 33014G22KT 4SM -RA BR SCT010 BKN018 OVC035 08/06 A2988 RMK AO2'], w1855: ['metar', 'METAR KXYW 081855Z AUTO 30008KT 10SM SCT045 11/02 A2990 RMK AO2'] } },
  S2: { title: 'Layers over the field', date: [2026, 11, 14], tz: 'MST', what: 'Cloud in layers, with good visibility underneath.',
    reports: { m1753: ['metar', 'METAR KXYZ 141753Z 16006KT 8SM SCT012 BKN025 12/09 A3002 RMK AO2'], m1853: ['metar', 'METAR KXYZ 141853Z 17007KT 7SM FEW009 SCT020 OVC040 12/09 A3000 RMK AO2'], s1927: ['metar', 'SPECI KXYZ 141927Z 17008KT 6SM BKN007 BKN015 OVC030 11/09 A2999 RMK AO2'],
      x1: ['metar', 'METAR KXYZ 142053Z 17006KT 10SM OVC008 11/09 A2998 RMK AO2'], x2: ['metar', 'METAR KXYZ 142153Z 16004KT 1SM BR OVC030 10/09 A2998 RMK AO2'], x3: ['metar', 'METAR KXYZ 142253Z 15005KT 2SM BR BKN045 10/09 A2997 RMK AO2'] } },
  S3: { title: 'A clear, calm night', date: [2026, 9, 18], tz: 'MDT', what: 'Radiation fog: the ground cools the air next to it.',
    reports: { m0253: ['metar', 'METAR KXYZ 180253Z 00000KT 10SM CLR 12/10 A3018 RMK AO2'], m1153: ['metar', 'METAR KXYZ 181153Z AUTO 00000KT 1/2SM FG VV003 06/06 A3021 RMK AO2'], m1553: ['metar', 'METAR KXYZ 181553Z 16005KT 6SM BR FEW005 12/09 A3021 RMK AO2'] } },
  S4: { title: 'An east wind off the lake', date: [2026, 5, 2], tz: 'MDT', what: 'Advection fog: moist air moves over a colder surface.',
    reports: { m1553: ['metar', 'METAR KXYZ 021553Z 08008KT 10SM FEW020 10/08 A3010 RMK AO2'], s1631: ['metar', 'SPECI KXYZ 021631Z 08010KT 2SM BR OVC004 09/08 A3010 RMK AO2'] },
    gfa: { t: [2, 16, 30], kind: 'obs', areas: [{ cat: 'MVFR', poly: poly([-8, -12], [-8, 10], [2, 12], [2, -12]) }, { cat: 'IFR', poly: poly([2, -12], [2, 12], [20, 10], [20, -12]) }, { cat: 'LIFR', poly: poly([-3, -4], [-3, 5], [8, 6], [8, -5]) }] },
    gfaF: { kind: 'fcst', steps: [{ t: [2, 18, 0], areas: [{ cat: 'MVFR', poly: poly([-12, -14], [-12, 14], [-4, 14], [-4, -14]) }, { cat: 'IFR', poly: poly([-4, -10], [-4, 10], [20, 10], [20, -10]) }] }, { t: [2, 21, 0], areas: [{ cat: 'MVFR', poly: poly([0, -10], [0, 10], [20, 10], [20, -10]) }] }, { t: [3, 0, 0], areas: [] }] } },
  S5: { title: 'A cold front passes', date: [2026, 9, 29], tz: 'MDT', what: 'Three reports: before, during and after the front.',
    reports: { m1753: ['metar', 'METAR KXYZ 291753Z 19012G18KT 10SM SCT050 BKN120 24/13 A2979 RMK AO2'], s1928: ['metar', 'SPECI KXYZ 291928Z 29022G35KT 2SM +SHRA BKN025 OVC050 15/12 A2986 RMK AO2 PRESRR'], m2153: ['metar', 'METAR KXYZ 292153Z 31014KT 10SM FEW060 13/04 A2998 RMK AO2'] },
    fronts: [{ type: 'cold', t: [29, 18, 0], x: -60, tilt: 0.12, kt: 22, toward: 90 }] },
  S6: { title: 'A warm front arrives slowly', date: [2026, 3, 25], tz: 'MDT', what: 'Cloud lowers for hours before the rain.',
    reports: { m1753: ['metar', 'METAR KXYZ 251753Z 13008KT 10SM BKN150 OVC220 07/M01 A3008 RMK AO2'], m2353: ['metar', 'METAR KXYZ 252353Z 12010KT 5SM -RA BKN035 OVC060 06/03 A2996 RMK AO2'], m0553: ['metar', 'METAR KXYZ 260553Z AUTO 11009KT 2SM -RA BR OVC009 06/05 A2987 RMK AO2'] },
    fronts: [{ type: 'warm', t: [25, 18, 0], x: -200, tilt: -0.2, kt: 8, toward: 80 }],
    profile: [[1450, 20, 15], [3450, 14, 14], [6000, 8, 2], [9000, 0, -8], [12000, -8, -20]], profileStable: [[1450, 12, 10], [2450, 11, 8], [4000, 15, 2], [8000, 7, -8], [12000, -2, -20]] },
  S7: { title: 'An afternoon thunderstorm', date: [2026, 7, 24], tz: 'MDT', what: 'One storm cell grows north-north-west of the field.',
    reports: { m2053: ['metar', 'METAR KXYZ 242053Z 16008KT 10SM SCT055TCU 31/13 A2996 RMK AO2 TCU NW'], m2153: ['metar', 'METAR KXYZ 242153Z 15010KT 10SM SCT050CB 30/14 A2994 RMK AO2 LTG DSNT NW CB NW MOV E'] },
    radar: { t: [24, 21, 40], seen: [24, 21, 52], motion: { from: 270, kt: 15 }, cells: [[-15, 36, 5.2, 55], [-11, 37.5, 3.4, 44], [-19, 34, 3.2, 33], [-15, 36, 9, 24]] },
    sat: { vis: { t: [24, 21, 41], cells: [[-15, 36, 8, 1], [-4, 37, 14, 0.75], [-30, 20, 4, 0.5], [12, 18, 3, 0.45], [-36, 2, 5, 0.5]] }, ir: { t: [24, 21, 41], cells: [[-15, 36, 8, 1], [-4, 37, 14, 0.9], [-30, 20, 4, 0.3], [12, 18, 3, 0.25], [-36, 2, 5, 0.3]] } },
    outlook: { t: [24, 16, 30], areas: [{ cat: 'TSTM', x0: -240, x1: 150 }] } },
  S8: { title: 'Cloud on the ridge', date: [2026, 2, 22], tz: 'MST', what: 'A west wind pushes moist air up the far side of the ridge.',
    reports: { m1753: ['metar', 'METAR KXYZ 221753Z 26012G19KT 10SM FEW100 05/M08 A2992 RMK AO2'], w1755: ['metar', 'METAR KXYW 221755Z AUTO 27010KT 10SM BKN035 01/M03 A2989 RMK AO2'],
      ua: ['pirep', 'UA /OV XYZ275013/TM 1735/FL045/TP C172/TB MOD/RM RIDGE TOPS OBSCD CLOUD BASE NEAR PASS LEVEL TURNED BACK', 22], ua2: ['pirep', 'UA /OV XYZ270008/TM 1650/FL055/TP PA28/TB LGT-MOD/RM LENTICULARS E OF RIDGE', 22] },
    fb: { based: [22, 12, 0], valid: [22, 18, 0], use: [[22, 14, 0], [22, 21, 0]], alts: [3000, 6000, 9000, 12000], rows: [{ id: 'XYZ', codes: ['2618', '2732-04', '2741-10', '2750-17'] }] },
    adv: [{ id: 'tango', kind: 'gairmet', name: 'G-AIRMET Tango', hazard: 'Moderate turbulence below 14,000 ft MSL', base: 0, top: 14000, issued: [22, 14, 45], snaps: [[22, 15, 0], [22, 18, 0], [22, 21, 0], [23, 0, 0]], poly: TANGO },
      { id: 'sierra', kind: 'gairmet', name: 'G-AIRMET Sierra', hazard: 'Mountains obscured by clouds', issued: [22, 14, 45], snaps: [[22, 18, 0], [22, 21, 0]], poly: SIERRA }] },
  S9: { title: 'Cloud in freezing air', date: [2026, 12, 14], tz: 'MST', what: 'An overcast layer with the freezing level just above the ground.',
    reports: { m1753: ['metar', 'METAR KXYZ 141753Z 02006KT 9SM OVC028 01/M02 A3012 RMK AO2'], ua: ['pirep', 'UA /OV XYZ180015/TM 1725/FL050/TP PA28/TA M04/IC LGT RIME/RM IN CLOUD BASES 042 TOPS 068', 14], ua2: ['pirep', 'UA /OV XYZ360030/TM 1505/FL085/TP B737/TA M09/IC NEG/RM ON TOP', 14] },
    fb: { based: [14, 12, 0], valid: [14, 18, 0], use: [[14, 14, 0], [14, 21, 0]], alts: [3000, 6000, 9000], rows: [{ id: 'XYZ', codes: ['0310', '0215-05', '3620-11'] }] },
    adv: [{ id: 'zulu', kind: 'gairmet', name: 'G-AIRMET Zulu', hazard: 'Moderate icing from the freezing level to 10,000 ft MSL. Freezing level 2,000 ft MSL.', base: 2000, top: 10000, issued: [14, 14, 45], snaps: [[14, 15, 0], [14, 18, 0], [14, 21, 0]], poly: ZULU }],
    profile: [[1450, 1, -2], [1800, 0, -3], [4250, -3, -3], [5000, -4, -4], [6000, -5, -5], [6800, -6, -6], [9000, -11, -22]] },
  S11: { title: 'A forecast across midnight UTC', date: [2026, 10, 4], tz: 'MDT', what: 'A front is due this evening, local time.',
    reports: { taf: ['taf', 'TAF KXYZ 041730Z 0418/0518 20010KT P6SM SCT060\nTEMPO 0421/0424 5SM -SHRA BKN040\nFM050200 30012G20KT 4SM -RA BKN020 OVC040\nFM050900 32008KT P6SM SCT030'],
      taf2: ['taf', 'TAF KXYW 041730Z 0418/0518 22008KT P6SM SCT050\nFM042300 29014G22KT 3SM -RA BR OVC015\nFM050500 31010KT P6SM BKN040'] },
    fbs: [{ based: [4, 12, 0], valid: [4, 18, 0], use: [[4, 14, 0], [4, 21, 0]], alts: [3000, 6000, 9000, 12000], rows: [{ id: 'XYZ', codes: ['2015', '2225+08', '2435+02', '2545-05'] }, { id: 'XYW', codes: ['2112', '2330+07', '2540+01', '2650-06'] }] },
      { based: [4, 12, 0], valid: [5, 0, 0], use: [[4, 21, 0], [5, 6, 0]], alts: [3000, 6000, 9000, 12000], rows: [{ id: 'XYZ', codes: ['2818', '2930+03', '2942-03', '3055-10'] }, { id: 'XYW', codes: ['2916', '3035+02', '3045-04', '3058-11'] }] },
      { based: [4, 12, 0], valid: [5, 12, 0], use: [[5, 6, 0], [5, 18, 0]], alts: [3000, 6000, 9000, 12000], rows: [{ id: 'XYZ', codes: ['3212', '3320-01', '3330-07', '3340-14'] }, { id: 'XYW', codes: ['3210', '3318-02', '3328-08', '3338-15'] }] }] },
  S14: { title: 'Brief, then check the clock', date: [2026, 4, 10], tz: 'MDT', what: 'A short flight west, planned for early afternoon.',
    now: [10, 19, 15], dep: [10, 20, 0], ete: 20,
    reports: { m1853: ['metar', 'METAR KXYZ 101853Z 24008KT 10SM FEW070 17/04 A3003 RMK AO2'], w1755: ['metar', 'METAR KXYW 101755Z AUTO 25010KT 10SM BKN045 12/05 A3000 RMK AO2'],
      taf: ['taf', 'TAF KXYW 101730Z 1018/1118 25010KT P6SM BKN045\nFM102200 27012KT 5SM -SHRA BKN030'], ua: ['pirep', 'UA /OV XYZ270014/TM 1640/FL060/TP C172/SK BKN055/TB LGT/RM PASS OPEN', 10],
      w1855: ['metar', 'METAR KXYW 101855Z AUTO 26012KT 8SM -RA BKN028 OVC045 11/07 A2999 RMK AO2'], tafA: ['taf', 'TAF AMD KXYW 101905Z 1019/1118 26012KT 6SM -RA BKN028 OVC045\nFM102100 27014KT 4SM -SHRA BKN020'] },
    fb: { based: [10, 12, 0], valid: [10, 18, 0], use: [[10, 14, 0], [10, 21, 0]], alts: [3000, 6000, 9000], rows: [{ id: 'XYZ', codes: ['2412', '2622+05', '2730-01'] }] },
    radar: { t: [10, 19, 5], seen: [10, 19, 15], motion: { from: 260, kt: 20 }, cells: [[-56, 10, 7, 30], [-48, 3, 5, 28], [-58, -6, 6, 24]] },
    adv: [{ id: 'sierra', kind: 'gairmet', name: 'G-AIRMET Sierra', hazard: 'Mountains obscured by clouds', issued: [10, 14, 45], snaps: [[10, 21, 0], [11, 0, 0]], poly: SIERRA }] },
  // ------------------------------------------------ the flight briefing that ends Study
  J: { title: 'To Cedar Flats and the ridge between', date: [2026, 5, 16], tz: 'MDT', what: 'A Saturday flight from Aviationary Field through Ridge Pass to Cedar Flats.',
    now: [16, 14, 50], dep: [16, 19, 0], ete: 20, cruise: 6500, mins: { ceil: 3000, vis: 5, clear: 2000 },
    reports: { m1353: ['metar', 'METAR KXYZ 161353Z 24006KT 10SM FEW070 14/06 A3004 RMK AO2'], w1355: ['metar', 'METAR KXYW 161355Z AUTO 25008KT 10SM SCT050 10/05 A3001 RMK AO2'],
      taf: ['taf', 'TAF KXYZ 161120Z 1612/1712 24008KT P6SM FEW070\nFM161800 21010KT P6SM SCT060\nFM170200 28008KT P6SM SKC'],
      taf2: ['taf', 'TAF KXYW 161120Z 1612/1712 25008KT P6SM SCT050\nFM161800 27012KT 5SM -SHRA BKN025 OVC040\nFM170000 29010KT P6SM SCT050'],
      ua: ['pirep', 'UA /OV XYZ270014/TM 1420/FL060/TP C172/SK SCT055/TB LGT/RM PASS OPEN RIDGE TOPS CLEAR', 16] },
    fb: { based: [16, 12, 0], valid: [16, 18, 0], use: [[16, 14, 0], [16, 21, 0]], alts: [3000, 6000, 9000], rows: [{ id: 'XYZ', codes: ['2410', '2515+03', '2620-03'] }] },
    adv: [{ id: 'sierra', kind: 'gairmet', name: 'G-AIRMET Sierra', hazard: 'Mountains obscured by clouds', issued: [16, 14, 45], snaps: [[16, 18, 0], [16, 21, 0]], poly: SIERRA }],
    gfa: { kind: 'fcst', steps: [{ t: [16, 15, 0], areas: [] }, { t: [16, 18, 0], areas: [{ cat: 'MVFR', poly: poly([-60, -20], [-60, 30], [-24, 30], [-24, -20]) }] }, { t: [16, 21, 0], areas: [{ cat: 'MVFR', poly: poly([-60, -20], [-60, 30], [-22, 30], [-22, -20]) }, { cat: 'IFR', poly: poly([-34, -12], [-34, 12], [-22, 12], [-22, -12]) }] }, { t: [17, 0, 0], areas: [] }] } },
};

// ---------------------------------------------------------------- access with parsing and absolute times
const cache = new Map();
export function caseOf(id) { const c = CASES[id]; if (!c) throw new Error('no weather day ' + id); if (!c.ref) { c.id = id; c.ref = { y: c.date[0], m: c.date[1], d0: c.date[2] }; c.tzo = TZS[c.tz]; c.t0 = utc(c.date[0], c.date[1], c.date[2]); } return c; }
export const T = (cid, a) => { const c = caseOf(cid); return stamp(c.ref, a[0], a[1], a[2] || 0); };
// rep('B.m1753') -> the parsed report, with .id, .caseId and .tz
export function rep(id) {
  if (cache.has(id)) return cache.get(id);
  const [cid, key] = id.split('.'), c = caseOf(cid), r = c.reports[key]; if (!r) throw new Error('no report ' + id);
  const p = r[0] === 'metar' ? parseMetar(r[1], c.ref) : r[0] === 'taf' ? parseTaf(r[1], c.ref) : parsePirep(r[1], c.ref, r[2]);
  p.id = id; p.caseId = cid; p.tz = c.tzo; cache.set(id, p); return p;
}
export function fbOf(cid, k = 0) { const c = caseOf(cid), f = c.fbs ? c.fbs[k] : c.fb; if (!f) return null; if (!f.done) { f.based = T(cid, f.based); f.valid = T(cid, f.valid); f.use = [T(cid, f.use[0]), T(cid, f.use[1])]; f.text = fbText(f); f.done = true; f.caseId = cid; f.k = k; } return f; }
export function advOf(cid) { const c = caseOf(cid); return (c.adv || []).map((a) => { if (!a.done) { a.issued = T(cid, a.issued); if (a.snaps) a.snaps = a.snaps.map((s) => T(cid, s)); if (a.until) a.until = T(cid, a.until); a.done = true; } return a; }); }
// is an advisory in effect at time t? G-AIRMET: between its first and last snapshot (a hazard is assumed to exist
// between snapshots, AWH 26.3); Convective SIGMET: from issue until its valid time ends or the next one replaces it
export function advAt(a, t) { if (a.snaps) return t >= a.snaps[0] - 0 && t <= a.snaps[a.snaps.length - 1]; return t >= a.issued && t <= a.until; }

// ---------------------------------------------------------------- words a beginner may not know (opened in place)
export const TERMS = {
  pressure: ['Air pressure', 'The weight of the air above you, as a push. Pilots give it in inches of mercury (29.92 on a standard day at sea level), weather maps in millibars (1013.2).'],
  isobar: ['Isobar', 'A line on a weather map through all the places with the same air pressure.'],
  metar: ['METAR', 'A routine weather report from an airport, made every hour in a fixed order of groups.'],
  speci: ['SPECI', 'A special report made between the hourly ones because something changed enough to matter.'],
  taf: ['TAF', 'Terminal aerodrome forecast: the weather expected within 5 statute miles of an airport, usually for 24 hours.'],
  pirep: ['PIREP', 'Pilot report: what a pilot actually met in flight, with the place, time and altitude.'],
  utc: ['UTC', 'Coordinated Universal Time, also called Zulu (Z). All aviation weather uses it, so the date can change in the afternoon or evening where you are.'],
  agl: ['AGL', 'Above ground level: height above the ground at that place. Cloud heights in METARs and TAFs are above the airport.'],
  msl: ['MSL', 'Above mean sea level: what your altimeter shows. Pilot reports, advisories and winds aloft use it.'],
  ceiling: ['Ceiling', 'The height above the ground of the lowest cloud layer reported broken or overcast, or the vertical visibility into fog or another surface layer.'],
  visibility: ['Visibility', 'How far you can see along the ground, in statute miles. It is the greatest distance seen over at least half the horizon.'],
  dewpoint: ['Dewpoint', 'The temperature to which air must cool to become saturated. When the temperature falls to the dewpoint, cloud or fog can form.'],
  spread: ['Spread', 'The gap between temperature and dewpoint. A small gap means the air is nearly saturated.'],
  stable: ['Stable air', 'Air that resists rising: a lifted parcel ends up colder than its surroundings and sinks back. Layered cloud, steady rain, smooth air, poor visibility.'],
  unstable: ['Unstable air', 'Air that keeps rising once lifted: the parcel stays warmer than its surroundings. Heaped cloud, showers, bumps, good visibility between showers.'],
  inversion: ['Inversion', 'A layer where the temperature rises with height. It acts as a lid: smoke, haze and fog are trapped beneath it.'],
  lcl: ['Condensation level', 'The height where rising air has cooled to its dewpoint and cloud begins: the cloud base.'],
  front: ['Front', 'The boundary between two air masses of different temperature. Warm air is lifted along it, so fronts bring cloud and often precipitation.'],
  advection: ['Advection', 'Air moving sideways, carried by the wind.'],
  lee: ['Lee side', 'The side sheltered from the wind: downwind of the ridge.'],
  windward: ['Windward side', 'The side the wind blows against.'],
  rotor: ['Rotor', 'A turning roll of very turbulent air under the crest of a mountain wave, near or below ridge height on the downwind side.'],
  lenticular: ['Lenticular cloud', 'A smooth, lens-shaped cloud that stands still in the crest of a mountain wave while the wind blows through it.'],
  supercooled: ['Supercooled water', 'Liquid water droplets colder than 0 °C. They freeze when they hit the airplane.'],
  rime: ['Rime ice', 'Rough, milky ice formed by small droplets that freeze at once on impact.'],
  dbz: ['dBZ', 'The strength of a radar echo. Under 26 is light precipitation, 26 to 40 moderate, over 40 to 50 heavy, 50 and more extreme.'],
  gairmet: ['G-AIRMET', 'A graphical advisory of weather that matters most to small aircraft: Sierra for IFR conditions and mountain obscuration, Tango for turbulence and strong winds, Zulu for icing. Drawn as snapshots up to 3 hours apart.'],
  sigmet: ['SIGMET', 'An advisory of weather hazardous to all aircraft, such as severe turbulence or severe icing.'],
  csigmet: ['Convective SIGMET', 'An advisory for thunderstorms. Any Convective SIGMET implies severe or greater turbulence, severe icing and low-level wind shear.'],
  gfa: ['GFA', 'The Graphical Forecasts for Aviation tool: maps of observations, forecasts and advisories that fill the gaps between airports.'],
  fb: ['Winds aloft (FB)', 'The winds and temperatures aloft forecast: wind direction (true), speed and temperature at set altitudes above sea level.'],
  fisb: ['FIS-B', 'Weather data broadcast to cockpit displays. Its radar picture is a mosaic that is always some minutes old.'],
  tempo: ['TEMPO', 'In a TAF: conditions expected at times, each lasting an hour or less and in total less than half of the period.'],
  fm: ['FM', 'In a TAF: from this time a lasting change begins. Everything after FM replaces what came before.'],
  prob30: ['PROB30', 'In a TAF: a 30 percent chance of the conditions that follow.'],
  vfr: ['VFR', 'Visual flight rules. As a flight category: ceiling above 3,000 ft and visibility more than 5 miles.'],
  mvfr: ['MVFR', 'Marginal VFR: ceiling 1,000 to 3,000 ft and/or visibility 3 to 5 miles.'],
  ifr: ['IFR', 'As a flight category: ceiling 500 to below 1,000 ft and/or visibility 1 to less than 3 miles.'],
  lifr: ['LIFR', 'Low IFR: ceiling below 500 ft and/or visibility less than 1 mile.'],
  microburst: ['Microburst', 'A small, intense downdraft that spreads out when it hits the ground: usually under 2.5 miles across and lasting 5 to 15 minutes.'],
  anvil: ['Anvil', 'The flat, spreading top of a mature thunderstorm. Hail can fall from it miles from the rain.'],
  obscuration: ['Mountain obscuration', 'Mountains hidden by cloud, fog or precipitation, so terrain cannot be seen.'],
  briefing: ['Standard briefing', 'The full weather briefing for a flight: adverse conditions, a synopsis, current conditions, forecasts for the route and destination, winds aloft and notices.'],
};

// ---------------------------------------------------------------- where each fact comes from (shown under every step and question)
export const SRC = {
  awh: 'FAA Aviation Weather Handbook, FAA-H-8083-28B',
  phak: 'FAA Pilot’s Handbook of Aeronautical Knowledge, FAA-H-8083-25C',
  acs: 'Private Pilot Airplane ACS, FAA-S-ACS-6C, Task I.C Weather Information',
  par: 'FAA Private Pilot Airplane sample knowledge test questions (PAR), 8/10/2021',
  cfr: '14 CFR 91.155',
  awc: 'Aviation Weather Center product guidance',
};
// the handbook chapters this section is built on, in the order they are studied (titles as printed in FAA-H-8083-28B)
export const CHAPTERS = { 3: 'Overview of Aviation Weather Information', 8: 'Atmospheric Pressure and Altimetry', 10: 'Wind', 11: 'Air Masses, Fronts, and the Wave Cyclone Model', 12: 'Vertical Motion and Clouds', 13: 'Atmospheric Stability', 16: 'Mountain Weather', 18: 'Weather and Obstructions to Visibility',
  19: 'Turbulence', 20: 'Icing', 22: 'Thunderstorms', 24: 'Observations', 25: 'Analysis', 26: 'Advisories', 27: 'Forecasts', 28: 'Aviation Weather Tools' };
