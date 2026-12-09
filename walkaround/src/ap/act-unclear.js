// Activity 9: recover when something is unclear. Do not move on a guess: hold your position and ask.
import { tbl, q, roundPath } from './util.js';
import { LINES } from './script.js';
import { T, PCS } from './lines2.js';

const HOLD_A = { x: -120, y: 958, hdg: 0 }, HOLD_C = { x: -470, y: 958, hdg: 0 }, A5 = { x: -42, y: 1516, hdg: 90 };
const C_X = roundPath([[-470, 958], [-470, 1120]]);
const WAYS = tbl([['You missed part of a call', 'Ask: “Say again.” The controller repeats the call.'], ['You are not sure a call was for you', 'Ask: “Verify clearance for (your full call sign).” The controller tells you who it was for.'], ['Nobody answers your call', 'Before you call again, check your radios: the frequency, the MIC selector, and the volume.'], ['You are not sure where you are', 'Stop. Tell the controller, and ask for “progressive taxi”: directions one step at a time.']], ['What happened', 'The way out']);

export default {
  id: 'unclear', title: 'Recover when something is unclear', where: 'Aviationary Field',
  blurb: 'What to do when you half-hear a clearance, hear a call sign like yours, get no answer, or lose your way.',
  keep: ['<b>Never move on a guess.</b> If you are not sure a clearance was yours, or what it said, stay where you are and ask.',
    '<b>“Say again”</b> gets a call repeated. <b>“Verify clearance for (your full call sign)”</b> tells you who it was for.',
    'A call sign close to yours is a trap. Check <b>the call sign, the place and the runway</b> against what you expected.',
    '<b>No answer?</b> Check the frequency, the MIC selector and the volume before you transmit again.',
    '<b>Lost on the airport?</b> Stop, tell Ground, and ask for “progressive taxi”: directions one step at a time.'],
  src: '14 CFR 91.123(a) (request clarification when uncertain of a clearance); AIM 4-2-4 (similar call signs, “verify clearance for”), 4-3-18 (clarify any clearance not understood, progressive taxi), 4-2-1 and 4-2-2 (radio technique); Pilot/Controller Glossary (SAY AGAIN, VERIFY, PROGRESSIVE TAXI). The airport is fictional.',
  parts: [
    { k: 'look', done: 'You saw the safe way to handle a clearance for a call sign like yours, and the four standard ways out.', async run(L) {
      const { c, S, dg } = L; L.pose(HOLD_A); S.setOther('n127', { ...HOLD_C, spin: true }); dg.setOther(HOLD_C); c.tab('diagram'); dg.zoom({ x: -300, y: 960 }, 0.8);
      await L.info('When something does not add up', `<p>Sometimes a call is cut off, a call sign sounds like yours, or nobody answers. Each problem has a standard way out. One rule covers them all:</p><p><b>Do not move on a guess. Stay where you are, and ask.</b></p><p>You are Cessna N172AV, holding short of runway 9-27 on taxiway Alpha. Holding short means you are stopped at the marked line just before the runway. Another Cessna, N127AV, is holding short on taxiway Charlie, to your left (see the Diagram tab). Listen to Ground.</p>`, 'Listen');
      c.tab('radio'); L.say('Listen…', '<p>Ground is talking.</p>'); await L.hear(LINES.g3);
      await L.info('Three checks', `<p>Ground said:</p>${q(LINES.g3)}<p>Before you act on any clearance, check three things:</p>${tbl([['The call sign', 'It said One <b>Two Seven</b> Alpha Victor. You are One <b>Seven Two</b> Alpha Victor.'], ['The place', 'It said “at Charlie”. You are on Alpha.'], ['What you expected', 'You are waiting for a crossing clearance. That is exactly why this one is easy to take by mistake.']])}<p>Two of the three do not match, so this clearance is not yours. If any doubt is left, ask Ground in standard words. Press Ask to hear how.</p>`, 'Ask');
      L.say('Asking Ground', '<p>You ask Ground who the clearance was for. Then listen to the answer.</p>'); await L.me(T.mVerify); await L.hear(LINES.gVerify); await L.hear(LINES.o3);
      dg.setOther(null); L.bg(L.moveOther('n127', C_X, 0, C_X.L, 6, { spin: true })); c.setView('shot', { p: [-410, 905, 26], t: [-470, 995, 0], hfov: 46 }); c.setMarks([{ x: -470, y: 1000, z: 9, text: 'N127AV, cleared to cross' }]);
      await L.info('The answer', `${q(LINES.gVerify)}<p>Ground answered at once: the clearance was for N127AV, and you keep holding short. The view now shows taxiway Charlie, to your left. The other Cessna is crossing the runway there, as it was cleared to.</p><p>Asking took five seconds. A wrong guess would have put two airplanes on the runway at once.</p>`, 'The four ways out');
      c.setView('seat'); c.setMarks([]); S.look(0, -4); dg.zoom(null);
      await L.info('Four ways out', `<p>Four common problems, and the standard way out of each:</p>${WAYS}`, 'Finish');
    } },
    { k: 'try', lead: 'Two problems: a call cut off by static, then a call of yours that nobody answers. You solve each one, with hints.', done: 'You asked for a repeat without moving, and found why Tower could not hear you.', async run(L) {
      const { c, S, dg, radio } = L;
      L.sub('Case 1 of 2'); L.pose(HOLD_A); S.setOther('n127', { ...HOLD_C, spin: true });
      await L.info('Holding short', '<p>You are holding short of runway 9-27 on taxiway Alpha again. You are waiting for Ground to clear you to cross. Listen.</p>', 'Listen');
      L.say('Listen…', '<p>Ground is talking.</p>'); await L.hear(T.gClip);
      await L.ask('A call cut off', '<p>Static covered the start and the end of Ground’s call. All you heard was:</p><p class="quote">▒▒▒ “…Alpha Victor, cross runway two seven at…” ▒▒▒</p><p class="do">What do you do now?</p>', [['Cross the runway, since you expected this call', 'Two airplanes on this frequency end in “Alpha Victor”, and you did not hear which taxiway. You would be crossing a runway on a guess.'], ['Stay here and ask Ground to “say again”', 'You missed the full call sign and the place. So you stay where you are, and you ask.'], ['Stay here and say nothing', 'Staying put is good. But if the call was for you, Ground is waiting for your readback, and your silence leaves you both guessing.']], 1, { then: async () => { await L.me(T.mSayAgainG); await L.hear(LINES.gVerify); } });
      L.sub('Case 2 of 2'); S.setOther('n127', null); L.pose(A5); dg.zoom({ x: -80, y: 1400 }, 0.6);
      radio.preset({ com1: { act: 118300, sby: 121700 }, com2: { act: 122950, sby: 121500 }, rx: { com1: true, com2: false }, mic: 'com2' });
      c.show({ stepHtml: L.stepHtml(), title: 'Ready for takeoff', html: `<p>Later, you are holding short of runway 18 at taxiway A5, ready to take off. Tower is on 118.3.</p><p class="do">Press Transmit to make this call to Tower:</p>${q(T.mReady)}`, buttons: [{ id: 'tx', t: '🎙 Transmit', primary: true }] });
      L.tally.n++; L.Q({ kind: 'tx', need: { mic: 118300 } });
      for (let tries = 0; ; tries++) {
        await c.wait(); const f = radio.micFreq(); await radio.talk({ ...T.mReady, freq: f });
        if (f === 118300) { if (!tries) L.tally.ok++; break; }
        c.fb('Listening for an answer…', 'hint'); await c.sleep(2400);
        c.fb(tries < 1 ? 'Silence: nobody answered. Do not just call again. First find out why. In the Radio tab, which radio does MIC select, and what is in its ACTIVE window?' : `Still silence. On the audio panel, MIC is set to ${radio.R.mic.toUpperCase()}, and ${radio.R.mic.toUpperCase()} has ${c.fmt(f)} in its ACTIVE window (${radio.stationOf(f) || 'nothing here'}). Tower is 118.3. Set MIC to the radio that has 118.3 in its ACTIVE window, then press Transmit again.`, 'no');
      }
      L.say('Tower answers', '<p>Now your call reaches Tower. Listen to the answer.</p>'); await L.hear(T.tHoldShort);
      await L.ask('Your reply to Tower', `<p>Tower answered your call:</p>${q(T.tHoldShort)}<p class="do">What do you say back to Tower?</p>`, [['“Holding short of runway one eight, Cessna One Seven Two Alpha Victor.”', 'A hold-short instruction must always be read back, with your call sign.'], ['“Roger, Cessna One Seven Two Alpha Victor.”', '“Roger” only says you received the call. A hold-short instruction must be read back, so Tower knows you will stop.'], ['“Ready for takeoff, Cessna One Seven Two Alpha Victor.”', 'Tower already heard that you are ready, and answered “hold short”. Now Tower needs to hear that you got the instruction.']], 0, { then: () => L.me(T.mRbHold18) });
      await L.info('Why nobody answered', `<p>MIC was set to COM2, and COM2 was on 122.95. So your first call went out where Tower does not listen. You could hear Tower all along on COM1, which is why nothing seemed wrong.</p><p>When a call gets no answer, check three things before you transmit again: <b>the frequency, the MIC selector, the volume</b>.</p>`, 'Finish'); dg.zoom(null);
    } },
    { k: 'own', lead: 'Two new situations. You get one try at each question, then the explanation.', done: 'You stopped and asked for directions, and you refused to guess the missing half of a clearance.', async run(L) {
      const { c, S, dg, radio } = L;
      L.sub('Case 1 of 2'); L.pose({ x: -470, y: 760, hdg: 180 }); dg.showYou(false);
      await L.ask('Lost on a taxiway', '<p>You have just landed at Aviationary Field for the first time. Ground gave you a route to the main ramp, and a while ago you crossed runway 9-27 on taxiway Charlie. Now the taxiway bends ahead, you see no sign, and you are no longer sure which taxiway you are on or which way the ramp is.</p><p class="do">What do you do now?</p>', [['Keep taxiing and work it out on the way', 'Taxiing while lost is how airplanes end up on runways. Stop first.'], ['Stop, tell Ground, and ask for directions', 'Stopped on a taxiway, you are in nobody’s way, and Ground can see where you are or ask you. Controllers would much rather give directions than sort out a wrong turn.'], ['Turn around and go back the way you came', 'The way back leads to the runway you crossed, and you are still lost. Stop where you are first.']], 1);
      c.tab('radio');
      await L.compose('Ask Ground', 'Call Ground, because you need directions. Say who you are calling, who you are, and where you are (as well as you can tell). Then ask for directions one step at a time.', PCS.prog, async (ids) => {
        if (!ids.has('ground')) return { why: 'Begin with who you are calling.' };
        if (!ids.has('cs')) return { why: 'Say who you are: your call sign.', reply: LINES.gWho };
        if (ids.has('ready')) return { why: 'You already have a taxi clearance. What you need now is directions.' };
        if (!ids.has('prog')) return { why: 'Ground does not yet know what you need. The standard request is “progressive taxi”: directions one step at a time.' };
        if (!ids.has('pos')) return { why: 'Ground asked where you are. Say what you know: on Charlie, south of runway two seven.', reply: T.gSayPos2 };
        return null;
      }, { freq: 121700, freqName: 'Ground' });
      L.say('Ground answers', '<p>Listen…</p>'); await L.hear(T.gProg); dg.showYou(true); c.tab('diagram');
      await L.info('Step by step', `${q(T.gProg)}<p>Ground now takes you to the ramp one instruction at a time. The Diagram tab shows where you were all along. Nobody is annoyed: a pilot who stops and asks is doing exactly what the rules expect.</p>`);
      L.sub('Case 2 of 2'); L.pose(A5); c.tab('radio'); radio.preset({ com1: { act: 118300, sby: 121700 }, com2: { act: 125650, sby: 121500 }, rx: { com1: true, com2: false }, mic: 'com1' });
      L.say('At the runway', '<p>Another day. You are holding short of runway 18 at taxiway A5. You have told Tower you are ready for takeoff. Listen.</p>'); await L.hear(T.tClip);
      await L.ask('A blocked call', '<p>Tower answered, but another pilot transmitted at the same moment. All you heard was:</p><p class="quote">▒▒▒ “…Seven Two Alpha Victor, runway one eight…” ▒▒▒</p><p class="do">What do you do now?</p>', [['Take off: the call sign and runway were yours', 'You heard who and where, but not what to do. The missing words could be “cleared for takeoff”, “line up and wait” or “hold short”.'], ['Line up on the runway and wait there', 'That is still a guess at the missing words, and it puts you on a runway.'], ['Stay here and ask Tower to “say again”', 'The call sign and the runway were yours, but the instruction itself was lost. So you do not move, and you ask.']], 2, { then: async () => { await L.me(T.mSayAgainT); await L.hear(T.tLuaw); } });
      await L.ask('The full instruction', `<p>Tower said it again, and this time you heard all of it:</p>${q(T.tLuaw)}<p class="do">What does Tower tell you to do now?</p>`, [['Take off from runway 18', '“Line up and wait” is not a takeoff clearance. If you had guessed “cleared for takeoff” a moment ago, you would have taken off without one.'], ['Line up on runway 18 and wait', '“Line up and wait” means: taxi onto the runway, line up on the centreline, and wait there for “cleared for takeoff”.'], ['Stay behind the hold line', 'Tower has now told you to line up, so you enter the runway and wait on the centreline.']], 1);
    } },
  ],
};
