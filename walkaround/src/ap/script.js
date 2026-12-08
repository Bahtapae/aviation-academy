// Section 7: the radio script for the taxi-and-radio preview at Aviationary Field (FICTIONAL).
// Every transmission is written here first, as it is spoken on the radio, with a written short form for the transcript.
// Phrasing follows AIM 4-2 (call signs, numbers, "point") and 4-3-18 (taxi, hold short, crossings); see research notes.
// Parts marked key:'hold' or key:'cs' are what the page highlights when it replays a sentence.

export const ME = { cs: 'Cessna One Seven Two Alpha Victor', short: 'N172AV', say: 'Cessna 172AV' };
export const OTHER = { cs: 'Cessna One Two Seven Alpha Victor', short: 'N127AV', say: 'Cessna 127AV' };
export const KHZ = { atis: 125650, gnd: 121700, twr: 118300, unicom: 122950, cedar: 122800, guard: 121500 };
export const STATION = { 125650: 'Aviationary ATIS', 121700: 'Aviationary Ground', 118300: 'Aviationary Tower', 122950: 'Aviationary UNICOM', 122800: 'Cedar Flats CTAF (50 km away)', 121500: 'Emergency (guard)' };
export const ROLE = { gnd: 'Ground controller', atis: 'ATIS (recorded)', other: 'Pilot of N127AV', me: 'You (N172AV)' };

export const ATIS = {
  code: 'Kilo', freq: KHZ.atis, who: 'atis',
  parts: [
    { t: 'Aviationary Field information Kilo. ', w: 'Aviationary Field information K (KILO).' },
    { t: 'One six five three Zulu. ', w: '1653Z.' },
    { t: 'Wind one niner zero at eight. ', w: 'Wind 190° at 8 kt.' },
    { t: 'Visibility one zero. Few clouds at five thousand. ', w: 'Visibility 10 SM. Few clouds at 5,000 ft.' },
    { t: 'Temperature one eight, dew point six. ', w: 'Temperature 18 °C, dew point 6 °C.' },
    { t: 'Altimeter three zero one two. ', w: 'Altimeter 30.12.' },
    { t: 'Runway one eight in use. ', w: 'Runway 18 in use.', key: 'rwy' },
    { t: 'Hot spot one: taxiways Alpha and Charlie at runway niner two seven. ', w: 'Hot spot 1: taxiways A and C at runway 9-27.' },
    { t: 'Read back all runway hold short instructions. ', w: 'Read back all runway hold-short instructions.' },
    { t: 'Advise on initial contact you have information Kilo.', w: 'Advise on initial contact you have information K.', key: 'code' },
  ],
};

const L = (id, who, freq, parts) => ({ id, who, freq, parts: parts.map((p) => (typeof p === 'string' ? { t: p } : p)) });
export const LINES = {
  o1: L('o1', 'other', KHZ.gnd, ['Aviationary Ground, ', { t: 'Cessna One Two Seven Alpha Victor', w: 'Cessna 127AV', key: 'cs' }, ', at the fuel island, taxi to the T-hangars with Kilo.']),
  g1: L('g1', 'gnd', KHZ.gnd, [{ t: 'Cessna One Two Seven Alpha Victor', w: 'Cessna 127AV', key: 'cs' }, ', Aviationary Ground, taxi to the T-hangars via Alpha, Charlie, ', { t: 'hold short of runway two seven', w: 'hold short of runway 27', key: 'hold' }, '.']),
  o2: L('o2', 'other', KHZ.gnd, ['Alpha, Charlie, hold short of runway two seven, ', { t: 'Cessna One Two Seven Alpha Victor', w: 'Cessna 127AV', key: 'cs' }, '.']),
  // your taxi clearance; 'kilo' is added in front when your first call did not say you have the ATIS
  g2: L('g2', 'gnd', KHZ.gnd, [{ t: 'Cessna One Seven Two Alpha Victor', w: 'Cessna 172AV', key: 'cs' }, ', Aviationary Ground, ', { t: 'runway one eight', w: 'runway 18', key: 'rwy' }, ', ', { t: 'taxi via Alpha', w: 'taxi via A', key: 'route' }, ', ', { t: 'hold short of runway two seven', w: 'hold short of runway 27', key: 'hold' }, '.']),
  g2k: L('g2k', 'gnd', KHZ.gnd, [{ t: 'Cessna One Seven Two Alpha Victor', w: 'Cessna 172AV', key: 'cs' }, ', Aviationary Ground, information Kilo is current, altimeter three zero one two. ', { t: 'Runway one eight', w: 'Runway 18', key: 'rwy' }, ', ', { t: 'taxi via Alpha', w: 'taxi via A', key: 'route' }, ', ', { t: 'hold short of runway two seven', w: 'hold short of runway 27', key: 'hold' }, '.']),
  gSayPos: L('gSayPos', 'gnd', KHZ.gnd, [{ t: 'Cessna One Seven Two Alpha Victor', key: 'cs' }, ', Aviationary Ground, say your position.']),
  gWho: L('gWho', 'gnd', KHZ.gnd, ['Station calling Aviationary Ground, say again your full call sign.']),
  gGo: L('gGo', 'gnd', KHZ.gnd, [{ t: 'Cessna One Seven Two Alpha Victor', key: 'cs' }, ', Aviationary Ground, go ahead.']),
  gReadHold: L('gReadHold', 'gnd', KHZ.gnd, [{ t: 'Cessna One Seven Two Alpha Victor', key: 'cs' }, ', ', { t: 'read back hold short instructions', key: 'hold' }, '.']),
  gWrong: L('gWrong', 'gnd', KHZ.gnd, [{ t: 'Cessna One Seven Two Alpha Victor', key: 'cs' }, ', negative. ', { t: 'Runway one eight', key: 'rwy' }, ', taxi via Alpha, ', { t: 'hold short of runway two seven', key: 'hold' }, '.']),
  g3: L('g3', 'gnd', KHZ.gnd, [{ t: 'Cessna One Two Seven Alpha Victor', w: 'Cessna 127AV', key: 'cs' }, ', ', { t: 'cross runway two seven at Charlie', w: 'cross runway 27 at C', key: 'cross' }, '.']),
  o3: L('o3', 'other', KHZ.gnd, ['Cross runway two seven at Charlie, ', { t: 'Cessna One Two Seven Alpha Victor', w: 'Cessna 127AV', key: 'cs' }, '.']),
  gVerify: L('gVerify', 'gnd', KHZ.gnd, [{ t: 'Cessna One Seven Two Alpha Victor', w: 'Cessna 172AV', key: 'cs' }, ', negative, that crossing clearance was for ', { t: 'Cessna One Two Seven Alpha Victor', w: 'Cessna 127AV', key: 'cs2' }, '. ', { t: 'Continue holding short of runway two seven', w: 'Continue holding short of runway 27', key: 'hold' }, '.']),
  gStop: L('gStop', 'gnd', KHZ.gnd, [{ t: 'Cessna One Seven Two Alpha Victor', w: 'Cessna 172AV', key: 'cs' }, ', ', { t: 'stop', key: 'hold' }, '. That clearance was for Cessna One Two Seven Alpha Victor. ', { t: 'Hold short of runway two seven', key: 'hold' }, '.']),
  g4: L('g4', 'gnd', KHZ.gnd, [{ t: 'Cessna One Seven Two Alpha Victor', w: 'Cessna 172AV', key: 'cs' }, ', ', { t: 'cross runway two seven at Alpha', w: 'cross runway 27 at A', key: 'cross' }, '.']),
  gSayAgain: L('gSayAgain', 'gnd', KHZ.gnd, ['Aviationary Ground, say again.']),
};
export const textOf = (line) => line.parts.map((p) => p.t).join('');
export const writtenOf = (line) => line.parts.map((p) => p.w || p.t).join('');

// ---- what you can say: pieces to build a call from (shown as buttons), in a fixed, mixed order
export const PIECES = {
  call: [
    ['ground', 'Aviationary Ground'], ['tower', 'Aviationary Tower'], ['cs', ME.cs], ['csShort', 'Cessna Two Alpha Victor'], ['csOther', OTHER.cs],
    ['ramp', 'at the main ramp, spot six'], ['ready', 'ready to taxi'], ['vfr', 'VFR to Cedar Flats'], ['kilo', 'with information Kilo'], ['numbers', 'with the numbers'], ['takeoff', 'ready for takeoff'],
  ],
  readback: [['rwy18', 'Runway one eight'], ['viaA', 'taxi via Alpha'], ['hold27', 'hold short of runway two seven'], ['cross27', 'cross runway two seven'], ['viaC', 'via Charlie'], ['cs', ME.cs], ['csOther', OTHER.cs], ['roger', 'Roger'], ['wilco', 'Wilco']],
  cross: [['crossA', 'Cross runway two seven at Alpha'], ['crossC', 'Cross runway two seven at Charlie'], ['hold27', 'Holding short of runway two seven'], ['cs', ME.cs], ['csOther', OTHER.cs], ['roger', 'Roger']],
};

// ---- checking what was said: typed text is turned into the same piece ids where it can be
const NUM = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', niner: '9', tree: '3', fife: '5' };
export function norm(s) {
  let t = ' ' + String(s).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ') + ' ';
  t = t.replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|niner|tree|fife)\b/g, (m) => NUM[m]);
  for (let i = 0; i < 4; i++) t = t.replace(/(\d) (\d)/g, '$1$2');
  t = t.replace(/\balpha\b/g, 'a').replace(/\bvictor\b/g, 'v').replace(/\bcharlie\b/g, 'c').replace(/\bkilo\b/g, 'k').replace(/\bn172av\b/g, 'cessna 172 a v').replace(/\bn127av\b/g, 'cessna 127 a v');
  t = t.replace(/(\d)a v\b/g, '$1 a v').replace(/\b172av\b/g, '172 a v').replace(/\b127av\b/g, '127 a v');
  return t.replace(/\s+/g, ' ');
}
// which pieces a free-typed message contains
export function piecesInText(kind, text) {
  const t = norm(text), has = (re) => re.test(t), out = [];
  if (kind === 'call') {
    if (has(/ground/)) out.push('ground'); if (has(/tower/)) out.push('tower');
    if (has(/172 a v/)) out.push('cs'); else if (has(/127 a v/)) out.push('csOther'); else if (has(/\b2 a v\b|\b(2|72) ?a ?v\b/)) out.push('csShort');
    if (has(/ramp|spot|parking|tie ?down/)) out.push('ramp'); if (has(/ready to taxi|request taxi|taxi/)) out.push('ready'); if (has(/vfr|cedar/)) out.push('vfr');
    if (has(/information k|with k\b|\bk\b/)) out.push('kilo'); if (has(/numbers/)) out.push('numbers'); if (has(/takeoff|take off/)) out.push('takeoff');
  } else if (kind === 'readback') {
    if (has(/runway 18|\b18\b/)) out.push('rwy18'); if (has(/via a\b|taxi a\b/)) out.push('viaA'); if (has(/hold(ing)? short( of)?( runway)? 27/)) out.push('hold27');
    if (has(/cross(ing)?( runway)? 27/)) out.push('cross27'); if (has(/via (a )?c\b|\ba c\b/)) out.push('viaC'); if (has(/172 a v/)) out.push('cs'); if (has(/127 a v/)) out.push('csOther'); if (has(/roger/)) out.push('roger'); if (has(/wilco/)) out.push('wilco');
  } else if (kind === 'cross') {
    if (has(/cross(ing)?( runway)? 27( at)? a\b/)) out.push('crossA'); else if (has(/cross(ing)?( runway)? 27( at)? c\b/)) out.push('crossC'); if (has(/hold(ing)? short/)) out.push('hold27');
    if (has(/172 a v/)) out.push('cs'); if (has(/127 a v/)) out.push('csOther'); if (has(/roger/)) out.push('roger');
  }
  return out;
}
