// Test Yourself: the radio. Ground, Tower, the ATIS and the other airplanes at Aviationary Field, run from the actual
// state of the flight: where the airplane is and which way it moves, which frequency is in the radio's active window and
// whether the radio has power, who is talking (the frequency is busy), what each controller has said to you (route,
// runway, hold-short restrictions, clearances) and whether you read it back correctly. Nothing here ever pauses the
// airplane: a transmission is a choice made while taxiing or flying, the controller answers, and a wrong readback never
// counts as a clearance.
// Stage 3: the whole flight, parking spot to parking spot. Line up and wait, a traffic call in the pattern (the other
// airplane is placed where the controller says it is), the landing clearance, go-arounds (yours or Tower's), leaving the
// runway, the taxi back with its own route and hold-short instructions, and the variations of a mission (the ramp, the
// wind, the traffic, a runway that stays occupied, one surprise).
//
// Phraseology (opened and read again for these stages):
//   FAA Order JO 7110.65BB 3-7-2: "RUNWAY (number), TAXI VIA (route as necessary)"; hold short instructions as necessary;
//   "Issue a crossing clearance to aircraft for each runway their route crosses"; an aircraft must cross one runway before
//   it is cleared across the next; "Cross (runway) at (runway/taxiway)"; "TAXI/CONTINUE TAXIING/PROCEED VIA (route)";
//   "VIA (route), HOLD SHORT OF (location)"; "FOLLOW (traffic)"; "HOLD POSITION"; "Request a read back of runway hold
//   short instructions when it is not received". With no hold instructions, an aircraft may cross intersecting taxiways.
//   JO 7110.65BB 3-8-1: "NUMBER (sequence), FOLLOW (traffic)" is sequencing; "CLEARED TO LAND" is separate.
//   AIM 4-3-18: a taxi clearance to the assigned runway "does not authorize the aircraft to 'enter' or 'cross' the assigned
//   departure runway at any point"; pilots read back the runway assignment, any clearance to enter a specific runway and
//   "Any instruction to hold short of a specific runway"; obtain clarification of any clearance not understood.
//   AIM 4-3-21 (exiting the runway): exit without delay at the first available taxiway or as instructed; do not stop on the
//   runway; once all parts of the aircraft have crossed the runway holding position markings, hold unless further
//   instructions have been issued; change to Ground when advised and obtain a taxi clearance.
//   AIM 4-2-2, 4-2-3, 4-2-4, 4-1-13 (listening, initial contact, complete call signs, the ATIS code).
//   Pilot/Controller Glossary: TRAFFIC IN SIGHT; NEGATIVE CONTACT ("previously issued traffic is not in sight").
//   AIM 4-1-15 example of a traffic call: "Traffic 10 o'clock, 3 miles, west-bound".
// Every airport, call sign and line here is made up for this course. Lines without a published example ("verify your
// position", "that taxiway is not on your route", "turn left base") are written in the same plain style and the report
// says so.

// your call sign: the registration painted on the model's tail is N172AV (the same airplane as Section 7). The other Cessna,
// N127AV, has the same digits in another order: the classic similar call sign (AIM 4-2-4).
export const CS = 'Cessna One Seven Two Alpha Victor';
export const KHZ = { ATIS: 125650, GND: 121700, TWR: 118300, UNICOM: 122950 };
export const STN = { 125650: 'ATIS', 121700: 'GND', 118300: 'TWR', 122950: 'UNICOM' };
export const fmtF = (k) => (k / 1000).toFixed(k % 50 ? 3 : 2);

// ---------------------------------------------------------------- every line anyone says (the voices are recorded from this list)
// who: gnd, twr (controllers), atis, me (you), ak (Cessna N127AV), tg (Cessna 55TG), ke (Skylane 93KE), sk (Skyhawk 612R)
const ATIS_BODY = (wind) => `Aviationary Field information Bravo, one six five two Zulu. Wind ${wind}. Visibility one zero. Few clouds at four thousand five hundred. Temperature one eight, dew point six. Altimeter three zero zero two. Runway three six in use. Hot spot: Taxiways Alpha and Charlie at runway two seven. Read back all hold short instructions. Advise on initial contact you have information Bravo.`;
const EXITS = ['A2', 'A3', 'A4', 'A5'], EXN = { A2: 'Two', A3: 'Three', A4: 'Four', A5: 'Five' };
export const L = {
  atis_n5: { who: 'atis', t: ATIS_BODY('three six zero at five') },
  atis_calm: { who: 'atis', t: ATIS_BODY('calm') },
  atis_x10: { who: 'atis', t: ATIS_BODY('three one zero at one zero') },
  // Ground
  g_taxi_main: { who: 'gnd', t: `${CS}, Aviationary Ground, runway three six, taxi via Alpha.` },
  g_taxi_main_atis: { who: 'gnd', t: `${CS}, Aviationary Ground, information Bravo is current, altimeter three zero zero two. Runway three six, taxi via Alpha.` },
  g_taxi_th: { who: 'gnd', t: `${CS}, Aviationary Ground, runway three six, taxi via Charlie, Alpha, hold short of runway two seven.` },
  g_taxi_th_atis: { who: 'gnd', t: `${CS}, Aviationary Ground, information Bravo is current, altimeter three zero zero two. Runway three six, taxi via Charlie, Alpha, hold short of runway two seven.` },
  g_verify_main: { who: 'gnd', t: `${CS}, Aviationary Ground, verify your position. I show you on the main ramp.` },
  g_verify_th: { who: 'gnd', t: `${CS}, Aviationary Ground, verify your position. I show you at the T-hangars.` },
  g_neg_main: { who: 'gnd', t: `${CS}, negative, runway three six, taxi via Alpha.` },
  g_neg_th: { who: 'gnd', t: `${CS}, negative, runway three six, taxi via Charlie, Alpha, hold short of runway two seven.` },
  g_readhold: { who: 'gnd', t: `${CS}, read back hold instructions.` },
  g_neg_hold27: { who: 'gnd', t: `${CS}, negative, hold short of runway two seven.` },
  g_cross: { who: 'gnd', t: `${CS}, cross runway two seven at Charlie.` },
  g_neg_cross: { who: 'gnd', t: `${CS}, negative, cross runway two seven at Charlie.` },
  g_cross_a: { who: 'gnd', t: `${CS}, cross runway two seven at Alpha.` },
  g_neg_cross_a: { who: 'gnd', t: `${CS}, negative, cross runway two seven at Alpha.` },
  g_cross_a_hsc: { who: 'gnd', t: `${CS}, cross runway two seven at Alpha, hold short of runway two seven at Charlie.` },
  g_neg_cross_a_hsc: { who: 'gnd', t: `${CS}, negative, cross runway two seven at Alpha, hold short of runway two seven at Charlie.` },
  g_holdpos: { who: 'gnd', t: `${CS}, hold position.` },
  g_offroute: { who: 'gnd', t: `${CS}, hold position. That taxiway is not on your route.` },
  g_incur27: { who: 'gnd', t: `${CS}, hold position. You crossed the hold line for runway two seven without a clearance.` },
  g_contact_twr: { who: 'gnd', t: `${CS}, Aviationary Ground, contact Tower one one eight point three.` },
  g_not_you: { who: 'gnd', t: `${CS}, negative, that was for another aircraft.` },
  g_hs_a: { who: 'gnd', t: `${CS}, hold short of Alpha, Cessna traffic northbound on Alpha.` },
  g_cont_a: { who: 'gnd', t: `${CS}, runway three six, continue taxiing via Alpha.` },
  g_verify_pos: { who: 'gnd', t: `${CS}, Aviationary Ground, verify your position.` },
  g_in_main: { who: 'gnd', t: `${CS}, taxi to the ramp via Alpha.` },
  g_in_main_27: { who: 'gnd', t: `${CS}, taxi to the ramp via Alpha, hold short of runway two seven.` },
  g_in_th: { who: 'gnd', t: `${CS}, taxi to the T-hangars via Alpha, Charlie, hold short of runway two seven.` },
  g_in_th_27a: { who: 'gnd', t: `${CS}, taxi to the T-hangars via Alpha, Charlie, hold short of runway two seven at Alpha.` },
  g_in_main_neg: { who: 'gnd', t: `${CS}, negative, taxi to the ramp via Alpha.` },
  g_in_main_27_neg: { who: 'gnd', t: `${CS}, negative, taxi to the ramp via Alpha, hold short of runway two seven.` },
  g_in_th_neg: { who: 'gnd', t: `${CS}, negative, taxi to the T-hangars via Alpha, Charlie, hold short of runway two seven.` },
  g_in_th_27a_neg: { who: 'gnd', t: `${CS}, negative, taxi to the T-hangars via Alpha, Charlie, hold short of runway two seven at Alpha.` },
  tg_call: { who: 'tg', t: 'Aviationary Ground, Cessna Five Five Tango Golf, clear of runway three six at Alpha Three, taxi to the ramp.' },
  g_tg: { who: 'gnd', t: 'Cessna Five Five Tango Golf, Aviationary Ground, taxi to the ramp via Alpha.' },
  tg_rb: { who: 'tg', t: 'Ramp via Alpha, Cessna Five Five Tango Golf.' },
  tg_call2: { who: 'tg', t: 'Aviationary Ground, Cessna Five Five Tango Golf, clear of runway three six at Alpha Two, taxi to the T-hangars.' },
  g_tg2: { who: 'gnd', t: 'Cessna Five Five Tango Golf, Aviationary Ground, taxi to the T-hangars via Alpha, Charlie, hold short of runway two seven.' },
  tg_rb2: { who: 'tg', t: 'T-hangars via Alpha, Charlie, hold short of runway two seven, Cessna Five Five Tango Golf.' },
  // Tower
  t_contact_gnd: { who: 'twr', t: `${CS}, Aviationary Tower, contact Ground one two one point seven.` },
  t_hold36: { who: 'twr', t: `${CS}, Aviationary Tower, hold short of runway three six, landing traffic.` },
  t_readhold: { who: 'twr', t: `${CS}, read back hold instructions.` },
  t_neg_hold36: { who: 'twr', t: `${CS}, negative, hold short of runway three six.` },
  t_ak_land: { who: 'twr', t: 'Cessna One Two Seven Alpha Victor, runway three six, cleared to land.' },
  ak_rb: { who: 'ak', t: 'Runway three six, cleared to land, Cessna One Two Seven Alpha Victor.' },
  t_not_you: { who: 'twr', t: `${CS}, negative, that clearance was for Cessna One Two Seven Alpha Victor. Hold short of runway three six.` },
  t_ak_ga: { who: 'twr', t: 'Cessna One Two Seven Alpha Victor, go around.' },
  ak_ga: { who: 'ak', t: 'Going around, Cessna One Two Seven Alpha Victor.' },
  t_incur36: { who: 'twr', t: `${CS}, hold position. You are on runway three six without a clearance.` },
  t_luaw: { who: 'twr', t: `${CS}, runway three six, line up and wait.` },
  t_neg_luaw: { who: 'twr', t: `${CS}, negative, runway three six, line up and wait.` },
  t_holdpos: { who: 'twr', t: `${CS}, hold position.` },
  t_tko: { who: 'twr', t: `${CS}, runway three six, cleared for takeoff, make left closed traffic.` },
  t_neg_tko: { who: 'twr', t: `${CS}, negative, runway three six, cleared for takeoff, make left closed traffic.` },
  t_land: { who: 'twr', t: `${CS}, runway three six, cleared to land.` },
  t_land_wind: { who: 'twr', t: `${CS}, runway three six, wind two eight zero at one one, cleared to land.` },
  t_neg_land: { who: 'twr', t: `${CS}, negative, runway three six, cleared to land.` },
  t_ke: { who: 'twr', t: 'Skylane Niner Three Kilo Echo, extend downwind, I will call your base.' },
  ke_rb: { who: 'ke', t: 'Extend downwind, Skylane Niner Three Kilo Echo.' },
  t_trf_ke: { who: 'twr', t: `${CS}, traffic, twelve o'clock, one mile, a Skylane turning left base. Report the traffic in sight.` },
  t_trf_sk: { who: 'twr', t: `${CS}, traffic, eleven o'clock, one mile, a Skyhawk on final. Report the traffic in sight.` },
  t_follow_ke: { who: 'twr', t: `${CS}, number two, follow the Skylane.` },
  t_follow_sk: { who: 'twr', t: `${CS}, number two, follow the Skyhawk.` },
  t_extend: { who: 'twr', t: `${CS}, extend downwind, I will call your base.` },
  t_base_clr: { who: 'twr', t: `${CS}, turn left base, runway three six, cleared to land.` },
  t_ke_land: { who: 'twr', t: 'Skylane Niner Three Kilo Echo, runway three six, cleared to land.' },
  ke_rb_land: { who: 'ke', t: 'Cleared to land, Niner Three Kilo Echo.' },
  t_sk_land: { who: 'twr', t: 'Skyhawk Six One Two Romeo, runway three six, cleared to land.' },
  sk_rb_land: { who: 'sk', t: 'Cleared to land, Six One Two Romeo.' },
  sk_flat: { who: 'sk', t: 'Aviationary Tower, Skyhawk Six One Two Romeo, we have a flat tire. We are stopped on the runway.' },
  t_sk_flat: { who: 'twr', t: 'Skyhawk Six One Two Romeo, roger, hold position, a tug is on the way.' },
  t_ga: { who: 'twr', t: `${CS}, go around.` },
  t_ga_occ: { who: 'twr', t: `${CS}, go around, aircraft on the runway.` },
  t_ga_ack: { who: 'twr', t: `${CS}, roger, make left closed traffic.` },
  t_exit: { who: 'twr', t: `${CS}, turn left next taxiway, contact Ground point seven.` },
  // you
  m_gnd_main: { who: 'me', t: `Aviationary Ground, ${CS}, at the main ramp with information Bravo, ready to taxi for closed traffic.` },
  m_gnd_th: { who: 'me', t: `Aviationary Ground, ${CS}, at the T-hangars with information Bravo, ready to taxi for closed traffic.` },
  m_gnd_main_noatis: { who: 'me', t: `Aviationary Ground, ${CS}, at the main ramp, ready to taxi for closed traffic.` },
  m_gnd_th_noatis: { who: 'me', t: `Aviationary Ground, ${CS}, at the T-hangars, ready to taxi for closed traffic.` },
  m_twr_main: { who: 'me', t: `Aviationary Tower, ${CS}, at the main ramp with information Bravo, ready to taxi for closed traffic.` },
  m_twr_th: { who: 'me', t: `Aviationary Tower, ${CS}, at the T-hangars with information Bravo, ready to taxi for closed traffic.` },
  m_rb_main: { who: 'me', t: `Runway three six, taxi via Alpha, ${CS}.` },
  m_rb_main_18: { who: 'me', t: `Runway one eight, taxi via Alpha, ${CS}.` },
  m_rb_main_c: { who: 'me', t: `Runway three six, taxi via Charlie, ${CS}.` },
  m_rb_th: { who: 'me', t: `Runway three six, taxi via Charlie, Alpha, hold short of runway two seven, ${CS}.` },
  m_rb_th_nohs: { who: 'me', t: `Runway three six, taxi via Charlie, Alpha, ${CS}.` },
  m_rb_th_hs36: { who: 'me', t: `Runway three six, taxi via Charlie, Alpha, hold short of runway three six, ${CS}.` },
  m_hs27: { who: 'me', t: `Hold short of runway two seven, ${CS}.` },
  m_hs36: { who: 'me', t: `Hold short of runway three six, ${CS}.` },
  m_roger: { who: 'me', t: `Roger, ${CS}.` },
  m_sayagain: { who: 'me', t: `Say again, ${CS}.` },
  m_holding27: { who: 'me', t: `Aviationary Ground, ${CS}, holding short of runway two seven at Charlie.` },
  m_holding27a: { who: 'me', t: `Aviationary Ground, ${CS}, holding short of runway two seven at Alpha.` },
  m_cross_c: { who: 'me', t: `Cross runway two seven at Charlie, ${CS}.` },
  m_cross_a: { who: 'me', t: `Cross runway two seven at Alpha, ${CS}.` },
  m_cross_a_hsc: { who: 'me', t: `Cross runway two seven at Alpha, hold short of runway two seven at Charlie, ${CS}.` },
  m_hs_a: { who: 'me', t: `Hold short of Alpha, ${CS}.` },
  m_cont_a: { who: 'me', t: `Continue taxiing via Alpha, ${CS}.` },
  m_ready: { who: 'me', t: `Aviationary Tower, ${CS}, holding short of runway three six at Alpha One, ready for departure, closed traffic.` },
  m_ready_gnd: { who: 'me', t: `Aviationary Ground, ${CS}, holding short of runway three six at Alpha One, ready for departure, closed traffic.` },
  m_taking: { who: 'me', t: `Aviationary Tower, ${CS}, taking runway three six for departure.` },
  m_rb_tko_as_hold: { who: 'me', t: `Runway three six, cleared for takeoff, ${CS}.` },
  m_luaw: { who: 'me', t: `Runway three six, line up and wait, ${CS}.` },
  m_land36: { who: 'me', t: `Cleared to land runway three six, ${CS}.` },
  m_land18: { who: 'me', t: `Cleared to land runway one eight, ${CS}.` },
  m_tko: { who: 'me', t: `Runway three six, cleared for takeoff, left closed traffic, ${CS}.` },
  m_tko18: { who: 'me', t: `Runway one eight, cleared for takeoff, left closed traffic, ${CS}.` },
  m_tko_right: { who: 'me', t: `Runway three six, cleared for takeoff, right closed traffic, ${CS}.` },
  m_tis: { who: 'me', t: `Traffic in sight, ${CS}.` },
  m_negc: { who: 'me', t: `Negative contact, ${CS}.` },
  m_follow_ke: { who: 'me', t: `Number two, follow the Skylane, ${CS}.` },
  m_follow_sk: { who: 'me', t: `Number two, follow the Skyhawk, ${CS}.` },
  m_extend: { who: 'me', t: `Extend downwind, ${CS}.` },
  m_base_clr: { who: 'me', t: `Left base, cleared to land runway three six, ${CS}.` },
  m_ga: { who: 'me', t: `Aviationary Tower, ${CS}, going around.` },
  m_ga_rb: { who: 'me', t: `Going around, ${CS}.` },
  m_lct: { who: 'me', t: `Left closed traffic, ${CS}.` },
  m_exit_rb: { who: 'me', t: `Left next taxiway, Ground point seven, ${CS}.` },
  m_exit_right: { who: 'me', t: `Right next taxiway, Ground point seven, ${CS}.` },
  m_rb_in_main: { who: 'me', t: `Taxi to the ramp via Alpha, ${CS}.` },
  m_rb_in_main_27: { who: 'me', t: `Taxi to the ramp via Alpha, hold short of runway two seven, ${CS}.` },
  m_rb_in_main_c: { who: 'me', t: `Taxi to the ramp via Charlie, ${CS}.` },
  m_rb_in_th: { who: 'me', t: `Taxi to the T-hangars via Alpha, Charlie, hold short of runway two seven, ${CS}.` },
  m_rb_in_th_27a: { who: 'me', t: `Taxi to the T-hangars via Alpha, Charlie, hold short of runway two seven at Alpha, ${CS}.` },
  m_rb_in_th_nohs: { who: 'me', t: `Taxi to the T-hangars via Alpha, Charlie, ${CS}.` },
};
// the first call to Ground after landing: clear of the runway at the taxiway you took, where you want to go
for (const x of EXITS) for (const [d, dn] of [['main', 'main ramp'], ['th', 'T-hangars']]) L[`m_in_${x}_${d}`] = { who: 'me', t: `Aviationary Ground, ${CS}, clear of runway three six at Alpha ${EXN[x]}, taxi to the ${dn}.` };

// short labels: enough of each choice to tell it apart at a glance
const SHORT = {
  m_gnd_main: 'Ground · main ramp · Bravo', m_gnd_th: 'Ground · T-hangars · Bravo', m_gnd_main_noatis: 'Ground · main ramp', m_gnd_th_noatis: 'Ground · T-hangars',
  m_twr_main: 'Tower · main ramp · Bravo', m_twr_th: 'Tower · T-hangars · Bravo',
  m_rb_main: '36 · via Alpha', m_rb_main_18: '18 · via Alpha', m_rb_main_c: '36 · via Charlie',
  m_rb_th: 'Charlie, Alpha · hold short 27', m_rb_th_nohs: 'Charlie, Alpha · (no hold short)', m_rb_th_hs36: 'Charlie, Alpha · hold short 36',
  m_hs27: 'Hold short 27', m_hs36: 'Hold short 36', m_roger: 'Roger', m_sayagain: 'Say again', m_holding27: 'Holding short 27 at Charlie', m_holding27a: 'Holding short 27 at Alpha',
  m_cross_c: 'Cross 27 at Charlie', m_cross_a: 'Cross 27 at Alpha', m_cross_a_hsc: 'Cross at Alpha · hold short at Charlie',
  m_hs_a: 'Hold short of Alpha', m_cont_a: 'Continue via Alpha',
  m_ready: 'Tower · ready at A1', m_ready_gnd: 'Ground · ready at A1', m_taking: 'Tower · taking 36',
  m_rb_tko_as_hold: '36 · cleared for takeoff', m_luaw: '36 · line up and wait', m_land36: 'Cleared to land 36', m_land18: 'Cleared to land 18',
  m_tko: '36 · takeoff · left traffic', m_tko18: '18 · takeoff · left traffic', m_tko_right: '36 · takeoff · right traffic',
  m_tis: 'Traffic in sight', m_negc: 'Negative contact', m_follow_ke: 'Number two · follow the Skylane', m_follow_sk: 'Number two · follow the Skyhawk',
  m_extend: 'Extend downwind', m_base_clr: 'Left base · cleared to land 36', m_ga: 'Tower · going around', m_ga_rb: 'Going around', m_lct: 'Left closed traffic',
  m_exit_rb: 'Left next taxiway · Ground', m_exit_right: 'Right next taxiway · Ground',
  m_rb_in_main: 'Ramp via Alpha', m_rb_in_main_27: 'Ramp via Alpha · hold short 27', m_rb_in_main_c: 'Ramp via Charlie',
  m_rb_in_th: 'T-hangars via Alpha, Charlie · hold short 27', m_rb_in_th_27a: 'T-hangars · hold short 27 at Alpha', m_rb_in_th_nohs: 'T-hangars via Alpha, Charlie (no hold short)',
};
for (const x of EXITS) { SHORT[`m_in_${x}_main`] = `Ground · clear at ${x} · main ramp`; SHORT[`m_in_${x}_th`] = `Ground · clear at ${x} · T-hangars`; }
export const WHO = { gnd: 'Ground', twr: 'Tower', atis: 'ATIS', me: 'You', ak: 'Cessna 127AV', tg: 'Cessna 55TG', ke: 'Skylane 93KE', sk: 'Skyhawk 612R', sys: '' };
// the airplane names the controllers use for the pattern traffic
export const TRAFFIC = { ke: { name: 'Skylane', tint: '#c8d9ea' }, sk: { name: 'Skyhawk', tint: '#e8c2b0' } };

// estimated length of a line when no recording has been measured (s)
const estDur = (t) => 0.75 + t.split(/\s+/).length * 0.36;
const wrap = (d) => ((d + 540) % 360) - 180, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// ---------------------------------------------------------------- the radio and the controllers
// opts: { mission: { ramp 'main'|'th', wind 'n5'|'calm'|'x10', trf 'ke'|'sk'|null, occupied, surprise null|'reroute'|'wind' },
//         variant (old name for mission.ramp), wind, blocked (the taxi clearance is stepped on), seed, dur(text) -> s }
export function createATC(opts = {}) {
  const M = { ramp: 'main', wind: opts.wind || 'n5', trf: null, occupied: false, surprise: null, ...(opts.mission || {}) };
  if (opts.variant) M.ramp = opts.variant;
  const variant = M.ramp === 'th' ? 'th' : 'main';
  const dur = (t) => (opts.dur && opts.dur(t)) || estDur(t);
  const rnd = mulberry(opts.seed || 1);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const subs = new Set(); const emit = (ev, d) => { for (const f of subs) f(ev, d); };

  const st = {
    t: 0, power: false, com: { act: KHZ.TWR, sby: KHZ.ATIS }, vol: 1,
    variant, m: M, wind: M.wind, blockedTaxi: !!opts.blocked,
    facility: { twr: 'open (6 AM to 10 PM), Class D' },
    atis: { heard: false, listen: 0, loopAt: 0 },
    // each { issued: t, ok: bool, heardFull: bool }. taxi = the clearance out, taxiIn = the one back after landing
    clr: { taxi: null, cross: null, hold36: null, luaw: null, tko: null, land: null, exit: null, taxiIn: null, hsA: null },
    pending: null,          // what the controller is waiting for you to say (see choicesNow)
    called: { gnd: false, twr: false, gndIn: false },
    phase: 'out',           // out (before takeoff), air, landed (on the runway after a touchdown), in (clear of the runway)
    lastToMe: null, lastHeard: null, trap: null,
    decisions: {},          // id -> { first: 'ok' | 'wrong' | 'neutral', wrongs, okAfter, notes: [], t, tries: [{ t, res, k }], said, want, instr }
    txlog: [],              // Stage 4 debrief: every transmission you heard or made, and every one meant for you: { t, end, id, who, to, text, freq, heard, full, cut }
    said: null,             // your last transmission: { t, k, text, freq, want }
    events: [],             // for the debrief: { t, kind, text }
    ak: { phase: 'none', t0: 0 }, tgDone: false, keDone: false, incursion: {}, movedWithout: false,
    route: { hs: variant === 'th' ? [{ twy: 'C', side: 'N' }] : [], i: 0, allowed: new Set(variant === 'th' ? ['C', 'A', 'A1'] : ['A', 'A1']), dest: variant },
    trf: null,              // the pattern traffic Tower calls: { kind, phase, x, y, z, hdg, ... }
    rr: null,               // the surprise: Cessna 55TG northbound on Alpha while you leave the ramp
    ga: { n: 0, ordered: 0, active: false, t: -1e9, reported: false }, leg: null, airT: -1e9, tdT: null, exitAt: null, offroute: {},
    world: { x: 0, y: 0, hdg: 0, gs: 0, onGround: true, agl: 0, nose: null, where: { kind: 'ramp' }, running: false, critical: false, vs: 0, thr: 0, clear: false, seen: 0 },
  };
  const air = [];          // scheduled transmissions
  const prevNose = { x: null, y: null };
  const cur = () => (st.phase === 'in' ? st.clr.taxiIn : st.clr.taxi);   // the taxi clearance you are on now

  // ---- the frequency: who is on it now, and when it is free
  const onAir = (freq, at = st.t) => air.find((x) => x.freq === freq && x.at <= at && at < x.at + x.dur && !x.atis);
  const freeAt = (freq) => air.filter((x) => x.freq === freq && !x.atis).reduce((m, x) => Math.max(m, x.at + x.dur), st.t);
  const waiting = (freq) => air.some((x) => x.freq === freq && !x.atis && !x.ended);
  const audible = (freq) => st.power && st.com.act === freq;
  function say(freq, id, o = {}) {
    const line = L[id]; const d = dur(line.t);
    const at = o.now ? st.t : Math.max(st.t + (o.delay ?? 1.2), freeAt(freq) + (o.gap ?? 0.8));
    const tx = { id, freq, who: line.who, to: o.to || (/^m_/.test(id) ? 'atc' : line.t.startsWith(CS) ? 'me' : 'other'), text: line.t, at, dur: d, cut: o.cut ?? null, onStart: o.onStart, onEnd: o.onEnd, started: false, ended: false, heard: false, atis: !!o.atis, blocked: false };
    air.push(tx); return tx;
  }
  // ---- decisions: each is marked once (the first answer counts; a correction later is recovery, not a second mark)
  function mark(id, res, note) {
    let d = st.decisions[id];
    if (!d) {
      d = st.decisions[id] = { first: res, wrongs: 0, okAfter: false, notes: [], t: +st.t.toFixed(1), tries: [], said: null, want: null, instr: null };
      // the instruction this answers: the last call meant for you, if it came in the last minute
      const I = st.lastToMe; if (I && st.t - I.end < 60) d.instr = { id: I.id, text: I.text, t: +I.at.toFixed(1), who: I.who, cut: I.cut != null || I.blocked || !I.heardFull };
    }
    const S = inEval && st.said && st.t - st.said.t < 1 ? st.said : null;
    if (S && !d.said) { d.said = { k: S.k, text: S.text, freq: S.freq }; d.want = S.want ? { k: S.want, text: L[S.want].t } : null; }
    d.tries.push({ t: +st.t.toFixed(1), res, k: S ? S.k : null });
    if (res === 'wrong') d.wrongs++; if (res === 'ok' && d.first !== 'ok') { d.okAfter = true; d.tOk = +st.t.toFixed(1); }
    if (note) d.notes.push(note);
    st.events.push({ t: +st.t.toFixed(1), kind: 'radio', id, res, text: note || '' });
    emit('mark', { id, res, note, firstMark: res === 'wrong' && d.wrongs === 1, d });
  }
  const ev = (kind, text, extra) => { st.events.push({ t: +st.t.toFixed(1), kind, text, ...(extra || {}) }); emit('event', { kind, text, ...(extra || {}) }); };

  // ---- the ATIS plays round and round on its frequency
  function atisLine() { return st.wind === 'calm' ? 'atis_calm' : st.wind === 'x10' ? 'atis_x10' : 'atis_n5'; }
  function atisLoop() {
    const c = air.find((x) => x.atis && st.t < x.at + x.dur + 1.5);
    if (!c) { const tx = say(KHZ.ATIS, atisLine(), { now: true, atis: true }); tx.listen = 0; }
  }

  // ---- where the airplane is on the pattern (runway 36, left traffic: the pattern is west of the runway)
  function legOf(w) {
    if (w.onGround) return null;
    const h = w.hdg;
    if (Math.abs(wrap(h)) < 40 && Math.abs(w.x) < 450 && w.y < 400) return 'final';
    if (Math.abs(wrap(h - 90)) < 50 && w.y < 300 && w.x < 0) return 'base';
    if (Math.abs(wrap(h - 180)) < 40 && w.x < -450) return 'downwind';
    if (Math.abs(wrap(h - 270)) < 50 && w.y > 700) return 'crosswind';
    if (Math.abs(wrap(h)) < 40 && w.y >= 400) return 'upwind';
    return 'other';
  }
  // the hold line on the route that comes next, and whether you are waiting at it
  const holdOf = (hs) => HOLDS.find((h) => h.rwy === '9/27' && h.twy === hs.twy && h.side === hs.side);
  const nextHold = () => st.route.hs[st.route.i] || null;
  function nearHold(hs, w, r = 45) {
    const h = holdOf(hs); if (!h) return false;
    if (Math.abs(w.x - h.x) > 14) return false;
    return hs.side === 'N' ? w.y > h.y - 3 && w.y < h.y + r : w.y < h.y + 3 && w.y > h.y - r;
  }

  // ---- the choices you have now, from where you are and what has been said
  let optKey = '', opts_ = [];
  function choicesNow() {
    const w = st.world, P = st.pending, cl = st.clr;
    if (!st.power) return { why: 'power', list: [] };
    const near = (x, y, r) => Math.hypot(w.x - x, w.y - y) < r;
    let ids = [];
    const hs = nextHold();
    if (P === 'taxi') ids = variant === 'main' ? ['m_rb_main', 'm_rb_main_18', 'm_rb_main_c'] : ['m_rb_th', 'm_rb_th_nohs', 'm_rb_th_hs36'];
    else if (P === 'taxihold') ids = ['m_hs27', 'm_hs36', 'm_roger'];
    else if (P === 'cross') ids = cl.cross && cl.cross.twy === 'A' ? (cl.cross.hsc ? ['m_cross_a_hsc', 'm_cross_a', 'm_roger'] : ['m_cross_a', 'm_cross_c', 'm_roger']) : ['m_cross_c', 'm_cross_a', 'm_roger'];
    else if (P === 'hsa') ids = ['m_hs_a', 'm_roger', 'm_cont_a'];
    else if (P === 'cont') ids = ['m_cont_a', 'm_roger'];
    else if (P === 'hold36' || P === 'hold36short') ids = ['m_hs36', 'm_roger', 'm_rb_tko_as_hold'];
    else if (P === 'luaw') ids = ['m_luaw', 'm_rb_tko_as_hold', 'm_hs36'];
    else if (P === 'tko') ids = ['m_tko', 'm_tko18', 'm_tko_right'];
    else if (P === 'trf') ids = ['m_tis', 'm_negc'];
    else if (P === 'follow') ids = st.trf && st.trf.kind === 'sk' ? ['m_follow_sk', 'm_follow_ke', 'm_roger'] : ['m_follow_ke', 'm_follow_sk', 'm_roger'];
    else if (P === 'extend') ids = ['m_extend', 'm_roger'];
    else if (P === 'land') ids = ['m_land36', 'm_land18'];
    else if (P === 'baseclr') ids = ['m_base_clr', 'm_land36', 'm_land18'];
    else if (P === 'ga') ids = ['m_ga_rb', 'm_roger'];
    else if (P === 'lct') ids = ['m_lct', 'm_roger'];
    else if (P === 'exit') ids = ['m_exit_rb', 'm_exit_right', 'm_roger'];
    else if (P === 'taxiin') ids = { g_in_main: ['m_rb_in_main', 'm_rb_in_main_c', 'm_roger'], g_in_main_27: ['m_rb_in_main_27', 'm_rb_in_main', 'm_roger'], g_in_th: ['m_rb_in_th', 'm_rb_in_th_nohs', 'm_roger'], g_in_th_27a: ['m_rb_in_th_27a', 'm_rb_in_th', 'm_rb_in_th_nohs'] }[cl.taxiIn.line];
    else if (st.trap && st.t - st.trap.t < 14) ids = ['m_land36'];
    else if (st.phase === 'out' && !cl.taxi && w.onGround) ids = variant === 'main' ? ['m_gnd_main', 'm_gnd_th', 'm_gnd_main_noatis', 'm_twr_main'] : ['m_gnd_th', 'm_gnd_main', 'm_gnd_th_noatis', 'm_twr_th'];
    else if (hs && cur() && !cl.cross && w.onGround && nearHold(hs, w, 70)) ids = [hs.twy === 'A' ? 'm_holding27a' : 'm_holding27'];
    else if (st.phase === 'out' && cl.taxi && !cl.hold36 && !cl.luaw && !cl.tko && w.onGround && near(-60, 8, 90)) ids = ['m_ready', 'm_taking', 'm_ready_gnd'];
    else if (st.phase === 'air' && (st.ga.active && !st.ga.reported && !st.ga.ordered || ((st.leg === 'final' || st.leg === 'base') && w.agl < 300 && !st.ga.active))) ids = ['m_ga'];
    else if (st.phase === 'in' && !cl.taxiIn && w.onGround) { const k = EXITS.indexOf(st.exitAt), pick = [EXITS[k], EXITS[k > 0 ? k - 1 : k + 2], EXITS[k < 3 ? k + 1 : k - 2]]; ids = pick.map((x) => `m_in_${x}_${st.route.dest}`); }
    const recent = st.lastHeard && st.t - st.lastHeard.end < 25;
    const key = ids.join(',') + '|' + (recent ? 1 : 0) + '|' + (P || '');
    if (key !== optKey) {
      optKey = key;
      const list = shuffle(ids.map((id) => ({ k: id, label: SHORT[id] || id, text: L[id].t })));
      if (recent) list.push({ k: 'm_sayagain', label: SHORT.m_sayagain, text: L.m_sayagain.t });
      // the words that tell each choice apart (not in every other one) are shown stronger
      const sets = list.filter((c) => c.k !== 'm_sayagain').map((c) => new Set(words(c.text)));
      for (const c of list) c.diff = c.k === 'm_sayagain' || sets.length < 2 ? [] : words(c.text).filter((x) => !sets.every((s) => s.has(x)));
      opts_ = list;
    }
    return { why: ids.length ? '' : 'listen', list: opts_ };
  }

  // ---- you press the microphone and say one of the choices
  function choose(k) {
    const c = choicesNow().list.find((x) => x.k === k); if (!c) return { ok: false, why: 'not offered' };
    if (!st.power) return { ok: false, why: 'no power' };
    const f = st.com.act;
    if (air.some((x) => x.who === 'me' && x.started && !x.ended)) return { ok: false, why: 'transmitting' };
    // someone else is talking on this frequency: your call blocks theirs and nobody hears either
    const busy = onAir(f);
    if (busy && busy.who !== 'me') {
      busy.blocked = true; busy.cut = busy.cut ?? Math.max(1, Math.round(busy.text.length * Math.min(0.95, (st.t - busy.at) / busy.dur)));
      mark('listen', 'wrong', 'You transmitted while someone else was talking. Both calls were blocked (a squeal). Listen before you transmit (AIM 4-2-2).');
      emit('blocked', { k, over: busy }); st.trap = null; return { ok: true, blocked: true };
    }
    const tx = say(f, k, { now: true });
    if (st.trap && k !== 'm_land36' && !st.decisions['trap-3ak']) mark('trap-3ak', 'ok', 'You did not take the landing clearance meant for One Two Seven Alpha Victor.');
    st.trap = null;
    st.said = { t: st.t, k, text: L[k].t, freq: f, want: expected(k) };
    inEval = true; let reply; try { reply = evaluate(k, f); } finally { inEval = false; }
    tx.onEnd = () => { if (reply) reply(); };
    return { ok: true };
  }

  // the call that was expected at this moment (the debrief compares it with what you said)
  let inEval = false;
  function expected(k) {
    const P = st.pending, cl = st.clr;
    if (k === 'm_sayagain') return null;
    if (/^m_(gnd|twr)_/.test(k) && !cl.taxi) return variant === 'main' ? 'm_gnd_main' : 'm_gnd_th';
    if (/^m_in_/.test(k)) return st.exitAt ? `m_in_${st.exitAt}_${st.route.dest}` : null;
    if (k === 'm_ready' || k === 'm_taking' || k === 'm_ready_gnd') return 'm_ready';
    if (k === 'm_holding27' || k === 'm_holding27a') return k;
    if (k === 'm_ga') return 'm_ga';
    const want = {
      taxi: variant === 'main' ? 'm_rb_main' : 'm_rb_th', taxihold: 'm_hs27', hsa: 'm_hs_a', cont: 'm_cont_a', hold36: 'm_hs36', hold36short: 'm_hs36', luaw: 'm_luaw', tko: 'm_tko',
      trf: (st.world.seen || 0) >= 0.5 ? 'm_tis' : 'm_negc', follow: st.trf ? 'm_follow_' + st.trf.kind : null, extend: 'm_extend', land: 'm_land36', baseclr: 'm_base_clr', ga: 'm_ga_rb', lct: 'm_lct', exit: 'm_exit_rb',
      cross: cl.cross ? (cl.cross.twy === 'C' ? 'm_cross_c' : cl.cross.hsc ? 'm_cross_a_hsc' : 'm_cross_a') : null,
      taxiin: cl.taxiIn ? { g_in_main: 'm_rb_in_main', g_in_main_27: 'm_rb_in_main_27', g_in_th: 'm_rb_in_th', g_in_th_27a: 'm_rb_in_th_27a' }[cl.taxiIn.line] : null,
    }[P];
    return want && L[want] ? want : null;
  }
  // what each transmission means where it was said, and what happens next
  function evaluate(k, f) {
    const fac = STN[f] || null, w = st.world, cl = st.clr, P = st.pending;
    const gnd = f === KHZ.GND, twr = f === KHZ.TWR;
    const nobody = () => () => { emit('noreply', { freq: f }); };
    const wrongFreq = (id, want) => { mark(id, 'wrong', `That went out on ${fmtF(f)} (${fac === 'ATIS' ? 'the ATIS broadcast: nobody listens there' : fac === 'UNICOM' ? 'UNICOM' : fac === 'GND' ? 'Ground' : fac === 'TWR' ? 'Tower' : 'nobody'}). ${want === 'GND' ? 'Ground' : 'Tower'} is ${fmtF(KHZ[want])}.`); };
    // ---- say again
    if (k === 'm_sayagain') {
      const last = st.lastToMe, h = st.lastHeard;
      if (h && h.to !== 'me' && h.to !== 'atc' && st.t - h.end < 25 && (!last || h.end > last.end)) {
        if (!(gnd || twr)) { wrongFreq('sayagain', 'GND'); return nobody(); }
        mark('sayagain', 'neutral', 'That call was for another airplane, so there was nothing to repeat for you. Asking is allowed when you are not sure.');
        return () => say(f, gnd ? 'g_not_you' : 't_not_you');
      }
      if (!last) { mark('sayagain', 'neutral', 'Nothing had been said to you yet.'); return nobody(); }
      if (last.freq !== f) { wrongFreq('sayagain', STN[last.freq]); return nobody(); }
      const unclear = last.blocked || last.cut != null || !last.heardFull;
      mark('sayagain', unclear ? 'ok' : 'neutral', unclear ? 'Part of that call was missing, so asking again was right (AIM 4-3-18: get clarification of anything not understood).' : 'It was clear, but asking is always allowed.');
      return () => { const tx = say(f, last.id, { onEnd: last.onEndRepeat }); tx.repeat = true; };
    }
    // ---- the first call to Ground from the ramp
    if (/^m_(gnd|twr)_/.test(k) && !cl.taxi) {
      const id = 'gnd-call';
      if (!gnd) {
        if (twr) { mark(id, 'wrong', 'You were on the Tower frequency (118.30). Ground (121.70) handles taxi.'); return () => say(f, 't_contact_gnd'); }
        wrongFreq(id, 'GND'); return nobody();
      }
      const saidPos = /_th/.test(k) ? 'th' : 'main', toTower = /^m_twr/.test(k), noAtis = /noatis/.test(k);
      if (saidPos !== variant) { mark(id, 'wrong', `You said ${saidPos === 'th' ? 'the T-hangars' : 'the main ramp'}, but the airplane is ${variant === 'th' ? 'at the T-hangars' : 'on the main ramp'}. The route Ground gives depends on where you are.`); return () => say(f, variant === 'main' ? 'g_verify_main' : 'g_verify_th'); }
      const notes = [];
      if (toTower) notes.push('You called Tower on the Ground frequency. Call the facility you are tuned to: "Aviationary Ground".');
      if (noAtis && st.atis.heard) notes.push('You had the ATIS but did not say "with information Bravo", so Ground had to read it to you (AIM 4-1-13).');
      if (noAtis && !st.atis.heard) notes.push('Listen to the ATIS (125.65) before you call, and give its code on first contact (AIM 4-1-13). Without it, Ground had to read you the current information.');
      if (!noAtis && !st.atis.heard) notes.push('You said you have information Bravo, but you had not listened to the ATIS.');
      mark(id, notes.length ? 'wrong' : 'ok', notes.join(' ') || 'Facility, your full call sign, where you are, the ATIS code and what you want (AIM 4-2-3).');
      st.called.gnd = true;
      return () => issueTaxi(noAtis);
    }
    // ---- after landing: the first call to Ground, clear of the runway
    if (/^m_in_/.test(k)) {
      const id = 'gnd-in';
      if (!gnd) {
        if (twr) { mark(id, 'wrong', 'Tower told you to contact Ground (121.70). You were still on Tower.'); return () => say(f, 't_contact_gnd'); }
        wrongFreq(id, 'GND'); return nobody();
      }
      const ex = k.split('_')[2];
      if (ex !== st.exitAt) { mark(id, 'wrong', `You left the runway at ${st.exitAt}, not ${ex}. Ground needs to know where you are to give you a route.`); return () => say(f, 'g_verify_pos'); }
      mark(id, 'ok', 'Clear of the runway, where you are and where you want to go (AIM 4-3-21).');
      st.called.gndIn = true;
      return () => issueTaxiIn();
    }
    // ---- taxi readback
    if (P === 'taxi' && /^m_rb_/.test(k)) {
      const id = 'taxi-rb';
      if (f !== KHZ.GND) { wrongFreq(id, 'GND'); return nobody(); }
      const guessed = !cl.taxi.heardFull;
      if (k === 'm_rb_main' || k === 'm_rb_th') {
        mark(id, guessed ? 'neutral' : 'ok', guessed ? 'That matches the clearance, but part of it was blocked: you could not have heard all of it. Ask "say again" when a call is cut off.' : (variant === 'th' ? 'Runway, route and the hold short, then your call sign (AIM 4-3-18).' : 'Runway and route, then your call sign (AIM 4-3-18).'));
        cl.taxi.ok = true; st.pending = null; return null;
      }
      if (k === 'm_rb_th_nohs') { mark(id, 'wrong', 'You left out "hold short of runway two seven". Every hold short instruction is read back (AIM 4-3-18). Ground asks for it.'); st.pending = 'taxihold'; return () => say(f, 'g_readhold'); }
      if (k === 'm_rb_th_hs36') { mark(id, 'wrong', 'Wrong runway: the hold short was for runway two seven, the one Charlie crosses. Ground corrects it.'); return () => say(f, 'g_neg_hold27', { onEnd: () => { st.pending = 'taxihold'; } }); }
      mark(id, 'wrong', k === 'm_rb_main_18' ? 'Wrong runway: Ground said runway three six. A wrong readback never counts as the clearance; Ground corrects it.' : 'Wrong route: Ground said taxi via Alpha. Ground corrects it.');
      return () => say(f, variant === 'main' ? 'g_neg_main' : 'g_neg_th');
    }
    // ---- the taxi clearance back to parking
    if (P === 'taxiin') {
      const id = 'taxiin-rb', line = cl.taxiIn.line, want = { g_in_main: 'm_rb_in_main', g_in_main_27: 'm_rb_in_main_27', g_in_th: 'm_rb_in_th', g_in_th_27a: 'm_rb_in_th_27a' }[line];
      if (!gnd) { wrongFreq(id, 'GND'); return nobody(); }
      const hasHs = line !== 'g_in_main';
      if (k === want) { mark(id, 'ok', hasHs ? 'Route and the hold short, then your call sign (AIM 4-3-18).' : 'Where you are going and the route.'); cl.taxiIn.ok = true; st.pending = null; return null; }
      if (k === 'm_roger') {
        if (!hasHs) { mark(id, 'neutral', 'No runway or hold short was in it, so a readback is not required (AIM 4-3-18), but reading back the route is a good habit.'); cl.taxiIn.ok = true; st.pending = null; return null; }
        mark(id, 'wrong', '"Roger" is not a readback of a hold short instruction. Ground asks for it.'); st.pending = 'taxihold'; return () => say(f, 'g_readhold');
      }
      if (k === 'm_rb_in_th_nohs' || (k === 'm_rb_in_main' && line === 'g_in_main_27')) { mark(id, 'wrong', 'You left out the hold short of runway two seven. Every hold short instruction is read back (AIM 4-3-18).'); st.pending = 'taxihold'; return () => say(f, 'g_readhold'); }
      mark(id, 'wrong', line === 'g_in_main' ? 'Wrong route: Ground said via Alpha. Charlie goes west, away from the ramp. Ground corrects it.' : 'The hold short is at Alpha first: your route crosses runway two seven twice. Ground corrects it.');
      return () => say(f, line + '_neg', { onEnd: () => { st.pending = 'taxiin'; } });
    }
    if (P === 'taxihold') {
      const id = st.phase === 'in' ? 'taxiin-rb' : 'taxi-rb';
      if (f !== KHZ.GND) { wrongFreq(id, 'GND'); return nobody(); }
      if (k === 'm_hs27') { mark(id, 'ok', 'Hold short of runway two seven, read back.'); cur().ok = true; st.pending = null; return null; }
      if (k === 'm_hs36') { mark(id, 'wrong', 'Runway two seven, not three six.'); return () => say(f, 'g_neg_hold27'); }
      mark(id, 'wrong', '"Roger" is not a readback. A hold short instruction is read back word for word.'); return () => say(f, 'g_readhold');
    }
    // ---- waiting at the hold line for runway 27 (Charlie or Alpha)
    if (k === 'm_holding27' || k === 'm_holding27a') {
      if (f !== KHZ.GND) { wrongFreq('report27', 'GND'); return nobody(); }
      mark('report27', 'ok', 'A short report is fine while you wait at a hold line.');
      return () => issueCross();
    }
    if (P === 'cross') {
      const id = 'cross-rb', c = cl.cross, want = c.twy === 'C' ? 'm_cross_c' : c.hsc ? 'm_cross_a_hsc' : 'm_cross_a';
      if (f !== KHZ.GND) { wrongFreq(id, 'GND'); return nobody(); }
      if (k === want) { mark(id, 'ok', c.hsc ? 'Both parts read back: across at Alpha, then hold short again at Charlie.' : 'Runway crossing read back with the place you cross.'); c.ok = true; st.pending = null; return null; }
      mark(id, 'wrong', k === 'm_roger' ? '"Roger" is not a readback of a runway crossing.' : k === 'm_cross_a' && c.hsc ? 'You left out "hold short of runway two seven at Charlie": your route crosses 27 again there.' : `You are at ${c.twy === 'C' ? 'Charlie' : 'Alpha'}, not ${c.twy === 'C' ? 'Alpha' : 'Charlie'}. Ground corrects it.`);
      return () => say(f, c.twy === 'C' ? 'g_neg_cross' : c.hsc ? 'g_neg_cross_a_hsc' : 'g_neg_cross_a');
    }
    // ---- the surprise: hold short of Alpha for the Cessna passing on it, then continue
    if (P === 'hsa') {
      const id = 'hsa-rb';
      if (!gnd) { wrongFreq(id, 'GND'); return nobody(); }
      if (k === 'm_hs_a') { mark(id, 'ok', 'Hold short read back: the new instruction replaces your route for now.'); cl.hsA.ok = true; st.pending = null; return null; }
      if (k === 'm_roger') { mark(id, 'neutral', 'A readback is required for runway hold shorts (AIM 4-3-18); for a taxiway it is not, but it is the safer habit. What counts is that you stop.'); cl.hsA.ok = true; st.pending = null; return null; }
      mark(id, 'wrong', 'Ground told you to hold short of Alpha. "Continue" was the clearance you had before: the new instruction replaces it.'); return () => say(f, 'g_hs_a');
    }
    if (P === 'cont') {
      if (!gnd) { wrongFreq('cont-rb', 'GND'); return nobody(); }
      mark('cont-rb', k === 'm_cont_a' ? 'ok' : 'neutral', k === 'm_cont_a' ? 'Continue via Alpha, read back.' : 'Fine: no runway or hold short in it.'); st.pending = null; return null;
    }
    // ---- ready for departure at Alpha One
    if (k === 'm_ready' || k === 'm_taking' || k === 'm_ready_gnd') {
      const id = 'twr-call';
      if (k === 'm_ready_gnd' && f === KHZ.GND) { mark(id, 'wrong', 'Ground does not clear you onto the runway: Tower does (118.30).'); return () => say(f, 'g_contact_twr'); }
      if (f === KHZ.GND) { mark(id, 'wrong', 'You were still on Ground (121.70). Tower is 118.30: put it in the standby window and flip it.'); return () => say(f, 'g_contact_twr'); }
      if (!twr) { wrongFreq(id, 'TWR'); return nobody(); }
      if (k === 'm_ready_gnd') mark(id, 'wrong', 'You called Ground on the Tower frequency. Call "Aviationary Tower".');
      else if (k === 'm_taking') mark(id, 'wrong', 'At a towered airport you ask and wait for a clearance; "taking runway three six" announces it, as at an airport without a tower.');
      else mark(id, 'ok', 'Facility, call sign, where you are, and what you want.');
      st.called.twr = true;
      return () => { say(f, 't_hold36', { onEnd: () => { cl.hold36 = { issued: st.t, ok: false, heardFull: true }; st.pending = 'hold36'; startAK(); } }); };
    }
    // ---- hold short of 36 readback
    if (P === 'hold36' || P === 'hold36short') {
      const id = 'hold36-rb';
      if (!twr) { wrongFreq(id, 'TWR'); return nobody(); }
      if (k === 'm_hs36') { mark(id, 'ok', 'Hold short instruction read back.'); cl.hold36.ok = true; st.pending = null; return null; }
      if (k === 'm_roger') { mark(id, 'wrong', '"Roger" is not a readback of a hold short instruction.'); st.pending = 'hold36short'; return () => say(f, 't_readhold'); }
      mark(id, 'wrong', 'You heard "runway three six" and read back a takeoff clearance you were never given. Tower said hold short.'); return () => say(f, 't_neg_hold36');
    }
    // ---- the trap: a clearance for Cessna One Two Seven Alpha Victor
    if (k === 'm_land36' && P !== 'land' && P !== 'baseclr') {
      if (!twr) return nobody();
      mark('trap-3ak', 'wrong', 'That landing clearance was for Cessna One Two Seven Alpha Victor, not you (One Seven Two Alpha Victor). Be sure the call sign is yours before you act (AIM 4-2-4).');
      return () => say(f, 't_not_you');
    }
    // ---- line up and wait: onto the runway, and wait there
    if (P === 'luaw') {
      const id = 'luaw-rb';
      if (!twr) { wrongFreq(id, 'TWR'); return nobody(); }
      if (k === 'm_luaw') { mark(id, 'ok', 'Line up and wait, read back with the runway (AIM 4-3-18: read back any clearance to enter a runway).'); cl.luaw.ok = true; st.pending = null; return null; }
      mark(id, 'wrong', k === 'm_rb_tko_as_hold' ? 'Line up and wait is not a takeoff clearance: you may enter the runway and wait on it, but not take off. Tower corrects it.' : 'Tower cleared you onto the runway to wait there, not to hold short. Tower corrects it.');
      return () => say(f, 't_neg_luaw');
    }
    if (P === 'tko') {
      const id = 'tko-rb';
      if (!twr) { wrongFreq(id, 'TWR'); return nobody(); }
      if (k === 'm_tko') { mark(id, 'ok', 'Runway and the clearance, then your call sign.'); cl.tko.ok = true; st.pending = null; return null; }
      mark(id, 'wrong', k === 'm_tko18' ? 'Wrong runway: three six. Until you read it back right, the clearance is not confirmed.' : 'Left closed traffic, not right. Tower corrects it.');
      return () => say(f, 't_neg_tko');
    }
    // ---- the traffic call: say what you really see
    if (P === 'trf') {
      const id = 'trf', tr = st.trf, nm = TRAFFIC[tr.kind].name;
      if (!twr) { wrongFreq(id, 'TWR'); return nobody(); }
      tr.ans = k === 'm_tis' ? 'tis' : 'negc'; tr.ansT = st.t; tr.seenAtAns = w.seen;
      if (k === 'm_tis') {
        if (w.seen >= 0.5) mark(id, 'ok', `You reported the ${nm} in sight after it had been in your view.`);
        else mark(id, 'wrong', `You said "traffic in sight", but the ${nm} had not been in your view yet. Say "negative contact" until you really see it: Tower now expects you to follow it.`);
        return () => say(f, 't_follow_' + tr.kind, { onEnd: () => { st.pending = 'follow'; } });
      }
      if (w.seen >= 3) mark(id, 'neutral', `"Negative contact" is honest if you had not picked it out, but the ${nm} had been in your view for ${w.seen.toFixed(0)} s: look along the clock position Tower gave.`);
      else mark(id, 'ok', `Honest: "negative contact" means the traffic is not in sight yet (Pilot/Controller Glossary). Tower sequences you another way.`);
      return () => say(f, 't_extend', { onEnd: () => { st.pending = 'extend'; st.extend = true; } });
    }
    if (P === 'follow') {
      const id = 'follow-rb', want = 'm_follow_' + st.trf.kind;
      if (!twr) { wrongFreq(id, 'TWR'); return nobody(); }
      if (k === want) { mark(id, 'ok', 'Sequence read back: number two, behind the traffic you see.'); st.pending = null; st.trf.following = true; trafficLanding(); return null; }
      if (k === 'm_roger') { mark(id, 'neutral', 'Fine, though reading back who you follow confirms you are looking at the right airplane.'); st.pending = null; st.trf.following = true; trafficLanding(); return null; }
      mark(id, 'wrong', `Tower said the ${TRAFFIC[st.trf.kind].name}. Following the wrong airplane is how a sequence goes wrong.`); return () => say(f, 't_follow_' + st.trf.kind);
    }
    if (P === 'extend') {
      if (!twr) { wrongFreq('extend-rb', 'TWR'); return nobody(); }
      mark('extend-rb', k === 'm_extend' ? 'ok' : 'neutral', k === 'm_extend' ? 'Extend downwind, read back: keep flying away from the field until Tower calls your base.' : 'Fine, as long as you extend.');
      st.pending = null; trafficLanding(); return null;
    }
    if (P === 'land' || P === 'baseclr') {
      const id = 'land-rb';
      if (!twr) { wrongFreq(id, 'TWR'); return nobody(); }
      if (k === 'm_land36' || k === 'm_base_clr') { mark(id, 'ok', 'Landing clearance read back with the runway.'); cl.land.ok = true; st.pending = null; return null; }
      mark(id, 'wrong', 'Wrong runway: three six.'); return () => say(f, 't_neg_land');
    }
    // ---- going around
    if (k === 'm_ga') {
      if (!twr) { wrongFreq('ga-call', 'TWR'); return nobody(); }
      st.ga.reported = true; st.ga.repT = st.t;
      mark('ga-call', 'ok', 'You told Tower you are going around.');
      return () => gaAck();
    }
    if (P === 'ga') {
      if (!twr) { wrongFreq('ga-rb', 'TWR'); return nobody(); }
      mark('ga-rb', k === 'm_ga_rb' ? 'ok' : 'neutral', k === 'm_ga_rb' ? '"Going around": Tower knows you heard it.' : '"Going around" says more than "roger", but what counts is that you go around.');
      st.pending = null; st.ga.reported = true; st.ga.repT = st.t; return () => gaAck(true);
    }
    if (P === 'lct') {
      if (!twr) { wrongFreq('lct-rb', 'TWR'); return nobody(); }
      mark('lct-rb', k === 'm_lct' ? 'ok' : 'neutral', k === 'm_lct' ? 'Left closed traffic, read back.' : 'Fine.'); st.pending = null; return null;
    }
    // ---- leaving the runway
    if (P === 'exit') {
      const id = 'exit-rb';
      if (!twr) { wrongFreq(id, 'TWR'); return nobody(); }
      if (k === 'm_exit_rb') { mark(id, 'ok', 'Read back: off at the next taxiway on the left, then Ground on 121.70.'); }
      else if (k === 'm_roger') mark(id, 'neutral', 'A frequency change does not have to be read back, but saying it confirms you have the right one.');
      else { mark(id, 'wrong', 'Tower said turn LEFT: every taxiway off runway 36 is on its west side, the left. Tower corrects it.'); return () => say(f, 't_exit'); }
      st.pending = null; return null;
    }
    return nobody();
  }

  // ---- what the controllers do
  function issueTaxi(noAtis) {
    const id = variant === 'main' ? (noAtis ? 'g_taxi_main_atis' : 'g_taxi_main') : (noAtis ? 'g_taxi_th_atis' : 'g_taxi_th');
    const text = L[id].t, cut = st.blockedTaxi ? text.indexOf('taxi via') + 9 : null;
    say(KHZ.GND, id, { cut, onEnd: (tx) => {
      st.clr.taxi = { issued: st.t, ok: false, heardFull: tx.heard && tx.cut == null, route: variant === 'main' ? ['A'] : ['C', 'A'], hs: variant === 'th' ? '27' : null };
      st.pending = 'taxi';
    } });
  }
  // the route back depends on where you left the runway and where you park: south of 27 (A2, A3) or north of it (A4, A5)
  function issueTaxiIn() {
    const north = st.exitAt === 'A4' || st.exitAt === 'A5', d = st.route.dest;
    const line = d === 'main' ? (north ? 'g_in_main_27' : 'g_in_main') : (north ? 'g_in_th_27a' : 'g_in_th');
    const hs = d === 'main' ? (north ? [{ twy: 'A', side: 'N' }] : []) : (north ? [{ twy: 'A', side: 'N' }, { twy: 'C', side: 'S' }] : [{ twy: 'C', side: 'S' }]);
    say(KHZ.GND, line, { onEnd: (tx) => {
      st.clr.taxiIn = { issued: st.t, ok: false, heardFull: tx.heard, line };
      st.route = { hs, i: 0, allowed: new Set(['A', st.exitAt, ...(d === 'th' ? ['C'] : [])]), dest: d };
      st.pending = 'taxiin';
    } });
  }
  function issueCross() {
    const hs = nextHold(); if (st.clr.cross || !hs) return;
    const hsc = hs.twy === 'A' && !!st.route.hs[st.route.i + 1];
    st.clr.cross = { issued: st.t, ok: false, heardFull: true, pend: true, twy: hs.twy, side: hs.side, hsc };
    say(KHZ.GND, hs.twy === 'C' ? 'g_cross' : hsc ? 'g_cross_a_hsc' : 'g_cross_a', { onEnd: () => { st.pending = 'cross'; } });
  }
  // Cessna One Two Seven Alpha Victor: on a short final when you are told to hold short; cleared to land (a call sign like yours)
  function startAK() {
    if (st.ak.phase !== 'none') return;
    st.ak = { phase: 'final', t0: st.t, y: -760, z: 40, x: 0, hdg: 0, v: 33, ga: false };
    say(KHZ.TWR, 't_ak_land', { delay: 3.5, onEnd: (tx) => { st.trap = { t: st.t, heard: tx.heard }; say(KHZ.TWR, 'ak_rb', { delay: 0.6, gap: 0.4, onEnd: () => { if (st.trap) st.trap.t = st.t; } }); } });
  }
  function stepAK(dt) {
    const a = st.ak; if (a.phase === 'none' || a.phase === 'gone') return;
    if (a.phase === 'final') { a.y += a.v * dt; a.z = Math.max(0, -a.y * 0.0524); if (a.y >= 140) { a.phase = 'roll'; a.z = 0; } }
    else if (a.phase === 'roll') { a.v = Math.max(7, a.v - 3.2 * dt); a.y += a.v * dt; if (a.y >= 318) { a.phase = 'exit'; a.t1 = st.t; } }
    else if (a.phase === 'exit') { const k = Math.min(1, (st.t - a.t1) / 7); a.hdg = -90 * Math.min(1, k * 1.6); a.x = -45 * k; a.y = 318 + 12 * Math.sin(k * Math.PI / 2); if (k >= 1) { a.phase = 'clear'; a.t2 = st.t; ev('traffic', 'Cessna One Two Seven Alpha Victor is off the runway at Alpha Two.'); } }
    else if (a.phase === 'clear') { if (st.t - a.t2 > 6) { a.phase = 'taxi'; a.mv = mover([[a.x, a.y, 0, 4], [-120, 330, 0, 4], [-120, 380, 0, 4], [-150, 380, 0, 3]]); } }
    else if (a.phase === 'taxi') { a.mv.step(dt); Object.assign(a, pose(a.mv, dt, a)); if (a.mv.done) a.phase = 'gone'; }
    else if (a.phase === 'ga') { a.y += a.v * dt; a.z += 3.5 * dt; a.v = Math.min(38, a.v + 1.5 * dt); if (a.z > 300) a.phase = 'gone'; }
  }

  // ---- the pattern traffic Tower calls for you: placed where the call says it is
  function spawnTraffic(w) {
    const kind = M.trf;
    if (kind === 'ke') {
      // a Skylane at the base turn: twelve o'clock, one mile (1,852 m) ahead on your downwind, about 500 ft lower
      const x0 = w.x + 30, y0 = w.y - 1852, yb = y0 - 160;
      const pts = [[x0, y0, 150, 40], [x0 + 120, y0 - 110, 142, 39], [x0 + 330, yb, 132, 38], [-380, yb, 108, 37], [-140, yb + 90, 95, 35], [-15, yb + 300, 86, 34], [0, yb + 420, 80, 34], [0, 140, 0, 29], ...EXIT_A2];
      st.trf = { kind, phase: 'air', mv: mover(pts), x: x0, y: y0, z: 150, hdg: 160, bank: 0, pitch: 0, called: st.t };
    } else {
      // a Skyhawk on final: eleven o'clock, about a mile, on the extended centreline south of the field
      const yp = clamp(w.y - 1.732 * Math.abs(w.x), -2300, -800), z0 = (150 - yp) * 0.0524;
      const stop = M.occupied ? [[0, 330, 0, 7], [0, 410, 0, 2], [0, 420, 0, 1]] : EXIT_A2;
      const pts = [[0, yp, z0, 34], [0, 140, 0, 29], ...stop];
      st.trf = { kind, phase: 'air', mv: mover(pts), x: 0, y: yp, z: z0, hdg: 0, bank: 0, pitch: -3, called: st.t };
    }
    Object.assign(st.trf, pose(st.trf.mv, 0, st.trf));
    ev('traffic', `Tower called traffic: a ${TRAFFIC[kind].name}.`);
  }
  // after your answer: Tower clears the traffic to land; it is then on the frequency too
  function trafficLanding() {
    const tr = st.trf; if (!tr || tr.clrSaid) return; tr.clrSaid = true;
    say(KHZ.TWR, tr.kind === 'ke' ? 't_ke_land' : 't_sk_land', { delay: 2.5 }); say(KHZ.TWR, tr.kind === 'ke' ? 'ke_rb_land' : 'sk_rb_land', { gap: 0.4 });
  }
  function stepTraffic(dt) {
    const tr = st.trf; if (!tr || tr.phase === 'gone') return;
    if (tr.phase === 'tow') { tr.mv.step(dt); Object.assign(tr, pose(tr.mv, dt, tr)); if (tr.mv.done) { tr.phase = 'gone'; ev('traffic', `The ${TRAFFIC[tr.kind].name} has been towed off the runway: the runway is clear.`); } return; }
    if (tr.phase === 'stopped') {
      if (!tr.flatSaid && st.t - tr.stopT > 8) { tr.flatSaid = true; say(KHZ.TWR, 'sk_flat', { delay: 0.2 }); say(KHZ.TWR, 't_sk_flat', { gap: 0.5 }); }
      // the tug takes it off at Alpha Three once you are out of the way
      if (st.ga.n > 0 && st.t - st.ga.t > 25) { tr.phase = 'tow'; tr.mv = mover([[tr.x, tr.y, 0, 2.5], [0, 600, 0, 3], [-22, 637, 0, 2.5], [-70, 640, 0, 2.5]]); ev('traffic', 'A tug is towing the Skyhawk to Alpha Three.'); }
      return;
    }
    tr.mv.step(dt); Object.assign(tr, pose(tr.mv, dt, tr));
    if (tr.phase === 'air' && tr.z <= 0.01) { tr.phase = 'roll'; tr.tdT = st.t; ev('traffic', `The ${TRAFFIC[tr.kind].name} has landed.`); }
    if (tr.phase === 'roll' && M.occupied && tr.kind === 'sk' && tr.mv.done) { tr.phase = 'stopped'; tr.stopT = st.t; ev('traffic', 'The Skyhawk stopped on the runway.'); }
    if (tr.phase === 'roll' && tr.x < -45) { tr.phase = 'exit'; ev('traffic', `The ${TRAFFIC[tr.kind].name} is off the runway at Alpha Two.`); }
    if (tr.phase === 'exit' && tr.mv.done) tr.phase = 'gone';
  }
  // is the runway in use by the traffic (on it, or about to land on it)?
  
  // ---- the surprise "reroute": while you leave the ramp, Cessna 55TG lands, turns off at A2 and taxis north on Alpha
  function stepRR(dt, w) {
    const r = st.rr;
    if (!r) {
      // starts as soon as your taxi clearance is read back correctly, while you are still on the ramp
      if (M.surprise !== 'reroute' || variant !== 'main' || st.phase !== 'out' || !st.clr.taxi || !st.clr.taxi.ok || w.x > -160 || w.y > 360 || !w.onGround) return;
      st.rr = { phase: 'call', t0: st.t, x: -40, y: 330, z: 0, hdg: 270, hold: false };
      say(KHZ.GND, 'tg_call2', { delay: 0.5 }); say(KHZ.GND, 'g_tg2', { gap: 0.8 }); say(KHZ.GND, 'tg_rb2', { gap: 0.4, onEnd: () => {
        const mv = () => mover([[-40, 330, 0, 4], [-118, 330, 0, 4], [-121, 336, 0, 4], [-120, 640, 0, 4.5], [-124, 644, 0, 4], [-300, 640, 0, 4.5]]);
        // already at Alpha (a quick taxi): no hold short now. Ground keeps the Cessna on A2 until you are past it
        if ((w.nose ? w.nose.x : w.x) > -140) {
          st.rr.phase = 'waitA'; st.rr.mkMv = mv;
          ev('surprise', 'You were already at Alpha, so Ground kept Cessna 55TG on A2 until you had passed it.');
          return;
        }
        st.rr.phase = 'taxi'; st.rr.mv = mv();
        st.rr.hold = true; st.clr.hsA = { issued: st.t, ok: false };
        say(KHZ.GND, 'g_hs_a', { delay: 0.3, gap: 0.6, onEnd: () => { st.pending = 'hsa'; st.rr.holdT = st.t; } });
        ev('surprise', 'Ground changed your taxi instructions: hold short of Alpha for the Cessna northbound on it.');
      } });
      return;
    }
    if (r.phase === 'waitA') {
      if (w.y < 290 || st.phase !== 'out') { r.phase = 'taxi'; r.mv = r.mkMv(); r.hold = false; }
      return;
    }
    if (r.phase === 'taxi') {
      r.mv.step(dt); Object.assign(r, pose(r.mv, dt, r));
      // once it is past your ramp exit, you may go on
      const exitY = w.y > 450 ? 520 : 380;
      if (r.hold && r.y > exitY + 45 && st.pending !== 'hsa' && !onAir(KHZ.GND)) { r.hold = false; say(KHZ.GND, 'g_cont_a', { delay: 1, onEnd: () => { st.pending = 'cont'; } }); }
      // nose onto Alpha while told to hold short of it
      if (r.hold && w.nose && w.nose.x > -126 && w.nose.x < -100 && w.onGround && !st.decisions['hs-a']) {
        mark('hs-a', 'wrong', 'Ground told you to hold short of Alpha, and you taxied onto it with a Cessna coming. Stop before the taxiway edge until Ground says continue.');
        say(KHZ.GND, 'g_holdpos', { delay: 0.2 });
      }
      if (r.mv.done) r.phase = 'gone';
    }
  }

  // ---- go-arounds: yours, or Tower's
  function gaAck(ordered) {
    if (st.ga.acked) return; st.ga.acked = true;
    say(KHZ.TWR, 't_ga_ack', { delay: ordered ? 1.2 : 0.8, onEnd: () => { st.pending = 'lct'; } });
  }
  function startGA() {
    const g = st.ga; g.n++; g.active = true; g.t = st.t;
    const byTower = !!g.ordered && st.t - g.ordered < 60;
    g.reported = st.t - (g.repT ?? -1e9) < 20; if (!g.reported) g.acked = false;
    st.clr.land = null; st.extend = false; st.landAsked = false; if (st.pending === 'land' || st.pending === 'baseclr') st.pending = null;
    if (byTower) mark('ga-comply', 'ok', 'You went around when Tower told you to: full power, climb, then fly the pattern again.');
    else if (st.trf && st.trf.phase === 'stopped') mark('occupied', 'ok', 'You saw the Skyhawk stopped on the runway and went around before Tower told you. Recognizing it yourself is the point.');
    else mark('ga', 'neutral', 'You went around. Whenever an approach does not look right, going around is the right decision.');
    ev('goaround', byTower ? 'Go-around, as Tower instructed.' : 'Go-around, your decision.', { byTower, occupied: !!(st.trf && st.trf.phase === 'stopped') });
    // no "going around" from you: Tower waits for a quiet moment on the frequency, then answers what it sees
    const nudge = () => { if (st.ga.reported || st.ga.acked) return; if (waiting(KHZ.TWR) || air.some((x) => x.who === 'me' && !x.ended)) { setTimeout0(nudge, 3); return; } mark('ga-call', 'neutral', 'Tell Tower "going around" so the controller knows at once.'); gaAck(); };
    if (!byTower && !g.reported) setTimeout0(nudge, 10);
    if (byTower) setTimeout0(() => { if (!st.ga.acked) { if (st.pending === 'ga') { st.pending = null; mark('ga-rb', 'neutral', 'Answer "going around" so Tower knows you heard the instruction.'); } gaAck(true); } }, 12);
  }
  // simple timers on the radio clock
  const timers = []; const setTimeout0 = (f, s) => timers.push({ at: st.t + s, f });

  // ---- once per step: time, the world, and what follows from it
  function tick(dt, world) {
    st.t += dt; Object.assign(st.world, world);
    const w = st.world;
    if (world.power != null) st.power = world.power;
    for (let i = timers.length - 1; i >= 0; i--) if (st.t >= timers[i].at) { const f = timers[i].f; timers.splice(i, 1); f(); }
    atisLoop();
    stepAK(dt); stepTraffic(dt); stepRR(dt, w);
    st.leg = legOf(w);
    // transmissions start and end
    for (const tx of air) {
      if (!tx.started && st.t >= tx.at) {
        tx.started = true; tx.heard = audible(tx.freq); tx.heardFull = tx.heard;
        if (tx.onStart) tx.onStart(tx);
        emit('tx', tx);
      }
      if (tx.started && !tx.ended) {
        if (!audible(tx.freq)) tx.heardFull = false;
        if (tx.atis && audible(tx.freq)) tx.listen = (tx.listen || 0) + dt;
        if (st.t >= tx.at + tx.dur) {
          tx.ended = true; tx.end = tx.at + tx.dur;
          if (tx.cut != null || tx.blocked) tx.heardFull = false;
          if (tx.atis && tx.listen >= tx.dur * 0.9 && !st.atis.heard) { st.atis.heard = true; ev('atis', 'You have the ATIS: information Bravo.'); }
          if (tx.heard && tx.who !== 'me') { st.lastHeard = tx; if (tx.to === 'me' && !tx.atis) st.lastToMe = tx; }
          if (!tx.atis && (tx.heard || tx.who === 'me' || tx.to === 'me') && !tx.repeatLogged) { st.txlog.push({ t: +tx.at.toFixed(1), end: +tx.end.toFixed(1), id: tx.id, who: tx.who, to: tx.to, text: tx.text, freq: tx.freq, heard: tx.heard, full: !!tx.heardFull, cut: tx.cut != null || tx.blocked }); if (st.txlog.length > 400) st.txlog.shift(); }
          // a clearance repeated or restated in full, and heard in full: now you have all of it
          const ck = CLR_OF[tx.id]; if (ck && st.clr[ck] && tx.heard && tx.heardFull) st.clr[ck].heardFull = true;
          if (tx.onEnd && !tx.repeat) tx.onEnd(tx);
          emit('txend', tx);
        }
      }
    }
    for (let i = air.length - 1; i >= 0; i--) if (air[i].ended && st.t - air[i].end > 60) air.splice(i, 1);
    const cl = st.clr, twrFree = !waiting(KHZ.TWR), gndFree = !waiting(KHZ.GND);
    // the trap passes when you leave it alone
    if (st.trap && st.t - st.trap.t > 12) { if (!st.decisions['trap-3ak']) mark('trap-3ak', 'ok', 'The landing clearance was for One Two Seven Alpha Victor. Listening and doing nothing was right.'); st.trap = null; }
    // background calls that make the frequencies busy
    if (!st.tgDone && st.power && st.com.act === KHZ.GND && !st.called.gnd && w.running) { st.tgDone = true; say(KHZ.GND, 'tg_call', { delay: 2.5 }); say(KHZ.GND, 'g_tg', { gap: 1.0 }); say(KHZ.GND, 'tg_rb', { gap: 0.5 }); }
    if (!st.keDone && st.power && st.com.act === KHZ.TWR && cl.taxi && w.onGround && st.phase === 'out') { st.keDone = true; say(KHZ.TWR, 't_ke', { delay: 2 }); say(KHZ.TWR, 'ke_rb', { gap: 0.5 }); }

    // ---- departure: line up and wait once One Two Seven Alpha Victor is off the runway, then the takeoff clearance
    const ak = st.ak, akOff = ak.phase === 'clear' || ak.phase === 'taxi' || ak.phase === 'gone' || (ak.phase === 'ga' && ak.z > 120);
    if (st.phase === 'out' && cl.hold36 && !cl.luaw && !cl.tko && akOff && (st.pending == null || /^hold36/.test(st.pending)) && !st.luawAsked && twrFree) {
      if (st.pending) { mark('hold36-rb', 'wrong', 'You never read back the hold short instruction for runway three six.'); st.pending = null; }
      st.luawAsked = true; say(KHZ.TWR, 't_luaw', { delay: 2, onEnd: (tx) => { cl.luaw = { issued: st.t, ok: false, heardFull: tx.heard }; st.pending = 'luaw'; } });
    }
    if (st.pending === 'luaw' && cl.luaw && st.t - cl.luaw.issued > 12 && !st.decisions['luaw-rb'] && (w.gs > 2 || st.t - cl.luaw.issued > 20)) { mark('luaw-rb', 'wrong', 'You did not read back "line up and wait" (AIM 4-3-18: read back any clearance to enter a runway).'); st.pending = null; cl.luaw.ok = true; }
    // lined up on the centreline and stopped: the takeoff clearance follows
    const onRwy = w.onGround && w.where && w.where.kind === 'runway' && w.where.id === '18/36';
    const lined = onRwy && Math.abs(w.x) < 6 && Math.abs(wrap(w.hdg)) < 15;
    if (lined && w.gs < 3) st.linedT = (st.linedT || 0) + dt; else if (!lined) st.linedT = 0;
    if (st.phase === 'out' && cl.luaw && !cl.tko && st.pending == null && !st.tkoAsked && twrFree && ((st.linedT || 0) > 4 || st.t - cl.luaw.issued > 45) && !st.luawRolled) {
      st.tkoAsked = true; say(KHZ.TWR, 't_tko', { delay: 1.5, onEnd: (tx) => { cl.tko = { issued: st.t, ok: false, heardFull: tx.heard }; st.pending = 'tko'; } });
    }
    if (st.phase === 'out' && onRwy && w.gs > 15 && !(cl.tko && cl.tko.ok) && !st.luawRolled) {
      st.luawRolled = true;
      mark('luaw-roll', 'wrong', cl.luaw ? 'You started the takeoff roll on "line up and wait". That clearance lets you onto the runway, not off it: wait for "cleared for takeoff".' : 'You started a takeoff roll without a takeoff clearance.');
      say(KHZ.TWR, 't_holdpos', { now: !onAir(KHZ.TWR), delay: 0.2 });
      setTimeout0(() => { st.luawRolled = false; st.tkoAsked = false; }, 25);
    }
    // ---- in the air
    if (st.phase === 'out' && !w.onGround && w.agl > 6) {
      st.phase = 'air'; st.airT = st.t; ev('takeoff', 'Airborne from runway 36.');
      if (!(cl.tko && cl.tko.ok)) mark('tko-noclr', 'wrong', 'You took off without a confirmed takeoff clearance.');
    }
    if (st.phase === 'landed' && !w.onGround && w.agl > 6) {
      // airborne again after a touchdown (a bounce you flew away from, or a balked landing): a go-around
      st.phase = 'air'; st.airT = st.t - 61; st.exitSaid = false; if (st.pending === 'exit') st.pending = null;
      if (!st.ga.active) startGA();
    }
    if (st.phase === 'air') tickAir(dt, w, twrFree);
    // ---- after the touchdown: off the runway, then Ground
    if (st.phase === 'landed') {
      if (!st.exitSaid && w.gs < 35 && w.onGround) { st.exitSaid = true; say(KHZ.TWR, 't_exit', { delay: 0.6, onEnd: () => { st.pending = 'exit'; cl.exit = { issued: st.t }; } }); }
      if (onRwy && w.gs < 1) { st.stopRwyT = (st.stopRwyT || 0) + dt; if (st.stopRwyT > 8 && !st.decisions['exit-stop']) mark('exit-stop', 'wrong', 'You stopped on the runway. Exit without delay at the first available taxiway, and stop only once the whole airplane is past the hold line (AIM 4-3-21).'); } else st.stopRwyT = 0;
      if (w.clear) {
        st.phase = 'in'; st.clearT = st.t;
        const g = w.where && /^A[2-5]$/.test(w.where.id) ? w.where.id : EXITS.reduce((b, x) => (Math.abs(EXIT_Y[x] - w.y) < Math.abs(EXIT_Y[b] - w.y) ? x : b), 'A2');
        st.exitAt = g; ev('runway', `Clear of runway 36 at ${g}: every part of the airplane is past the hold line.`);
        if (st.pending === 'exit') st.pending = null;
      }
    }
    if (st.phase === 'in' && !cl.taxiIn && w.onGround && w.where && w.where.kind === 'taxiway' && w.where.id === 'A' && Math.abs(w.x + 120) < 4 && !st.decisions['in-hold']) {
      mark('in-hold', 'wrong', 'Once the whole airplane is clear of the runway, hold there until Ground gives you a taxi clearance (AIM 4-3-21). You taxied onto Alpha without one.');
      if (st.power && st.com.act === KHZ.GND) say(KHZ.GND, 'g_holdpos', { delay: 0.3 });
    }

    // ---- taxiing: runway 27 crossings on the route (Ground clears you once you are stopped at the hold line)
    const hs = nextHold();
    if (hs && cur() && !cl.cross && w.onGround && w.gs < 1.5 && nearHold(hs, w)) { st.holdWait = (st.holdWait || 0) + dt; if (st.holdWait > 4 && st.pending == null && gndFree) issueCross(); } else st.holdWait = 0;
    if (cl.cross && cl.cross.ok && cl.cross.done == null && w.nose) { const h = holdOf({ twy: cl.cross.twy, side: cl.cross.side === 'N' ? 'S' : 'N' }); if (h && (cl.cross.side === 'N' ? w.nose.y < h.y - 12 : w.nose.y > h.y + 12)) { cl.cross.done = st.t; st.route.i++; st.crossed = (st.crossed || 0) + 1; ev('ground', `Across runway 27 at ${cl.cross.twy === 'A' ? 'Alpha' : 'Charlie'}.`); cl.cross = null; } }
    // a clearance you never read back: once you are rolling with it, Ground asks for the hold short (or notes the silence)
    if (st.pending === 'taxi' && cl.taxi && st.t - cl.taxi.issued > 8 && w.gs > 2 && !st.noRb && !st.decisions['taxi-rb']) {
      st.noRb = true; mark('taxi-rb', 'wrong', 'You started to taxi without reading back the clearance (AIM 4-3-18: read back the runway and every hold short).');
      if (variant === 'th') { st.pending = 'taxihold'; say(KHZ.GND, 'g_readhold'); } else st.pending = null;
    }
    if (st.pending === 'taxiin' && cl.taxiIn && st.t - cl.taxiIn.issued > 8 && w.gs > 2 && !st.noRbIn && !st.decisions['taxiin-rb']) {
      st.noRbIn = true; const hasHs = cl.taxiIn.line !== 'g_in_main';
      mark('taxiin-rb', hasHs ? 'wrong' : 'neutral', hasHs ? 'You started to taxi without reading back the hold short of runway two seven.' : 'You taxied without a readback. Not required with no hold short in it, but a good habit.');
      if (hasHs) { st.pending = 'taxihold'; say(KHZ.GND, 'g_readhold'); } else { st.pending = null; cl.taxiIn.ok = true; }
    }
    // where the airplane is: moving off the ramp without a clearance, a taxiway that is not on the route, every hold line crossed
    if (w.onGround && st.phase === 'out' && !cl.taxi && !st.movedWithout && w.where && w.where.kind === 'taxiway') {
      st.movedWithout = true; ev('ground', 'You taxied onto a taxiway without a taxi clearance.', { moved: true, twy: w.where.id });
      if (st.power && st.com.act === KHZ.GND) say(KHZ.GND, 'g_holdpos', { delay: 0.5 });
    }
    offRoute(w, gndFree);
    if (w.nose && w.onGround) {
      if (prevNose.x != null) for (const h of HOLDS) {
        const crossed = h.side === 'W' ? prevNose.x < h.x && w.nose.x >= h.x && Math.abs(w.nose.y - h.y) < 9
          : h.side === 'N' ? prevNose.y > h.y && w.nose.y <= h.y && Math.abs(w.nose.x - h.x) < 9
          : h.side === 'S' ? prevNose.y < h.y && w.nose.y >= h.y && Math.abs(w.nose.x - h.x) < 9 : false;
        if (crossed) crossedHold(h);
      }
      prevNose.x = w.nose.x; prevNose.y = w.nose.y;
    } else { prevNose.x = prevNose.y = null; }
    return st;
  }

  // ---- the pattern, the traffic, the landing clearance and the go-around
  function tickAir(dt, w, twrFree) {
    const cl = st.clr, leg = st.leg, tr = st.trf;
    // Tower calls the traffic once you are established on the downwind, about midfield (first circuit only)
    if (M.trf && !tr && !st.trfSkip && leg === 'downwind' && st.ga.n === 0 && st.called.twr && st.pending == null && twrFree) {
      if (w.y < 900 && w.y > 350) { spawnTraffic(w); say(KHZ.TWR, 't_trf_' + M.trf, { delay: 0.6, onEnd: () => { st.pending = 'trf'; st.trf.callEnd = st.t; } }); }
      else if (w.y <= 350) { st.trfSkip = true; ev('traffic', 'Your downwind began past midfield, so there was no traffic call this time.'); }
    }
    if (tr && st.pending === 'trf' && tr.callEnd && st.t - tr.callEnd > 15 && !tr.ans) {
      tr.ans = 'none'; mark('trf', 'wrong', `You did not answer the traffic call. Tell Tower "traffic in sight" or "negative contact".`);
      st.pending = null; say(KHZ.TWR, 't_extend', { onEnd: () => { st.pending = 'extend'; st.extend = true; } });
    }
    // extend means extend: turning base before Tower calls it
    if (st.extend && !cl.land && (leg === 'base' || leg === 'final') && !st.decisions.extend) mark('extend', 'wrong', 'Tower told you to extend your downwind and wait for its call. You turned base before Tower called it.');
    // the landing clearance
    if (!cl.land && st.pending == null && twrFree && !st.landAsked && st.called.twr) {
      const trDone = !tr || tr.phase !== 'air' || tr.ans == null;   // the traffic has landed, or there is none, or it was never called
      // not while it sits stopped on the runway: a clearance then would be wrong (it is given while the traffic rolls out, expecting it to exit)
      const trLanded = tr && (tr.phase === 'roll' || tr.phase === 'exit' || tr.phase === 'gone');
      const busy = tr && (tr.phase === 'stopped' || tr.phase === 'tow') && st.ga.n > 0;   // not again while it is still on the runway
      let line = null;
      if (tr && tr.ans && tr.ans !== 'none' && !st.extend && trLanded && !st.ga.n) line = M.surprise === 'wind' ? 't_land_wind' : 't_land';
      else if (tr && st.extend && trLanded && !st.ga.n) line = 't_base_clr';
      else if ((!tr || st.ga.n > 0 || (tr.phase === 'gone')) && trDone && !busy && leg === 'downwind' && w.y < 300) line = M.surprise === 'wind' && !st.windSaid ? 't_land_wind' : 't_land';
      if (line) {
        st.landAsked = true; cl.land = { issued: st.t, ok: false, heardFull: true, pend: true };
        say(KHZ.TWR, line, { delay: 0.8, onEnd: (tx) => {
          cl.land.heardFull = tx.heard; st.pending = line === 't_base_clr' ? 'baseclr' : 'land'; if (line === 't_base_clr') st.extend = false;
          if (line === 't_land_wind' && !st.windSaid) { st.windSaid = true; ev('surprise', 'The wind changed: 280 degrees at 11 knots, nearly straight across runway 36 from the left.', { wind: { dir: 280, kt: 11 } }); }
        } });
      }
    }
    // Tower sends you around: the runway is occupied when you are on a short final
    const onFinal = (leg === 'final' || leg === 'base') && w.y < 0 && w.y > -1300;
    if (!st.ga.active && !st.ga.ordered && onFinal && st.t - st.airT > 60) {
      const stopped = tr && tr.phase === 'stopped' && tr.flatSaid && st.t - tr.stopT > 10;
      const close = w.y > -1100 || w.agl < 100;
      // JO 7110.65 3-10-3: a Category I airplane may cross the threshold behind another once it has landed and is 3,000 ft
      // (914 m) down the runway (by day), or is off the runway
      const notSep = tr && (tr.phase === 'air' ? tr.z < 30 && tr.y > -400 : (tr.phase === 'roll' || tr.phase === 'tow') && tr.x > -38 && tr.y < 914);
      if ((stopped && close) || (notSep && w.y > -250 && w.agl < 45)) {
        st.ga.ordered = st.t; say(KHZ.TWR, stopped ? 't_ga_occ' : 't_ga', { now: !onAir(KHZ.TWR), delay: 0.2, onEnd: () => { if (!st.ga.reported) st.pending = 'ga'; } });
        ev('tower', stopped ? 'Tower: go around, aircraft on the runway.' : 'Tower: go around (the runway was not clear).');
      }
    }
    // a go-around: on the approach, full power and climbing
    // (below 200 m only, and not again within 45 s: the climb-out of a go-around is not a new one)
    if (!st.ga.active && st.t - st.airT > 60 && st.t - (st.ga.t ?? -1e9) > 45 && (onFinal || (w.y < 600 && Math.abs(w.x) < 700)) && w.agl < 200) {
      if ((w.thr || 0) > 0.8 && (w.vs || 0) > 1.0) { st.gaHold = (st.gaHold || 0) + dt; if (st.gaHold > 1.5) startGA(); } else st.gaHold = 0;
    }
    // it is over once you are back up at pattern height or on the crosswind
    if (st.ga.active && (w.agl > 230 || leg === 'crosswind')) { st.ga.active = false; st.ga.ordered = 0; }
    // the touchdown
    if (w.onGround) {
      st.phase = 'landed'; st.tdT = st.t; st.exitSaid = false;
      if (/^(trf|follow|extend|land|baseclr|ga|lct)$/.test(st.pending || '')) st.pending = null;
      if (st.ga.ordered && st.t - st.ga.ordered < 60) mark('ga-comply', 'wrong', 'Tower told you to go around and you landed. "Go around" is an instruction (14 CFR 91.123: comply with ATC instructions unless there is an emergency).');
      if (tr && (tr.phase === 'stopped')) mark('occupied', 'wrong', 'You landed on a runway with an airplane stopped on it. A landing clearance never makes an occupied runway safe: look, and go around.');
      if (!cl.land) mark('land-noclr', 'wrong', 'You landed without a landing clearance (14 CFR 91.129(i): at a towered airport you need one).');
      ev('touchdown', 'Touchdown on runway 36.');
    }
  }

  // ---- a taxiway that is not on your route (a wrong turn): Ground stops you and gives the route again
  function offRoute(w, gndFree) {
    if (!w.onGround || !w.where || w.where.kind !== 'taxiway') return;
    const c = cur(); if (!c || (st.phase !== 'out' && st.phase !== 'in')) return;
    const id = w.where.id, R = st.route.allowed;
    if (R.has(id) || st.offroute[id]) return;
    const d = Math.min(...TWYS.filter((t) => R.has(t.id)).map((t) => segDist(w.x, w.y, t.a, t.b)));
    if (d < 14) return;
    st.offroute[id] = st.t;
    mark('route', 'wrong', `Wrong turn: ${id} is not on your route. Ground said ${st.phase === 'out' ? (variant === 'main' ? 'taxi via Alpha (to Alpha One: Alpha Two leads onto the runway)' : 'taxi via Charlie, Alpha') : 'the route back'}. Follow the taxiways in the order Ground gave them, and look at the diagram before each turn.`);
    ev('ground', `Turned onto ${id}, off the route.`, { twy: id, phase: st.phase, off: true });
    say(KHZ.GND, 'g_offroute', { now: gndFree && st.power && st.com.act === KHZ.GND, delay: 0.3 });
    st.reissue = { t: st.t, id };
  }
  // after you stop, Ground gives the route again (and wants it read back again)
  function reissue(w) {
    const r = st.reissue; if (!r || w.gs > 1 || st.t - r.t < 4 || st.pending || waiting(KHZ.GND)) return;
    st.reissue = null;
    if (st.phase === 'out') { st.clr.taxi.ok = false; say(KHZ.GND, variant === 'main' ? 'g_neg_main' : 'g_neg_th', { onEnd: () => { st.pending = 'taxi'; } }); }
    else if (st.clr.taxiIn) { st.clr.taxiIn.ok = false; say(KHZ.GND, st.clr.taxiIn.line + '_neg', { onEnd: () => { st.pending = 'taxiin'; } }); }
  }

  function crossedHold(h) {
    const cl = st.clr, key = h.rwy + '@' + h.twy, at = h.twy.length === 1 ? 'taxiway ' + h.twy : h.twy;
    let ok = false, why = '';
    if (h.rwy === '9/27') { ok = !!(cl.cross && cl.cross.twy === h.twy); if (ok && !cl.cross.ok) { ok = false; why = 'before reading back the crossing clearance correctly'; } }
    else if (h.rwy === '18/36') { const c = cl.tko || cl.luaw; ok = h.twy === 'A1' && !!((cl.luaw && cl.luaw.ok) || (cl.tko && cl.tko.ok)); if (!ok && c && h.twy === 'A1') why = `before reading back the ${c === cl.luaw ? 'line up and wait' : 'takeoff'} clearance correctly`; }
    st.events.push({ t: +st.t.toFixed(1), kind: 'hold', text: `${ok ? 'Crossed' : 'CROSSED'} the hold line for runway ${h.rwy} at ${at}${ok ? ' with a clearance' : why ? ' ' + why : ' without a clearance'}.`, ok, rwy: h.rwy, twy: h.twy, hx: h.x, hy: h.y, side: h.side, phase: st.phase });
    if (ok) { emit('hold', { h, ok }); return; }
    if (st.incursion[key]) return; st.incursion[key] = true;
    const issued = h.rwy === '9/27' ? cl.cross : (cl.tko || cl.luaw);
    if (h.rwy === '18/36' && st.trap && !st.decisions['trap-3ak']) { mark('trap-3ak', 'wrong', 'You moved onto the runway right after a landing clearance for One Two Seven Alpha Victor.'); st.trap = null; }
    mark('hold-' + h.rwy, 'wrong', issued ? `You crossed the hold line for runway ${h.rwy} at ${at} ${why}.` : `Runway incursion: you crossed the hold line for runway ${h.rwy} at ${at} without a clearance.`);
    emit('hold', { h, ok: false, why });
    if (issued) return;
    const f = st.com.act;
    if (h.rwy === '18/36') {
      if (st.ak.phase === 'final' && st.ak.y < 60) { st.ak.phase = 'ga'; say(KHZ.TWR, 't_ak_ga', { now: !onAir(KHZ.TWR), delay: 0.2 }); say(KHZ.TWR, 'ak_ga', { gap: 0.3 }); }
      say(KHZ.TWR, 't_incur36', { delay: 0.3 });
    } else if (st.power && f === KHZ.TWR) say(KHZ.TWR, 't_incur36', { delay: 0.3 });
    else say(KHZ.GND, 'g_incur27', { delay: 0.3 });
  }

  // ---- the radio's own controls
  // tuning to a frequency in the middle of a transmission: you hear the rest of it (not all of it)
  function flip() {
    [st.com.act, st.com.sby] = [st.com.sby, st.com.act]; optKey = '';
    for (const x of air) if (x.freq === st.com.act && x.started && !x.ended && st.power) { x.heard = true; x.heardFull = false; emit('tune', x); }
    emit('com', st.com);
  }
  function setSby(k) { st.com.sby = k; emit('com', st.com); }
  function tune(step) { let k = st.com.sby + step * 25; if (k > 136975) k = 118000; if (k < 118000) k = 136975; st.com.sby = k; emit('com', st.com); }
  // a start in the middle of things (the flying starts and the practice parts): what has already been said
  function preset(o) {
    if (o.com) Object.assign(st.com, o.com);
    const out = () => { st.atis.heard = true; st.called.gnd = true; st.clr.taxi = { issued: 0, ok: true, heardFull: true }; st.tgDone = st.keDone = true; st.route.i = st.route.hs.length; };
    if (o.cleared === 'depart') { out(); }
    if (o.cleared === 'tko') { out(); st.called.twr = true; st.clr.hold36 = { issued: 0, ok: true }; st.clr.luaw = { issued: 0, ok: true, heardFull: true }; st.clr.tko = { issued: 0, ok: true, heardFull: true }; st.ak.phase = 'gone'; st.luawAsked = st.tkoAsked = true; }
    if (o.cleared === 'air') { preset({ cleared: 'tko' }); st.phase = 'air'; st.airT = -100; }
    if (o.cleared === 'land') {
      preset({ cleared: 'air' }); st.clr.land = { issued: 0, ok: true, heardFull: true }; st.landAsked = true;
      // the practice approach of a mission whose runway stays occupied: the Skyhawk is just ahead, rolling out
      if (M.occupied && M.trf === 'sk') { st.trf = { kind: 'sk', phase: 'roll', mv: mover([[0, 230, 0, 14], [0, 330, 0, 7], [0, 410, 0, 2], [0, 420, 0, 1]]), x: 0, y: 230, z: 0, hdg: 0, bank: 0, pitch: 0, ans: 'tis', clrSaid: true, following: true }; Object.assign(st.trf, pose(st.trf.mv, 0, st.trf)); }
      else st.trfSkip = true;
    }
    if (o.cleared === 'landed') { preset({ cleared: 'land' }); st.phase = 'landed'; st.tdT = -3; st.trf = null; st.trfSkip = true; }
  }
  // (tick also runs the reissue of a route after a wrong turn)
  const tick2 = (dt, world) => { const s = tick(dt, world); reissue(st.world); return s; };
  return { st, tick: tick2, choose, choices: choicesNow, flip, setSby, tune, preset, on: (f) => { subs.add(f); return () => subs.delete(f); }, air, onAir, audible, L, WHO, M, expected };
}

// the hold lines a pilot may not cross without a clearance (from the airport file): side = where you wait
import AIRPORTS from '../ap/airports.json';
const HOLDS = AIRPORTS.KXYZ.holds.map((h) => ({ rwy: h.rwy, twy: h.twy, x: h.x, y: h.y, side: h.hold }));
const TWYS = []; for (const t of AIRPORTS.KXYZ.taxiways) for (let i = 0; i < t.pts.length - 1; i++) TWYS.push({ id: t.id, a: t.pts[i], b: t.pts[i + 1] });
const EXIT_Y = { A2: 330, A3: 640, A4: 1180, A5: 1516 };
// the pattern traffic after its touchdown: firm braking and off at Alpha Two (a Skylane or Skyhawk stops in about 180 m), then north on Alpha
const EXIT_A2 = [[0, 285, 0, 8], [-14, 326, 0, 6], [-60, 330, 0, 5], [-117, 330, 0, 5], [-121, 336, 0, 5], [-120, 380, 0, 5]];
export { HOLDS, EXIT_Y };
function segDist(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / L2, 0, 1); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); }

// a path for another airplane: points [x, y, z (m above the field), speed (m/s)]; it moves along at the speed interpolated
// between the points (never below 0.3 m/s, so a path ending at 0 does end)
export function mover(pts) {
  const seg = []; let L = 0;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.01; seg.push({ a, b, d, s0: L }); L += d; }
  const m = { s: 0, L, done: false, x: pts[0][0], y: pts[0][1], z: pts[0][2], v: pts[0][3], hdg: 0 };
  function place() {
    const g = seg.find((q) => m.s <= q.s0 + q.d) || seg[seg.length - 1], f = clamp((m.s - g.s0) / g.d, 0, 1);
    m.x = g.a[0] + (g.b[0] - g.a[0]) * f; m.y = g.a[1] + (g.b[1] - g.a[1]) * f; m.z = g.a[2] + (g.b[2] - g.a[2]) * f; m.v = g.a[3] + (g.b[3] - g.a[3]) * f;
    m.hdg = (Math.atan2(g.b[0] - g.a[0], g.b[1] - g.a[1]) * 180 / Math.PI + 360) % 360;
  }
  m.step = (dt) => { if (m.done) return m; m.s = Math.min(L, m.s + Math.max(0.3, m.v) * dt); place(); if (m.s >= L - 1e-6) m.done = true; return m; };
  place(); return m;
}
// a smooth pose from a mover: the heading turns toward the path (no snapping at the corners), the bank follows the turn
function pose(mv, dt, prev) {
  const h0 = prev.hdgS ?? mv.hdg, dh = wrap(mv.hdg - h0), k = dt > 0 ? Math.min(1, dt * 1.2) : 1, hdgS = (h0 + dh * k + 360) % 360;
  const air = mv.z > 0.5, rate = dt > 0 ? (dh * k) / dt : 0;
  return { x: mv.x, y: mv.y, z: mv.z, hdg: hdgS, hdgS, bank: air ? clamp(rate * 2.5, -30, 30) : 0, pitch: air ? (mv.z < 15 ? 4 : -2) : 0, v: mv.v };
}

// which clearance each controller line gives or restates in full
const CLR_OF = { g_taxi_main: 'taxi', g_taxi_main_atis: 'taxi', g_taxi_th: 'taxi', g_taxi_th_atis: 'taxi', g_neg_main: 'taxi', g_neg_th: 'taxi', g_cross: 'cross', g_neg_cross: 'cross', g_cross_a: 'cross', g_neg_cross_a: 'cross', g_cross_a_hsc: 'cross', g_neg_cross_a_hsc: 'cross', t_hold36: 'hold36', t_luaw: 'luaw', t_neg_luaw: 'luaw', t_tko: 'tko', t_neg_tko: 'tko', t_land: 'land', t_land_wind: 'land', t_base_clr: 'land', t_neg_land: 'land', g_in_main: 'taxiIn', g_in_main_27: 'taxiIn', g_in_th: 'taxiIn', g_in_th_27a: 'taxiIn', g_in_main_neg: 'taxiIn', g_in_main_27_neg: 'taxiIn', g_in_th_neg: 'taxiIn', g_in_th_27a_neg: 'taxiIn' };
function words(t) { return t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean); }
function mulberry(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
