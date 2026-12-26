// Section 7, Stage 2: the radio script for the Study activities (FICTIONAL airports). As in script.js, every
// transmission is written here first, as it is spoken, and the page shows a written short form under it.
// Phrasing follows the AIM (4-1-9 self-announce examples, 4-2-3 initial contact, 4-2-4 call signs, 4-3-18 taxi,
// 5-2-5 line up and wait, 7-1-10 AWOS) and FAA Order JO 7110.65 (3-7-2 taxi, 3-9, 3-10); see the research notes.
// Speakers: gnd Ground, twr Tower, awos the automated weather, other N127AV, p1 Skyhawk N486LM, p2 Skylane N93KE,
// p3 Cessna N55TG, me you (N172AV).
import { KHZ, ME, OTHER } from './script.js';

export const F = { gnd: KHZ.gnd, twr: KHZ.twr, ctaf: 122800, awos: 119025 };
export const SKY = { cs: 'Skyhawk Four Eight Six Lima Mike', short: 'N486LM', who: 'p1' };
export const LANE = { cs: 'Skylane Niner Three Kilo Echo', short: 'N93KE', who: 'p2' };
export const CES = { cs: 'Cessna Five Five Tango Golf', short: 'N55TG', who: 'p3' };
const NAMES = { p1: 'N486LM', p2: 'N93KE', p3: 'N55TG', other: 'N127AV', twr: 'Tower', awos: 'AWOS', gnd: 'Ground', me: 'You' };
const ROLES = { p1: 'Pilot of Skyhawk N486LM', p2: 'Pilot of Skylane N93KE', p3: 'Pilot of Cessna N55TG', other: 'Pilot of N127AV', me: 'You (N172AV)' };

// the written short form of spoken words: digits for number words, letters for the phonetic alphabet
const NW = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', niner: '9' };
const PH = { Alpha: 'A', Bravo: 'B', Charlie: 'C', Delta: 'D', Echo: 'E', Foxtrot: 'F', Golf: 'G', Hotel: 'H', India: 'I', Juliett: 'J', Kilo: 'K', Lima: 'L', Mike: 'M', November: 'N', Oscar: 'O', Papa: 'P', Quebec: 'Q', Romeo: 'R', Sierra: 'S', Tango: 'T', Uniform: 'U', Victor: 'V', Whiskey: 'W', Xray: 'X', Yankee: 'Y', Zulu: 'Z' };
export function written(text) {
  let t = text.replace(/(?<![-\w])(zero|one|two|three|four|five|six|seven|eight|nine|niner)\b/gi, (m) => '\u0001' + NW[m.toLowerCase()]);
  t = t.replace(/\b(Alpha|Bravo|Charlie|Delta|Echo|Foxtrot|Golf|Hotel|India|Juliett|Kilo|Lima|Mike|November|Oscar|Papa|Quebec|Romeo|Sierra|Tango|Uniform|Victor|Whiskey|Xray|Yankee|Zulu)\b/g, (m) => '\u0002' + PH[m]);
  for (let i = 0; i < 8; i++) t = t.replace(/([0-9A-Z]) (?=[\u0001\u0002])/g, '$1').replace(/(\d) point \u0001/g, '$1.\u0001');
  t = t.replace(/[\u0001\u0002]/g, '');
  t = t.replace(/\b(\d+) thousand(?: (\d) hundred)?/g, (m, a, b) => `${a},${b || 0}00`).replace(/\b(\d) hundred\b/g, '$100');
  return t.replace(/\b([Aa]ltimeter) (\d\d)(\d\d)\b/, '$1 $2.$3');
}
const mk = (id, who, freq, parts, x = {}) => ({ id, who, freq, name: NAMES[who], role: ROLES[who], ...x,
  parts: parts.map((p) => (typeof p === 'string' ? { t: p } : p)).map((p) => ({ ...p, w: p.w || written(p.t) })) });
const cs = { t: ME.cs, w: 'Cessna 172AV', key: 'cs' }, cs2 = { t: OTHER.cs, w: 'Cessna 127AV', key: 'cs' };
const k = (t, key) => ({ t, key });
const self = (id, who, call, what) => mk(id, who, F.ctaf, [k('Cedar Flats traffic', 'to'), ', ', k(call, 'cs'), ', ', k(what, 'pos'), ', ', k('Cedar Flats', 'name'), '.']);

export const T = {
  // ---- initial calls (activity 3)
  mCallGnd: mk('mCallGnd', 'me', F.gnd, [k('Aviationary Ground', 'to'), ', ', cs, ', ', k('at the main ramp, spot six', 'pos'), ', ', k('ready to taxi', 'what'), ', ', k('with information Kilo', 'atis'), '.']),
  tLaneDw: mk('tLaneDw', 'p2', F.twr, ['Aviationary Tower, Skylane Niner Three Kilo Echo, midfield left downwind, runway one eight.']),
  tLaneClr: mk('tLaneClr', 'twr', F.twr, ['Skylane Niner Three Kilo Echo, Aviationary Tower, runway one eight, cleared to land.']),
  tLaneRb: mk('tLaneRb', 'p2', F.twr, ['Cleared to land runway one eight, Skylane Niner Three Kilo Echo.']),
  tWho: mk('tWho', 'twr', F.twr, ['Aircraft calling Aviationary Tower, say again your full call sign.']),
  tSayPos: mk('tSayPos', 'twr', F.twr, [cs, ', Aviationary Tower, say your position.']),
  tSayInt: mk('tSayInt', 'twr', F.twr, [cs, ', Aviationary Tower, say intentions.']),
  tVerifyK: mk('tVerifyK', 'twr', F.twr, [cs, ', Aviationary Tower, verify you have information Kilo.']),
  tEnter: mk('tEnter', 'twr', F.twr, [cs, ', Aviationary Tower, ', k('enter left base', 'what'), ', ', k('runway one eight', 'rwy'), '.']),
  mRbBase: mk('mRbBase', 'me', F.twr, ['Left base, runway one eight, ', cs, '.']),
  // ---- taxi clearances (activities 4 and 5)
  mReqRamp: mk('mReqRamp', 'me', F.gnd, ['Aviationary Ground, ', cs, ', at the T-hangars, taxi to the main ramp, with information Kilo.']),
  gT1: mk('gT1', 'gnd', F.gnd, [cs, ', Aviationary Ground, ', k('taxi to the main ramp', 'dest'), ' ', k('via Charlie, Alpha', 'route'), ', ', k('hold short of runway two seven', 'hold'), '.']),
  gT1neg: mk('gT1neg', 'gnd', F.gnd, [cs, ', negative. Taxi ', k('via Charlie, Alpha', 'route'), ', ', k('hold short of runway two seven', 'hold'), '.']),
  mSayAgainG: mk('mSayAgainG', 'me', F.gnd, ['Aviationary Ground, ', cs, ', say again.']),
  gAmend: mk('gAmend', 'gnd', F.gnd, [cs, ', Aviationary Ground, ', k('runway one eight at Alpha Four', 'rwy'), ', ', k('taxi via Alpha', 'route'), ', ', k('hold short of runway two seven', 'hold'), '.']),
  gAmendNeg: mk('gAmendNeg', 'gnd', F.gnd, [cs, ', negative. ', k('Runway one eight at Alpha Four', 'rwy'), ', ', k('taxi via Alpha', 'route'), ', ', k('hold short of runway two seven', 'hold'), '.']),
  gNoHold: mk('gNoHold', 'gnd', F.gnd, [cs, ', Aviationary Ground, ', k('runway one eight', 'rwy'), ', ', k('taxi via Alpha', 'route'), '.']),
  // ---- Stage 3: Test questions AR-TWT-02 and AR-INT-01, and the flight's departure
  gNoHoldC: mk('gNoHoldC', 'gnd', F.gnd, [cs, ', Aviationary Ground, ', k('runway one eight', 'rwy'), ', ', k('taxi via Charlie, Alpha', 'route'), '.']),
  gInt: mk('gInt', 'gnd', F.gnd, [cs, ', Aviationary Ground, ', k('runway one eight at Alpha Four', 'rwy'), ', ', k('taxi via Charlie, Alpha', 'route'), ', ', k('cross runway two seven at Charlie', 'cross'), ', ', k('hold short of runway two seven at Alpha', 'hold'), '.']),
  tFreqChg: mk('tFreqChg', 'twr', F.twr, [cs, ', ', k('frequency change approved', 'what'), '.']),
  gContactTwr: mk('gContactTwr', 'gnd', F.gnd, [cs, ', ', k('contact Tower, one one eight point three', 'what'), '.']),
  mReady: mk('mReady', 'me', F.twr, ['Aviationary Tower, ', cs, ', holding short of runway one eight at Alpha Five, ready for takeoff.']),
  tLuaw: mk('tLuaw', 'twr', F.twr, [cs, ', Aviationary Tower, ', k('runway one eight', 'rwy'), ', ', k('line up and wait', 'what'), '.']),
  mRbLuaw: mk('mRbLuaw', 'me', F.twr, ['Runway one eight, line up and wait, ', cs, '.']),
  tOtherTo: mk('tOtherTo', 'twr', F.twr, [cs2, ', ', k('runway two seven', 'rwy'), ', ', k('cleared for takeoff', 'what'), '.']),
  oRbTo: mk('oRbTo', 'other', F.twr, ['Runway two seven, cleared for takeoff, ', cs2, '.']),
  tTo: mk('tTo', 'twr', F.twr, [cs, ', ', k('runway one eight', 'rwy'), ', ', k('cleared for takeoff', 'what'), '.']),
  tNum2: mk('tNum2', 'twr', F.twr, [cs, ', ', k('number two, follow the Cessna on left base', 'what'), '.']),
  mTraffic: mk('mTraffic', 'me', F.twr, ['Number two, traffic in sight, ', cs, '.']),
  tToA4: mk('tToA4', 'twr', F.twr, [cs, ', ', k('runway one eight at Alpha Four', 'rwy'), ', ', k('cleared for takeoff', 'what'), '.']),
  tLand: mk('tLand', 'twr', F.twr, [cs, ', ', k('runway one eight', 'rwy'), ', ', k('cleared to land', 'what'), '.']),
  // ---- when something is unclear (activity 9)
  mVerify: mk('mVerify', 'me', F.gnd, ['Aviationary Ground, ', cs, ', verify clearance for ', { t: ME.cs, w: 'Cessna 172AV' }, '.']),
  gClip: mk('gClip', 'gnd', F.gnd, ['Alpha Victor, ', k('cross runway two seven', 'cross'), ' at'], { clipped: true }),
  tHoldShort: mk('tHoldShort', 'twr', F.twr, [cs, ', Aviationary Tower, ', k('hold short of runway one eight', 'hold'), ', traffic on final.']),
  mRbHold18: mk('mRbHold18', 'me', F.twr, ['Holding short of runway one eight, ', cs, '.']),
  gProg: mk('gProg', 'gnd', F.gnd, [cs, ', Aviationary Ground, roger, progressive taxi. Continue on Charlie, follow it left at the bend, then turn right on Alpha.']),
  gSayPos2: mk('gSayPos2', 'gnd', F.gnd, [cs, ', Aviationary Ground, say your position.']),
  tClip: mk('tClip', 'twr', F.twr, ['Seven Two Alpha Victor, ', k('runway one eight', 'rwy'), ','], { clipped: true }),
  mSayAgainT: mk('mSayAgainT', 'me', F.twr, ['Aviationary Tower, ', cs, ', say again.']),
  // ---- off the wrong runway, land and hold short, wet runways (Dec 26 2026). Words of the clearances: AIM 4-3-11.
  mWrongWay: mk('mWrongWay', 'me', F.twr, ['Aviationary Tower, ', cs, ', lined up facing north on runway one eight, request to turn around.']),
  tTurn: mk('tTurn', 'twr', F.twr, [cs, ', roger, turn around on the runway, ', k('runway one eight', 'rwy'), ', ', k('line up and wait', 'what'), '.']),
  mHoldTraf: mk('mHoldTraf', 'me', F.gnd, ['Aviationary Ground, ', cs, ', holding short of runway two seven, traffic on final.']),
  gHoldRog: mk('gHoldRog', 'gnd', F.gnd, [cs, ', roger, ', k('hold short of runway two seven', 'hold'), '.']),
  tLahso: mk('tLahso', 'twr', F.twr, [cs, ', ', k('runway three six', 'rwy'), ', ', k('cleared to land', 'land'), ', ', k('hold short of runway two seven', 'hold'), ', ', k('for crossing traffic, a Skylane', 'why'), '.']),
  mRbLahso: mk('mRbLahso', 'me', F.twr, ['Runway three six, cleared to land, hold short of runway two seven, ', cs, '.']),
  mUnable: mk('mUnable', 'me', F.twr, ['Unable to hold short, student pilot, ', cs, '.']),
  tFull36: mk('tFull36', 'twr', F.twr, [cs, ', roger, ', k('runway three six', 'rwy'), ', ', k('cleared to land', 'land'), '.']),
  mGoAround: mk('mGoAround', 'me', F.twr, ['Aviationary Tower, ', cs, ', going around.']),
  tGoAround: mk('tGoAround', 'twr', F.twr, [cs, ', roger, ', k('turn left, enter left downwind, runway three six', 'what'), '.']),
  tWet: mk('tWet', 'twr', F.twr, [cs, ', ', k('runway one eight', 'rwy'), ', ', k('cleared to land', 'land'), ', ', k('braking action medium, reported by a Cessna', 'brk'), '.']),
  tAskBrk: mk('tAskBrk', 'twr', F.twr, [cs, ', Aviationary Tower, say braking action.']),
  // ---- Cedar Flats: the automated weather, and the other pilots on the CTAF (activities 3, 6, 7)
  awos33: mk('awos33', 'awos', F.awos, ['Cedar Flats automated weather observation, one seven five five Zulu. ', k('Wind three two zero at eight. ', 'wind'), 'Visibility one zero. Clear below one two thousand. Temperature two one, dew point four. ', k('Altimeter three zero zero niner.', 'alt')]),
  awos15: mk('awos15', 'awos', F.awos, ['Cedar Flats automated weather observation, two zero five five Zulu. ', k('Wind one six zero at one zero. ', 'wind'), 'Visibility one zero. Clear below one two thousand. Temperature two four, dew point six. ', k('Altimeter two niner niner eight.', 'alt')]),
  xSkyDw33: self('xSkyDw33', 'p1', SKY.cs, 'midfield right downwind runway three three'),
  xSkyBase33: self('xSkyBase33', 'p1', SKY.cs, 'turning right base runway three three'),
  xSkyFinal33: self('xSkyFinal33', 'p1', SKY.cs, 'final runway three three, full stop'),
  xLane10S: self('xLane10S', 'p2', LANE.cs, 'one zero miles south, three thousand five hundred, inbound for landing'),
  xCesDep33: self('xCesDep33', 'p3', CES.cs, 'departing runway three three, remaining in the pattern'),
  xSkyFinal15: self('xSkyFinal15', 'p1', SKY.cs, 'final runway one five, full stop'),
  xLane45L15: self('xLane45L15', 'p2', LANE.cs, 'on the forty-five, entering left downwind runway one five'),
  xCesDep15: self('xCesDep15', 'p3', CES.cs, 'departing runway one five, remaining in the pattern'),
  xSkyDw15: self('xSkyDw15', 'p1', SKY.cs, 'midfield left downwind runway one five, touch and go'),
  xCesBase15: self('xCesBase15', 'p3', CES.cs, 'left base runway one five'),
  xLaneXw15: self('xLaneXw15', 'p2', LANE.cs, 'left crosswind runway one five'),
  xSkyClear33: self('xSkyClear33', 'p1', SKY.cs, 'clear of runway three three'),
  // your own self-announce calls for runway 33, made by the page in the worked example
  m10N: self('m10N', 'me', ME.cs, 'one zero miles north, three thousand five hundred, inbound for landing runway three three'),
  mDw33: self('mDw33', 'me', ME.cs, 'on the forty-five, entering right downwind runway three three'),
  mBase33: self('mBase33', 'me', ME.cs, 'right base runway three three'),
  mFinal33: self('mFinal33', 'me', ME.cs, 'final runway three three, full stop'),
  mClear33: self('mClear33', 'me', ME.cs, 'clear of runway three three'),
};

// ---- what you can say in the activities: pieces to build a call from. [id, spoken text, how typed text is recognised]
// The third item is tested against the typed text after it has been made comparable (ui.js normText: lower case,
// digits for number words, single letters for the phonetic alphabet, call signs as 172av / 127av).
const P_CS = ['cs', ME.cs, /172av/], P_CS2 = ['csOther', OTHER.cs, /127av/], P_ROGER = ['roger', 'Roger', /\broger\b/], P_WILCO = ['wilco', 'Wilco', /\bwilco\b/];
export const PCS = {
  // arrival call to the Tower, 15 miles north
  twrCall: { pieces: [['tower', 'Aviationary Tower', /\btower\b/], ['ground', 'Aviationary Ground', /\bground\b/], P_CS, ['short', 'Cessna Two Alpha Victor', /\bcessna 2 ?av\b|\b2av\b/], ['pos', 'one five miles north', /\b15 ?(miles?|nm|nautical)? ?(to the )?north\b|north.*\b15\b/], ['alt', 'four thousand five hundred', /4500|4 500/], ['land', 'inbound for landing', /land|full stop|inbound/], ['kilo', 'with information Kilo', /information k\b|with k\b|\bk\b/], ['numbers', 'with the numbers', /numbers/], ['taxi', 'ready to taxi', /taxi/]] },
  // self-announce, 10 miles south of Cedar Flats
  ctaf10: { pieces: [['traffic', 'Cedar Flats traffic', /^ ?cedar flats traffic/], ['twr', 'Cedar Flats Tower', /cedar flats tower/], P_CS, ['pos', 'one zero miles south', /\b10 ?(miles?|nm)? ?(to the )?south\b|south.*\b10\b/], ['alt', 'three thousand five hundred', /3500|3 500/], ['land', 'inbound for landing', /land|inbound|full stop/], ['kilo', 'with information Kilo', /information k\b/], ['advise', 'any traffic in the area, please advise', /please advise|any traffic/], ['name', 'Cedar Flats', /cedar flats ?$/]] },
  rbT1: { pieces: [['dest', 'Taxi to the main ramp', /ramp/], ['viaCA', 'via Charlie, Alpha', /\bc ?(then |and |to )?a\b/], ['viaAC', 'via Alpha, Charlie', /\ba ?(then |and |to )?c\b/], ['hold27', 'hold short of runway two seven', /hold(ing)? short( of)?( runway)? 27/], ['cross27', 'cross runway two seven', /cross(ing)?( runway)? 27/], P_CS, P_CS2, P_ROGER, P_WILCO] },
  rbAmend: { pieces: [['rwyA4', 'Runway one eight at Alpha Four', /\ba ?4\b/], ['rwy18', 'Runway one eight', /(runway )?18/], ['viaA', 'taxi via Alpha', /via a\b|taxi a\b/], ['hold27', 'hold short of runway two seven', /hold(ing)? short( of)?( runway)? 27/], ['hold18', 'hold short of runway one eight', /hold(ing)? short( of)?( runway)? 18/], ['cross27', 'cross runway two seven', /cross(ing)?( runway)? 27/], P_CS, P_ROGER] },
  rbTo: { pieces: [['rwy18', 'Runway one eight', /(runway )?18/], ['rwy27', 'Runway two seven', /(runway )?27/], ['to', 'cleared for takeoff', /cleared (for )?take ?off/], ['luaw', 'line up and wait', /line ?up/], P_CS, P_CS2, P_ROGER] },
  rbLand: { pieces: [['rwy18', 'Runway one eight', /(runway )?18/], ['land', 'cleared to land', /cleared (to )?land/], ['to', 'cleared for takeoff', /cleared (for )?take ?off/], ['num2', 'number two', /number 2/], P_CS, P_ROGER] },
  prog: { pieces: [['ground', 'Aviationary Ground', /\bground\b/], P_CS, ['pos', 'on Charlie, south of runway two seven', /\bc\b.*27|south of( runway)? 27|on c\b/], ['unsure', 'unfamiliar with the airport', /unfamiliar|not sure|unsure|lost|uncertain/], ['prog', 'request progressive taxi', /progressive/], ['ready', 'ready to taxi', /ready to taxi/], P_ROGER] },
  // land and hold short: accept it, or decline it; and the report after a wet landing
  rbLahso: { pieces: [['rwy36', 'Runway three six', /(runway )?36/], ['rwy18', 'Runway one eight', /(runway )?18/], ['land', 'cleared to land', /cleared (to )?land/], ['hold27', 'hold short of runway two seven', /hold(ing)? short( of)?( runway)? 27/], ['cross27', 'cross runway two seven', /cross(ing)?( runway)? 27/], P_CS, P_ROGER, P_WILCO] },
  unable: { pieces: [['unable', 'Unable to hold short', /unable|negative|cannot|can not/], ['student', 'student pilot', /student/], ['land', 'cleared to land', /cleared (to )?land/], ['hold27', 'hold short of runway two seven', /hold(ing)? short( of)?( runway)? 27/], P_CS, P_ROGER, P_WILCO] },
  wrongWay: { pieces: [['tower', 'Aviationary Tower', /\btower\b/], ['ground', 'Aviationary Ground', /\bground\b/], P_CS, ['north', 'lined up facing north on runway one eight', /(facing|pointing|heading) north|wrong (way|direction)/], ['ready', 'ready for takeoff', /ready/], ['turn', 'request to turn around', /turn around|one ?eighty|180/], P_ROGER] },
  braking: { pieces: [['tower', 'Aviationary Tower', /\btower\b/], P_CS, ['good', 'braking action good', /action good/], ['poor', 'braking action poor', /action (was )?(poor|bad)/], ['half', 'the last half of the runway', /last half|second half/], ['wet', 'the runway is wet', /runway is wet/], P_ROGER] },
  // Cedar Flats, landing runway 15 (left traffic), one set for each call
  nt15a: { pieces: [['traffic', 'Cedar Flats traffic', /^ ?cedar flats traffic/], P_CS, ['pos', 'one zero miles east', /\b10 ?(miles?|nm)? ?(to the )?east\b|east.*\b10\b/], ['alt', 'three thousand five hundred', /3500|3 500/], ['land15', 'inbound for landing runway one five', /(land|inbound).*15/], ['land33', 'inbound for landing runway three three', /(land|inbound).*33/], ['active', 'inbound for the active', /active/], ['advise', 'any traffic in the area, please advise', /please advise|any traffic/], ['name', 'Cedar Flats', /cedar flats ?$/]] },
  nt15b: { pieces: [['traffic', 'Cedar Flats traffic', /^ ?cedar flats traffic/], P_CS, ['dwL', 'on the forty-five, entering left downwind runway one five', /left downwind.*15/], ['dwR', 'on the forty-five, entering right downwind runway one five', /right downwind.*15/], ['dw33', 'on the forty-five, entering right downwind runway three three', /downwind.*33/], ['name', 'Cedar Flats', /cedar flats ?$/]] },
  nt15c: { pieces: [['traffic', 'Cedar Flats traffic', /^ ?cedar flats traffic/], P_CS, ['baseL', 'left base runway one five', /left base.*15/], ['baseR', 'right base runway one five', /right base.*15/], ['final', 'final runway one five, full stop', /final.*15/], ['name', 'Cedar Flats', /cedar flats ?$/]] },
  nt15d: { pieces: [['traffic', 'Cedar Flats traffic', /^ ?cedar flats traffic/], P_CS, ['final', 'final runway one five, full stop', /final.*15/], ['baseL', 'left base runway one five', /left base.*15/], ['clear', 'clear of runway one five', /clear.*15/], ['name', 'Cedar Flats', /cedar flats ?$/]] },
  nt15e: { pieces: [['traffic', 'Cedar Flats traffic', /^ ?cedar flats traffic/], P_CS, ['clear', 'clear of runway one five', /clear.*15/], ['final', 'final runway one five, full stop', /final.*15/], ['active', 'clear of the active', /active/], ['name', 'Cedar Flats', /cedar flats ?$/]] },
  // Cedar Flats, landing runway 33 (right traffic), on a busy frequency
  nt33a: { pieces: [['traffic', 'Cedar Flats traffic', /^ ?cedar flats traffic/], P_CS, ['dwR', 'on the forty-five, entering right downwind runway three three', /right downwind.*33/], ['dwL', 'on the forty-five, entering left downwind runway three three', /left downwind.*33/], ['num2', 'number two behind the Skyhawk', /number 2|behind|follow/], ['active', 'entering downwind for the active', /active/], ['name', 'Cedar Flats', /cedar flats ?$/]] },
  nt33b: { pieces: [['traffic', 'Cedar Flats traffic', /^ ?cedar flats traffic/], P_CS, ['final', 'final runway three three, full stop', /final.*33/], ['baseR', 'right base runway three three', /right base.*33/], ['clear', 'clear of runway three three', /clear.*33/], ['name', 'Cedar Flats', /cedar flats ?$/]] },
};
// a call that works for each set (offered after a few failed tries, and used by the browser test)
const GOOD = { twrCall: 'tower cs pos alt land kilo', ctaf10: 'traffic cs pos alt land name', rbT1: 'dest viaCA hold27 cs', rbAmend: 'rwyA4 viaA hold27 cs', rbTo: 'rwy18 to cs', rbLand: 'rwy18 land cs',
  prog: 'ground cs pos unsure prog', nt15a: 'traffic cs pos alt land15 name', nt15b: 'traffic cs dwL name', nt15c: 'traffic cs baseL name', nt15d: 'traffic cs final name', nt15e: 'traffic cs clear name',
  rbLahso: 'rwy36 land hold27 cs', unable: 'unable student cs', wrongWay: 'tower cs north turn', braking: 'tower cs poor half',
  nt33a: 'traffic cs dwR name', nt33b: 'traffic cs final name' };
for (const k2 in GOOD) PCS[k2].good = GOOD[k2].split(' ');
// every piece text (for the recording script)
export const pieceTexts = () => [...new Set(Object.values(PCS).flatMap((s) => s.pieces.map((p) => p[1])))];
