// Activity 9: recover when something is unclear. Do not move on a guess: hold your position and ask.
import { tbl, q, roundPath } from './util.js';
import { LINES } from './script.js';
import { T, PCS } from './lines2.js';

const HOLD_A = { x: -120, y: 958, hdg: 0 }, HOLD_C = { x: -470, y: 958, hdg: 0 }, A5 = { x: -42, y: 1516, hdg: 90 };
const C_X = roundPath([[-470, 958], [-470, 1120]]);
const WAYS = tbl([['You did not catch all of it', '“Say again.” The controller repeats it.'], ['You heard it, but are not sure it was for you', '“Verify clearance for (your full call sign).”'], ['Nobody answers your call', 'Check your radios before you call again: the frequency, which radio the microphone is on, the volume.'], ['You are not sure where you are', 'Stop. Tell the controller, and ask for “progressive taxi”: directions one step at a time.']], ['What happened', 'The way out']);

export default {
  id: 'unclear', title: 'Recover when something is unclear', where: 'Aviationary Field',
  blurb: 'A half-heard clearance, a call sign like yours, silence after your call, a wrong turn: what to do next.',
  keep: ['<b>Never move on a guess.</b> If you are not sure a clearance was yours, or what it said, stay where you are and ask.',
    '<b>“Say again”</b> gets it repeated. <b>“Verify clearance for (your call sign)”</b> settles who it was for.',
    'A call sign close to yours is a trap. Check <b>the call sign, the place and the runway</b> against what you expected.',
    '<b>No answer?</b> Check the frequency, the MIC selector and the volume before you transmit again.',
    '<b>Lost on the airport?</b> Stop, say so, and ask for progressive taxi.'],
  src: '14 CFR 91.123(a) (request clarification when uncertain of a clearance); AIM 4-2-4 (similar call signs, “verify clearance for”), 4-3-18 (clarify any clearance not understood, progressive taxi), 4-2-1 and 4-2-2 (radio technique); Pilot/Controller Glossary (SAY AGAIN, VERIFY, PROGRESSIVE TAXI). The airport is fictional.',
  parts: [
    { k: 'look', done: 'You saw a clearance for a similar call sign handled the safe way, and the four standard ways out.', async run(L) {
      const { c, S, dg } = L; L.pose(HOLD_A); S.setOther('n127', { ...HOLD_C, spin: true }); dg.setOther(HOLD_C); c.tab('diagram'); dg.zoom({ x: -300, y: 960 }, 0.8);
      await L.info('When something does not add up', `<p>Sooner or later a transmission is cut off, a call sign sounds like yours, or nobody answers. Each of these has a standard way out, and one rule stands behind them all:</p><p class="do">Do not move on a guess. Stay where you are, and ask.</p><p>You are holding short of runway 9-27 on Alpha. Another Cessna, N127AV, is holding on Charlie, off to your left. Listen to Ground.</p>`, 'Listen');
      c.tab('radio'); L.say('Listen…', '<p>Ground is talking.</p>'); await L.hear(LINES.g3);
      await L.info('Three checks', `${q(LINES.g3)}<p>Before you act on any clearance, check it three ways:</p>${tbl([['The call sign', 'One <b>Two Seven</b> Alpha Victor. Yours is One <b>Seven Two</b> Alpha Victor.'], ['The place', '“At Charlie”. You are on Alpha.'], ['Does it fit?', 'You were expecting a crossing clearance, which is exactly why this one is easy to take by mistake.']])}<p>Two of the three do not match, so it is not yours. And if any doubt were left, you would ask, in standard words.</p>`, 'Ask');
      L.say('Asking Ground', '<p>Your question, and Ground\'s answer.</p>'); await L.me(T.mVerify); await L.hear(LINES.gVerify); await L.hear(LINES.o3);
      dg.setOther(null); L.bg(L.moveOther('n127', C_X, 0, C_X.L, 6, { spin: true })); c.setView('shot', { p: [-410, 905, 26], t: [-470, 995, 0], hfov: 46 }); c.setMarks([{ x: -470, y: 1000, z: 9, text: 'N127AV, cleared to cross' }]);
      await L.info('The answer', `${q(LINES.gVerify)}<p>Ground answered at once. The view is now outside, at taxiway Charlie on your left: the other Cessna is crossing the runway there, as it was cleared to. Asking cost five seconds. Guessing wrong would have put two airplanes on a runway together.</p>`, 'The four ways out');
      c.setView('seat'); c.setMarks([]); S.look(0, -4); dg.zoom(null);
      await L.info('Four ways out', WAYS, 'Finish');
    } },
    { k: 'try', lead: 'A transmission cut off by static, then a call that nobody answers. You sort out each one, with help.', done: 'You asked for a repeat without moving, and found why Tower could not hear you.', async run(L) {
      const { c, S, dg, radio } = L;
      L.sub('Case 1 of 2'); L.pose(HOLD_A); S.setOther('n127', { ...HOLD_C, spin: true });
      await L.info('Holding short', '<p>You are holding short of runway 9-27 on Alpha again, waiting for your crossing clearance. Listen.</p>', 'Listen');
      L.say('Listen…', '<p>Ground is talking.</p>'); await L.hear(T.gClip);
      await L.ask('What do you do?', '<p>Static covered the start and the end. All you caught was:</p><p class="quote">▒▒▒ “…Alpha Victor, cross runway two seven at…” ▒▒▒</p>', [['Cross: “Alpha Victor” is me, and I was expecting it', 'Two airplanes on this frequency end in “Alpha Victor”, and you did not hear which taxiway. You would be crossing a runway on a guess.'], ['Stay here and ask Ground to say again', 'Right. You missed the call sign and the place, so you do not move, and you ask.'], ['Stay here and say nothing', 'Staying is right. But if the clearance was yours, Ground is waiting for your readback. Ask, and you will know.']], 1, { then: async () => { await L.me(T.mSayAgainG); await L.hear(LINES.gVerify); } });
      L.sub('Case 2 of 2'); S.setOther('n127', null); L.pose(A5); dg.zoom({ x: -80, y: 1400 }, 0.6);
      radio.preset({ com1: { act: 118300, sby: 121700 }, com2: { act: 122950, sby: 121500 }, rx: { com1: true, com2: false }, mic: 'com2' });
      c.show({ stepHtml: L.stepHtml(), title: 'Ready for takeoff', html: `<p>Later, you are holding short of runway 18 on A5, ready to go. Tower is on 118.3. Make your call:</p>${q(T.mReady)}`, buttons: [{ id: 'tx', t: '🎙 Transmit', primary: true }] });
      L.tally.n++; L.Q({ kind: 'tx', need: { mic: 118300 } });
      for (let tries = 0; ; tries++) {
        await c.wait(); const f = radio.micFreq(); await radio.talk({ ...T.mReady, freq: f });
        if (f === 118300) { if (!tries) L.tally.ok++; break; }
        c.fb('Listening for an answer…', 'hint'); await c.sleep(2400);
        c.fb(tries < 1 ? 'Silence. Nobody answered. Do not just call again: find out why first. Look at the Radio tab: which radio is your microphone on, and what is its active frequency?' : `Still silence. Under MIC, the audio panel shows ${radio.R.mic.toUpperCase()}, and ${radio.R.mic.toUpperCase()} has ${c.fmt(f)} in its active window (${radio.stationOf(f) || 'nothing here'}). Tower is 118.30. Switch MIC to the radio that has it, then transmit again.`, 'no');
      }
      L.say('Tower answers', '<p>Now Tower can hear you.</p>'); await L.hear(T.tHoldShort);
      await L.ask('Tower answered', `${q(T.tHoldShort)}<p>What do you say?</p>`, [['“Holding short of runway one eight, Cessna One Seven Two Alpha Victor.”', 'Right. A hold-short instruction is always read back, with your call sign.'], ['“Roger.”', 'A hold-short instruction must be read back in words, so Tower knows you have it.'], ['“Ready for takeoff, Cessna One Seven Two Alpha Victor.”', 'Tower heard that already, and answered: hold short. Read the instruction back.']], 0, { then: () => L.me(T.mRbHold18) });
      await L.info('Why nobody answered', `<p>Your microphone was switched to COM2, and COM2 was on 122.95, so your first call went out where Tower does not listen. You could hear Tower all along, on COM1, which is why nothing seemed wrong.</p><p>When a call gets no answer, check three things before you transmit again: <b>the frequency, the MIC selector, the volume</b>.</p>`, 'Finish'); dg.zoom(null);
    } },
    { k: 'own', lead: 'Two new situations. One answer each, then the explanation.', done: 'You stopped and asked for directions, and you refused to guess the missing half of a clearance.', async run(L) {
      const { c, S, dg, radio } = L;
      L.sub('Case 1 of 2'); L.pose({ x: -470, y: 760, hdg: 180 }); dg.showYou(false);
      await L.ask('Not sure where you are', '<p>You landed at Aviationary Field for the first time, and Ground gave you a route to the main ramp. You crossed a runway a little while ago. Now the taxiway bends ahead, you see no sign, and you are no longer sure which taxiway you are on or which way the ramp is.</p><p>What do you do?</p>', [['Keep taxiing and work it out on the way', 'Taxiing while lost is how airplanes end up on runways. Stop first.'], ['Stop here, tell Ground, and ask for directions', 'Stopped on a taxiway you are in nobody\'s way, and Ground can see where you are or ask. Controllers would much rather give directions than sort out a wrong turn.'], ['Turn around and go back the way you came', 'Back the way you came is the runway you crossed. Stop where you are and ask.']], 1);
      c.tab('radio');
      await L.compose('Ask Ground', 'Tell Ground where you are, as well as you can, and ask for step-by-step directions.', PCS.prog, async (ids) => {
        if (!ids.has('ground')) return { why: 'Begin with who you are calling.' };
        if (!ids.has('cs')) return { why: 'Say who you are: your call sign.', reply: LINES.gWho };
        if (ids.has('ready')) return { why: 'You are already taxiing. What you need now is directions.' };
        if (!ids.has('prog')) return { why: 'Ground does not yet know what you need. The standard request is “progressive taxi”: directions one step at a time.' };
        if (!ids.has('pos')) return { why: 'Ground asked where you are. Say what you know: on Charlie, south of runway two seven.', reply: T.gSayPos2 };
        return null;
      }, { freq: 121700, freqName: 'Ground' });
      L.say('Ground answers', '<p>Listen…</p>'); await L.hear(T.gProg); dg.showYou(true); c.tab('diagram');
      await L.info('Step by step', `${q(T.gProg)}<p>Ground now takes you to the ramp one instruction at a time, and the diagram shows where you were all along. Nobody is annoyed. A pilot who stops and asks is doing exactly what the rules expect.</p>`);
      L.sub('Case 2 of 2'); L.pose(A5); c.tab('radio'); radio.preset({ com1: { act: 118300, sby: 121700 }, com2: { act: 125650, sby: 121500 }, rx: { com1: true, com2: false }, mic: 'com1' });
      L.say('At the runway', '<p>Another day. You are holding short of runway 18 on A5 and you have told Tower you are ready. Listen.</p>'); await L.hear(T.tClip);
      await L.ask('What do you do?', '<p>Another pilot transmitted at the same moment. What you caught was:</p><p class="quote">▒▒▒ “…Seven Two Alpha Victor, runway one eight, ” ▒▒▒</p>', [['Take off: my call sign, my runway, and I asked for takeoff', 'You heard who and where, but not WHAT. The missing words could be “cleared for takeoff”, “line up and wait” or “hold short”.'], ['Line up on the runway and wait', 'That is still a guess at the missing words, and it puts you on a runway.'], ['Stay behind the hold line and ask Tower to say again', 'The call sign and the runway were yours, but the instruction itself was lost, so you do not move.']], 2, { then: async () => { await L.me(T.mSayAgainT); await L.hear(T.tLuaw); } });
      await L.ask('Now you have all of it', `${q(T.tLuaw)}<p>What may you do?</p>`, [['Take off', '“Line up and wait” is not a takeoff clearance. If you had guessed “cleared for takeoff” a moment ago, you would have taken off without one.'], ['Taxi onto runway 18, line up, and wait', 'Now you know what was said. You enter the runway, line up, and wait for “cleared for takeoff”.'], ['Stay behind the hold line', 'You have been told to line up now: enter the runway and wait on the centreline.']], 1);
    } },
  ],
};
