// Test Yourself, Stage 2: the radio. Ground, Tower, the ATIS and the other airplanes at Aviationary Field, run from the
// actual state of the flight: where the airplane is and which way it moves, which frequency is in the radio's active
// window and whether the radio has power, who is talking (the frequency is busy), what each controller has said to you
// (route, runway, hold-short restrictions, clearances) and whether you read it back correctly. Nothing here ever pauses the
// airplane: a transmission is a choice made while taxiing or flying, the controller answers, and a wrong readback never
// counts as a clearance.
//
// Phraseology (opened and read again for this stage):
//   FAA Order JO 7110.65BB 3-7-2: "RUNWAY (number), TAXI VIA (route as necessary)"; hold short instructions as necessary;
//   "Issue a crossing clearance to aircraft for each runway their route crosses"; "Cross (runway) at (runway/taxiway)";
//   "Request a read back of runway hold short instructions when it is not received"; "READ BACK HOLD INSTRUCTIONS";
//   "HOLD POSITION".
//   AIM 4-3-18: a taxi clearance to the assigned runway "does not authorize the aircraft to 'enter' or 'cross' the assigned
//   departure runway at any point"; pilots read back the runway assignment, any clearance to enter a specific runway and
//   "Any instruction to hold short of a specific runway"; obtain clarification of any clearance not understood.
//   AIM 4-2-2: "Listen before you transmit"; check volume and frequency if no answer. AIM 4-2-3: initial contact = facility,
//   your full call sign; "(ATIS) Information Charlie received" in the call. AIM 4-2-4: call signs never abbreviated on
//   initial contact; "be certain that aircraft identification is complete" before acting on a clearance.
//   AIM 4-1-13: tell the controller on initial contact that you have the ATIS by its code word; controllers "will issue
//   pertinent information to pilots who do not acknowledge receipt".
// Every airport, call sign and line here is made up for this course. Lines without a published example (the controller's
// "verify your position", "that clearance was for ...") are written in the same plain style and say so in the report.

// your call sign: the registration painted on the model's tail is N172AV (the same airplane as Section 7). The other Cessna,
// N127AV, has the same digits in another order: the classic similar call sign (AIM 4-2-4).
export const CS = 'Cessna One Seven Two Alpha Victor';
export const KHZ = { ATIS: 125650, GND: 121700, TWR: 118300, UNICOM: 122950 };
export const STN = { 125650: 'ATIS', 121700: 'GND', 118300: 'TWR', 122950: 'UNICOM' };
export const fmtF = (k) => (k / 1000).toFixed(k % 50 ? 3 : 2);

// ---------------------------------------------------------------- every line anyone says (the voices are recorded from this list)
// who: gnd, twr (controllers), atis, me (you), ak (Cessna N127AV), tg (Cessna 55TG), ke (Skylane 93KE)
const ATIS_BODY = (wind) => `Aviationary Field information Bravo, one six five two Zulu. Wind ${wind}. Visibility one zero. Few clouds at four thousand five hundred. Temperature one eight, dew point six. Altimeter three zero zero two. Runway three six in use. Hot spot: Taxiways Alpha and Charlie at runway two seven. Read back all hold short instructions. Advise on initial contact you have information Bravo.`;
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
  g_holdpos: { who: 'gnd', t: `${CS}, hold position.` },
  g_incur27: { who: 'gnd', t: `${CS}, hold position. You crossed the hold line for runway two seven without a clearance.` },
  g_contact_twr: { who: 'gnd', t: `${CS}, Aviationary Ground, contact Tower one one eight point three.` },
  g_not_you: { who: 'gnd', t: `${CS}, negative, that was for another aircraft.` },
  tg_call: { who: 'tg', t: 'Aviationary Ground, Cessna Five Five Tango Golf, clear of runway three six at Alpha Three, taxi to the ramp.' },
  g_tg: { who: 'gnd', t: 'Cessna Five Five Tango Golf, Aviationary Ground, taxi to the ramp via Alpha.' },
  tg_rb: { who: 'tg', t: 'Ramp via Alpha, Cessna Five Five Tango Golf.' },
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
  t_tko: { who: 'twr', t: `${CS}, runway three six, cleared for takeoff, make left closed traffic.` },
  t_neg_tko: { who: 'twr', t: `${CS}, negative, runway three six, cleared for takeoff, make left closed traffic.` },
  t_land: { who: 'twr', t: `${CS}, runway three six, cleared to land.` },
  t_neg_land: { who: 'twr', t: `${CS}, negative, runway three six, cleared to land.` },
  t_ke: { who: 'twr', t: 'Skylane Niner Three Kilo Echo, extend downwind, I will call your base.' },
  ke_rb: { who: 'ke', t: 'Extend downwind, Skylane Niner Three Kilo Echo.' },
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
  m_cross_c: { who: 'me', t: `Cross runway two seven at Charlie, ${CS}.` },
  m_cross_a: { who: 'me', t: `Cross runway two seven at Alpha, ${CS}.` },
  m_ready: { who: 'me', t: `Aviationary Tower, ${CS}, holding short of runway three six at Alpha One, ready for departure, closed traffic.` },
  m_ready_gnd: { who: 'me', t: `Aviationary Ground, ${CS}, holding short of runway three six at Alpha One, ready for departure, closed traffic.` },
  m_taking: { who: 'me', t: `Aviationary Tower, ${CS}, taking runway three six for departure.` },
  m_rb_tko_as_hold: { who: 'me', t: `Runway three six, cleared for takeoff, ${CS}.` },
  m_land36: { who: 'me', t: `Cleared to land runway three six, ${CS}.` },
  m_land18: { who: 'me', t: `Cleared to land runway one eight, ${CS}.` },
  m_tko: { who: 'me', t: `Runway three six, cleared for takeoff, left closed traffic, ${CS}.` },
  m_tko18: { who: 'me', t: `Runway one eight, cleared for takeoff, left closed traffic, ${CS}.` },
  m_tko_right: { who: 'me', t: `Runway three six, cleared for takeoff, right closed traffic, ${CS}.` },
};
// short labels: enough of each choice to tell it apart at a glance
const SHORT = {
  m_gnd_main: 'Ground · main ramp · Bravo', m_gnd_th: 'Ground · T-hangars · Bravo', m_gnd_main_noatis: 'Ground · main ramp', m_gnd_th_noatis: 'Ground · T-hangars',
  m_twr_main: 'Tower · main ramp · Bravo', m_twr_th: 'Tower · T-hangars · Bravo',
  m_rb_main: '36 · via Alpha', m_rb_main_18: '18 · via Alpha', m_rb_main_c: '36 · via Charlie',
  m_rb_th: 'Charlie, Alpha · hold short 27', m_rb_th_nohs: 'Charlie, Alpha · (no hold short)', m_rb_th_hs36: 'Charlie, Alpha · hold short 36',
  m_hs27: 'Hold short 27', m_hs36: 'Hold short 36', m_roger: 'Roger', m_sayagain: 'Say again', m_holding27: 'Holding short 27 at Charlie',
  m_cross_c: 'Cross 27 at Charlie', m_cross_a: 'Cross 27 at Alpha', m_ready: 'Tower · ready at A1', m_ready_gnd: 'Ground · ready at A1', m_taking: 'Tower · taking 36',
  m_rb_tko_as_hold: '36 · cleared for takeoff', m_land36: 'Cleared to land 36', m_land18: 'Cleared to land 18',
  m_tko: '36 · takeoff · left traffic', m_tko18: '18 · takeoff · left traffic', m_tko_right: '36 · takeoff · right traffic',
};
export const WHO = { gnd: 'Ground', twr: 'Tower', atis: 'ATIS', me: 'You', ak: 'Cessna 127AV', tg: 'Cessna 55TG', ke: 'Skylane 93KE', sys: '' };

// estimated length of a line when no recording has been measured (s)
const estDur = (t) => 0.75 + t.split(/\s+/).length * 0.36;

// ---------------------------------------------------------------- the radio and the controllers
// opts: { variant 'main' | 'th', wind 'n5' | 'calm' | 'x10', blocked (the taxi clearance is stepped on), seed, dur(text) -> s }
export function createATC(opts = {}) {
  const variant = opts.variant === 'th' ? 'th' : 'main';
  const dur = (t) => (opts.dur && opts.dur(t)) || estDur(t);
  let rnd = mulberry(opts.seed || 1);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const subs = new Set(); const emit = (ev, d) => { for (const f of subs) f(ev, d); };

  const st = {
    t: 0, power: false, com: { act: KHZ.TWR, sby: KHZ.ATIS }, vol: 1,
    variant, wind: opts.wind || 'n5', blockedTaxi: !!opts.blocked,
    facility: { twr: 'open (6 AM to 10 PM), Class D' },
    atis: { heard: false, listen: 0, loopAt: 0 },
    clr: { taxi: null, cross: null, hold36: null, tko: null, land: null },  // each { issued: t, ok: bool, heardFull: bool }
    pending: null,          // what the controller is waiting for you to read back: 'taxi' | 'taxihold' | 'cross' | 'hold36' | 'hold36short' | 'tko' | 'land'
    called: { gnd: false, twr: false },
    lastToMe: null, lastHeard: null, trap: null,
    decisions: {},          // id -> { first: 'ok' | 'wrong' | 'neutral', wrongs, okAfter, notes: [] }
    events: [],             // for the debrief: { t, kind, text }
    ak: { phase: 'none', t0: 0 }, tgDone: false, keDone: false, incursion: {}, movedWithout: false,
    world: { x: 0, y: 0, hdg: 0, gs: 0, onGround: true, agl: 0, nose: null, where: { kind: 'ramp' }, running: false, critical: false },
  };
  const air = [];          // scheduled transmissions
  const prevNose = { x: null, y: null };

  // ---- the frequency: who is on it now, and when it is free
  const onAir = (freq, at = st.t) => air.find((x) => x.freq === freq && x.at <= at && at < x.at + x.dur && !x.atis);
  const freeAt = (freq) => air.filter((x) => x.freq === freq && !x.atis).reduce((m, x) => Math.max(m, x.at + x.dur), st.t);
  const audible = (freq) => st.power && st.com.act === freq;
  function say(freq, id, o = {}) {
    const line = L[id]; const d = dur(line.t);
    const at = o.now ? st.t : Math.max(st.t + (o.delay ?? 1.2), freeAt(freq) + (o.gap ?? 0.8));
    const tx = { id, freq, who: line.who, to: o.to || (/^m_/.test(id) ? 'atc' : 'me'), text: line.t, at, dur: d, cut: o.cut ?? null, onStart: o.onStart, onEnd: o.onEnd, started: false, ended: false, heard: false, atis: !!o.atis, blocked: false };
    air.push(tx); return tx;
  }
  // ---- decisions: each is marked once (the first answer counts; a correction later is recovery, not a second mark)
  function mark(id, res, note) {
    let d = st.decisions[id]; if (!d) d = st.decisions[id] = { first: res, wrongs: 0, okAfter: false, notes: [] };
    if (res === 'wrong') d.wrongs++; if (res === 'ok' && d.first !== 'ok') d.okAfter = true;
    if (note) d.notes.push(note);
    st.events.push({ t: +st.t.toFixed(1), kind: 'radio', id, res, text: note || '' });
    emit('mark', { id, res, note, firstMark: res === 'wrong' && d.wrongs === 1, d });
  }
  const ev = (kind, text) => { st.events.push({ t: +st.t.toFixed(1), kind, text }); emit('event', { kind, text }); };

  // ---- the ATIS plays round and round on its frequency
  function atisLine() { return st.wind === 'calm' ? 'atis_calm' : st.wind === 'x10' ? 'atis_x10' : 'atis_n5'; }
  function atisLoop() {
    const cur = air.find((x) => x.atis && st.t < x.at + x.dur + 1.5);
    if (!cur) { const tx = say(KHZ.ATIS, atisLine(), { now: true, atis: true }); tx.listen = 0; }
  }

  // ---- the choices you have now, from where you are and what has been said
  let optKey = '', opts_ = [];
  function choicesNow() {
    const w = st.world, P = st.pending;
    if (!st.power) return { why: 'power', list: [] };
    const near = (x, y, r) => Math.hypot(w.x - x, w.y - y) < r;
    let ids = [];
    if (P === 'taxi') ids = variant === 'main' ? ['m_rb_main', 'm_rb_main_18', 'm_rb_main_c'] : ['m_rb_th', 'm_rb_th_nohs', 'm_rb_th_hs36'];
    else if (P === 'taxihold') ids = ['m_hs27', 'm_hs36', 'm_roger'];
    else if (P === 'cross') ids = ['m_cross_c', 'm_cross_a', 'm_roger'];
    else if (P === 'hold36' || P === 'hold36short') ids = ['m_hs36', 'm_roger', 'm_rb_tko_as_hold'];
    else if (P === 'tko') ids = ['m_tko', 'm_tko18', 'm_tko_right'];
    else if (P === 'land') ids = ['m_land36', 'm_land18'];
    else if (st.trap && st.t - st.trap.t < 14) ids = ['m_land36'];
    else if (!st.clr.taxi && w.onGround) ids = variant === 'main' ? ['m_gnd_main', 'm_gnd_th', 'm_gnd_main_noatis', 'm_twr_main'] : ['m_gnd_th', 'm_gnd_main', 'm_gnd_th_noatis', 'm_twr_th'];
    else if (variant === 'th' && st.clr.taxi && !st.clr.cross && w.onGround && near(-470, 1050, 70)) ids = ['m_holding27'];
    else if (st.clr.taxi && !st.clr.hold36 && !st.clr.tko && w.onGround && near(-60, 8, 90)) ids = ['m_ready', 'm_taking', 'm_ready_gnd'];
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
    const reply = evaluate(k, f);
    tx.onEnd = () => { if (reply) reply(); };
    return { ok: true };
  }

  // what each transmission means where it was said, and what happens next
  function evaluate(k, f) {
    const fac = STN[f] || null, w = st.world, cl = st.clr;
    const gnd = f === KHZ.GND, twr = f === KHZ.TWR;
    const nobody = () => () => { emit('noreply', { freq: f }); };
    const wrongFreq = (id, want) => { mark(id, 'wrong', `That went out on ${fmtF(f)} (${fac === 'ATIS' ? 'the ATIS broadcast: nobody listens there' : fac === 'UNICOM' ? 'UNICOM' : fac === 'GND' ? 'Ground' : fac === 'TWR' ? 'Tower' : 'nobody'}). ${want} is ${fmtF(KHZ[want])}.`); };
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
      return () => { const tx = say(f, last.id); tx.repeat = true; };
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
    // ---- taxi readback
    if (st.pending === 'taxi' && /^m_rb_/.test(k)) {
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
    if (st.pending === 'taxihold') {
      const id = 'taxi-rb';
      if (f !== KHZ.GND) { wrongFreq(id, 'GND'); return nobody(); }
      if (k === 'm_hs27') { mark(id, 'ok', 'Hold short of runway two seven, read back.'); cl.taxi.ok = true; st.pending = null; return null; }
      if (k === 'm_hs36') { mark(id, 'wrong', 'Runway two seven, not three six.'); return () => say(f, 'g_neg_hold27'); }
      mark(id, 'wrong', '"Roger" is not a readback. A hold short instruction is read back word for word.'); return () => say(f, 'g_readhold');
    }
    // ---- holding short of 27 at Charlie
    if (k === 'm_holding27') {
      if (f !== KHZ.GND) { wrongFreq('report27', 'GND'); return nobody(); }
      mark('report27', 'ok', 'A short report is fine while you wait at a hold line.');
      return () => issueCross();
    }
    if (st.pending === 'cross') {
      const id = 'cross-rb';
      if (f !== KHZ.GND) { wrongFreq(id, 'GND'); return nobody(); }
      if (k === 'm_cross_c') { mark(id, 'ok', 'Runway crossing read back with the place you cross.'); cl.cross.ok = true; st.pending = null; return null; }
      mark(id, 'wrong', k === 'm_cross_a' ? 'You are at Charlie, not Alpha. Ground corrects it.' : '"Roger" is not a readback of a runway crossing.');
      return () => say(f, 'g_neg_cross');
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
    if (st.pending === 'hold36' || st.pending === 'hold36short') {
      const id = 'hold36-rb';
      if (!twr) { wrongFreq(id, 'TWR'); return nobody(); }
      if (k === 'm_hs36') { mark(id, 'ok', 'Hold short instruction read back.'); cl.hold36.ok = true; st.pending = null; return null; }
      if (k === 'm_roger') { mark(id, 'wrong', '"Roger" is not a readback of a hold short instruction.'); st.pending = 'hold36short'; return () => say(f, 't_readhold'); }
      mark(id, 'wrong', 'You heard "runway three six" and read back a takeoff clearance you were never given. Tower said hold short.'); return () => say(f, 't_neg_hold36');
    }
    // ---- the trap: a clearance for Cessna One Two Seven Alpha Victor
    if (k === 'm_land36' && st.pending !== 'land') {
      if (!twr) return nobody();
      mark('trap-3ak', 'wrong', 'That landing clearance was for Cessna One Two Seven Alpha Victor, not you (One Seven Two Alpha Victor). Be sure the call sign is yours before you act (AIM 4-2-4).');
      return () => say(f, 't_not_you');
    }
    if (st.pending === 'tko') {
      const id = 'tko-rb';
      if (!twr) { wrongFreq(id, 'TWR'); return nobody(); }
      if (k === 'm_tko') { mark(id, 'ok', 'Runway and the clearance, then your call sign.'); cl.tko.ok = true; st.pending = null; return null; }
      mark(id, 'wrong', k === 'm_tko18' ? 'Wrong runway: three six. Until you read it back right, the clearance is not confirmed.' : 'Left closed traffic, not right. Tower corrects it.');
      return () => say(f, 't_neg_tko');
    }
    if (st.pending === 'land') {
      const id = 'land-rb';
      if (!twr) { wrongFreq(id, 'TWR'); return nobody(); }
      if (k === 'm_land36') { mark(id, 'ok', 'Landing clearance read back with the runway.'); cl.land.ok = true; st.pending = null; return null; }
      mark(id, 'wrong', 'Wrong runway: three six.'); return () => say(f, 't_neg_land');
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
  function issueCross() {
    if (st.clr.cross) return;
    st.clr.cross = { issued: st.t, ok: false, heardFull: true, pend: true };
    say(KHZ.GND, 'g_cross', { onEnd: () => { st.pending = 'cross'; } });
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
    else if (a.phase === 'exit') { const k = Math.min(1, (st.t - a.t1) / 7); a.hdg = -90 * Math.min(1, k * 1.6); a.x = -45 * k; a.y = 318 + 12 * Math.sin(k * Math.PI / 2); if (k >= 1) { a.phase = 'clear'; ev('traffic', 'Cessna One Two Seven Alpha Victor is off the runway at Alpha Two.'); } }
    else if (a.phase === 'ga') { a.y += a.v * dt; a.z += 3.5 * dt; a.v = Math.min(38, a.v + 1.5 * dt); if (a.z > 300) a.phase = 'gone'; }
  }

  // ---- once per step: time, the world, and what follows from it
  function tick(dt, world) {
    st.t += dt; Object.assign(st.world, world);
    const w = st.world;
    if (world.power != null) st.power = world.power;
    atisLoop();
    stepAK(dt);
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
          // a clearance repeated or restated in full, and heard in full: now you have all of it
          const ck = CLR_OF[tx.id]; if (ck && st.clr[ck] && tx.heard && tx.heardFull) st.clr[ck].heardFull = true;
          if (tx.onEnd) tx.onEnd(tx);
          emit('txend', tx);
        }
      }
    }
    for (let i = air.length - 1; i >= 0; i--) if (air[i].ended && st.t - air[i].end > 60) air.splice(i, 1);
    // the trap passes when you leave it alone
    if (st.trap && st.t - st.trap.t > 12) { if (!st.decisions['trap-3ak']) mark('trap-3ak', 'ok', 'The landing clearance was for One Two Seven Alpha Victor. Listening and doing nothing was right.'); st.trap = null; }
    // background calls that make the frequencies busy
    if (!st.tgDone && st.power && st.com.act === KHZ.GND && !st.called.gnd && w.running) { st.tgDone = true; say(KHZ.GND, 'tg_call', { delay: 2.5 }); say(KHZ.GND, 'g_tg', { gap: 1.0 }); say(KHZ.GND, 'tg_rb', { gap: 0.5 }); }
    if (!st.keDone && st.power && st.com.act === KHZ.TWR && st.clr.taxi && w.onGround) { st.keDone = true; say(KHZ.TWR, 't_ke', { delay: 2 }); say(KHZ.TWR, 'ke_rb', { gap: 0.5 }); }
    // Ground clears you across 27 once you are stopped at its hold line on Charlie (the hold short was read back or not)
    if (variant === 'th' && st.clr.taxi && !st.clr.cross && w.onGround && w.gs < 1.5 && Math.abs(w.x + 470) < 12 && w.y > 1036 && w.y < 1075) { st.holdWait = (st.holdWait || 0) + dt; if (st.holdWait > 4 && st.pending == null) issueCross(); } else st.holdWait = 0;
    // Tower clears you for takeoff once One Two Seven Alpha Victor is off the runway (or gone around) and you are at the hold line
    const ak = st.ak;
    if (st.clr.hold36 && !st.clr.tko && (ak.phase === 'clear' || ak.phase === 'gone' || (ak.phase === 'ga' && ak.z > 120)) && (st.pending == null || /^hold36/.test(st.pending)) && !st.tkoAsked && !onAir(KHZ.TWR)) {
      if (st.pending) { mark('hold36-rb', 'wrong', 'You never read back the hold short instruction for runway three six.'); st.pending = null; }
      st.tkoAsked = true; say(KHZ.TWR, 't_tko', { delay: 2, onEnd: (tx) => { st.clr.tko = { issued: st.t, ok: false, heardFull: tx.heard }; st.pending = 'tko'; } });
    }
    // the landing clearance on downwind (left traffic, runway 36)
    if (!w.onGround && !st.clr.land && st.called.twr && w.x < -700 && w.y < 300 && Math.abs(((w.hdg - 180 + 540) % 360) - 180) < 30 && st.pending == null) {
      st.clr.land = { issued: st.t, ok: false, heardFull: true, pend: true };
      say(KHZ.TWR, 't_land', { onEnd: (tx) => { st.clr.land.heardFull = tx.heard; st.pending = 'land'; } });
    }
    // a clearance you never read back: once you are rolling with it, Ground asks for the hold short (or notes the silence)
    if (st.pending === 'taxi' && st.clr.taxi && st.t - st.clr.taxi.issued > 8 && w.gs > 2 && !st.noRb && !st.decisions['taxi-rb']) {
      st.noRb = true; mark('taxi-rb', 'wrong', 'You started to taxi without reading back the clearance (AIM 4-3-18: read back the runway and every hold short).');
      if (variant === 'th') { st.pending = 'taxihold'; say(KHZ.GND, 'g_readhold'); }
    }
    // where the airplane is: moving off the ramp without a clearance, and every hold line it crosses
    if (w.onGround && !st.clr.taxi && !st.movedWithout && w.where && w.where.kind === 'taxiway') {
      st.movedWithout = true; ev('ground', 'You taxied onto a taxiway without a taxi clearance.');
      if (st.power && st.com.act === KHZ.GND) say(KHZ.GND, 'g_holdpos', { delay: 0.5 });
    }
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
  function crossedHold(h) {
    const cl = st.clr, key = h.rwy + '@' + h.twy, at = h.twy.length === 1 ? 'taxiway ' + h.twy : h.twy;
    let ok = false, why = '';
    if (h.rwy === '9/27') { ok = !!(cl.cross && h.twy === 'C'); if (ok && !cl.cross.ok) { ok = false; why = 'before reading back the crossing clearance correctly'; } }
    else if (h.rwy === '18/36') { ok = !!(cl.tko && h.twy === 'A1'); if (ok && !cl.tko.ok) { ok = false; why = 'before reading back the takeoff clearance correctly'; } }
    st.events.push({ t: +st.t.toFixed(1), kind: 'hold', text: `${ok ? 'Crossed' : 'CROSSED'} the hold line for runway ${h.rwy} at ${at}${ok ? ' with a clearance' : why ? ' ' + why : ' without a clearance'}.`, ok });
    if (ok) { emit('hold', { h, ok }); return; }
    if (st.incursion[key]) return; st.incursion[key] = true;
    const issued = h.rwy === '9/27' ? cl.cross : cl.tko;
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
  // a start in the middle of things (the flying starts): what has already been said
  function preset(o) {
    if (o.com) Object.assign(st.com, o.com);
    if (o.cleared === 'tko') { st.atis.heard = true; st.called = { gnd: true, twr: true }; st.clr.taxi = { issued: 0, ok: true, heardFull: true }; st.clr.hold36 = { issued: 0, ok: true }; st.clr.tko = { issued: 0, ok: true, heardFull: true }; st.tgDone = st.keDone = true; st.ak.phase = 'gone'; st.tkoAsked = true; }
    if (o.cleared === 'land') { preset({ cleared: 'tko' }); st.clr.land = { issued: 0, ok: true, heardFull: true }; }
  }
  return { st, tick, choose, choices: choicesNow, flip, setSby, tune, preset, on: (f) => { subs.add(f); return () => subs.delete(f); }, air, onAir, audible, L, WHO };
}

// the hold lines a pilot may not cross without a clearance (from the airport file): side = where you wait
import AIRPORTS from '../ap/airports.json';
const HOLDS = AIRPORTS.KXYZ.holds.map((h) => ({ rwy: h.rwy, twy: h.twy, x: h.x, y: h.y, side: h.hold }));
export { HOLDS };

// which clearance each controller line gives or restates in full
const CLR_OF = { g_taxi_main: 'taxi', g_taxi_main_atis: 'taxi', g_taxi_th: 'taxi', g_taxi_th_atis: 'taxi', g_neg_main: 'taxi', g_neg_th: 'taxi', g_cross: 'cross', g_neg_cross: 'cross', t_hold36: 'hold36', t_tko: 'tko', t_neg_tko: 'tko', t_land: 'land', t_neg_land: 'land' };
function words(t) { return t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean); }
function mulberry(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
