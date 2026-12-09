// Activity 4: hear a clearance and trace it. Where you are going, which taxiways, and where you must stop.
import { parked, q } from './util.js';
import { LINES, ME } from './script.js';
import { T, PCS } from './lines2.js';

const HOLD_SIGN = { p: [-124, 942, 4.0], t: [-129, 961, 0.4], hfov: 56 };
const G_EX = ['stub380', 'A:380-520', 'A:520-640', 'A:640-962'], STOP_A = 'hold:A:9/27:S';
const R1 = ['C:1038-end', 'C:962-1038', 'C:bend-962', 'C:A-bend', 'A:520-640', 'stub520'], R2 = ['C:1038-end', 'C:962-1038', 'C:bend-962', 'C:A-bend', 'A:520-640', 'A:380-520', 'stub380'], R0 = ['C:1038-end'], STOP_C = 'hold:C:9/27:N';

export default {
  id: 'clearance', title: 'Hear a clearance and trace it', where: 'Aviationary Field',
  blurb: 'Turn the controller\'s words into a route on the diagram, with the place where you must stop.',
  keep: ['A taxi clearance has three parts: <b>where you are going, which taxiways, where you must stop</b>.',
    'Check the <b>call sign</b> first. If it is not yours, none of it is yours.',
    'Find the route and the stop <b>on the diagram before you move</b>.',
    'Read back the <b>runway</b> and every <b>hold short</b>, and end with your call sign. “Roger” is not a readback.',
    'Did not catch it? <b>“Say again.”</b> A new clearance replaces the old one: listen for what changed.'],
  src: 'AIM 4-3-18 (taxiing: readback of runway assignment and hold-short instructions), 4-2-3 and 4-2-4 (contact and call signs), Pilot/Controller Glossary (SAY AGAIN, READ BACK); FAA Order JO 7110.65 3-7-1 and 3-7-2 (taxi phraseology). The airport is fictional.',
  parts: [
    { k: 'look', done: 'You saw one clearance heard, written down, tied to the diagram and read back.', async run(L) {
      const { c, S, dg } = L; parked(S); L.pose({ x: -195, y: 315, hdg: 90 });
      await L.info('A route with an end', `<p>A taxi clearance tells you three things: <b>where you are going</b>, <b>which taxiways to use</b>, and <b>where you must stop</b>.</p><p>You are at spot 6 and have called Ground with information Kilo. Listen to the answer once, the way you would hear it in the airplane.</p>`, 'Listen');
      L.say('Listen…', '<p>The words appear under the 3D view as they are spoken, and they stay in the Transcript tab.</p>'); await L.hear(LINES.g2);
      await L.info('Write it down as you hear it', `${q(LINES.g2)}<p>Pilots jot a clearance down in a few marks while it is spoken, then read it back from the note:</p><p class="note">18 &nbsp;·&nbsp; A &nbsp;·&nbsp; <u>HS 27</u></p><p>Runway 18. Via Alpha. Hold short of runway 27. The stop is underlined because it is the part you must not miss.</p>`, 'Find each part');
      c.tab('diagram');
      await L.phrases('Each phrase is a place', '<p>Now tie each phrase to the airport.</p>', LINES.g2, {
        cs: { tip: 'First: is it for you? Cessna One Seven Two Alpha Victor is your call sign. If the call sign is not yours, nothing after it is yours either.' },
        rwy: { tip: 'Where you are going: runway 18. A runway is named for the direction you use it in, so runway 18 begins at the NORTH end. That end is pulsing on the diagram. These words do not allow you onto the runway.', go: () => { c.tab('diagram'); c.setView('seat'); dg.highlight(0, 1524); } },
        route: { tip: 'Which taxiways: Alpha. From the ramp exit you turn north on Alpha. The route is drawn in blue on the diagram.', go: () => { c.tab('diagram'); c.setView('seat'); dg.highlight(null); dg.showRoute(G_EX, null); } },
        hold: { tip: 'Where you must stop: before runway 9-27, which Alpha crosses on the way. The bar is pulsing on the diagram, and the 3D view shows the place itself: the red sign and the four yellow lines.', go: () => { c.tab('diagram'); dg.showRoute(G_EX, STOP_A); dg.highlight(-120, 962); c.setView('shot', HOLD_SIGN); } },
      });
      c.setView('seat'); dg.highlight(null); c.tab('radio');
      L.say('The readback', '<p>Now the readback, as you would say it.</p>');
      await L.meText('Runway one eight, taxi via Alpha, hold short of runway two seven, Cessna One Seven Two Alpha Victor', ['Runway one eight', 'taxi via Alpha', 'hold short of runway two seven', ME.cs]);
      await L.info('The readback', `<p class="quote">“Runway one eight, taxi via Alpha, hold short of runway two seven, Cessna One Seven Two Alpha Victor.”</p><p>The controller listens for two things above all: the <b>runway</b>, and every instruction to <b>hold short</b>. You end with your call sign, so the controller knows who read it back.</p><p>A correct readback gets no reply. Silence means “that is right”.</p>`, 'Finish');
    } },
    { k: 'try', lead: 'A clearance from the T-hangars. You trace it and read it back, with help.', done: 'You traced a two-taxiway route, found the bar on the right side of the runway, and read it back.', async run(L) {
      const { c, dg } = L; L.pose({ x: -470, y: 1200, hdg: 180 }); let noRoute = false;
      await L.info('From the T-hangars', `<p>You are at the <b>T-hangars</b>, at the north end of taxiway Charlie, and you want to taxi to the main ramp. The page makes your request. You deal with the answer.</p>`, 'Call Ground');
      L.say('Listen…', '<p>Your request, then Ground\'s answer.</p>'); await L.me(T.mReqRamp); await L.hear(T.gT1);
      const again = async () => { await L.me(T.mSayAgainG); await L.hear(T.gT1); };
      await L.trace('Trace the clearance', q(T.gT1), { good: [R1, R2, R0], stop: STOP_C, starts: { 'C:1038-end': 'b' }, startWhy: 'Start at your airplane: the first piece is Charlie, leaving the T-hangars.',
        right: 'Charlie south, round the bend to Alpha, Alpha south to the ramp; and the stop is the bar on Charlie NORTH of runway 9-27, the first one you meet.',
        why: (rt, st) => {
          if (!rt.length) return 'Start with the piece of Charlie that leaves the T-hangars.';
          if (rt.some((id) => /^A:(640|962|1038|1180|1516)/.test(id) || /^A\d$/.test(id))) return 'That takes you north on Alpha or onto a runway connector. “Via Charlie, Alpha” to the main ramp means Charlie first, then south on Alpha.';
          if (![R1, R2, R0].some((g) => g.join() === rt.join())) return 'Your route does not reach the main ramp yet. Follow Charlie south across the runway and round the bend to Alpha, then Alpha south to a ramp entrance. (You may also trace only as far as the bar where you must stop.)';
          if (!st) return 'The route is right. Now press the red bar where “hold short of runway two seven” makes you stop.';
          if (st === 'hold:C:9/27:S') return 'That bar is on the far side of the runway: to reach it you would already have crossed runway 27. Coming from the north, the bar you meet first is the one north of the runway.';
          return 'That bar is not on Charlie. Your route meets runway 9-27 on Charlie, coming from the north.';
        } }, { buttons: [{ id: 'again', t: 'Ask Ground to say again' }], onButton: again });
      c.tab('radio');
      await L.compose('Read it back', 'Read back what the controller needs to hear, and end with your call sign.', PCS.rbT1, async (ids) => {
        if (ids.has('csOther')) return { why: 'You used the other Cessna\'s call sign. Yours is One Seven Two Alpha Victor.', reply: T.gT1neg, again: 'Read it back again.' };
        if (ids.has('cross27')) return { why: 'You were not cleared to cross runway 27. You were told to hold short of it.', reply: T.gT1neg, again: 'Read it back again.' };
        if (ids.has('viaAC')) return { why: 'The route is Charlie first, then Alpha: the order you will taxi them.', reply: T.gT1neg, again: 'Read it back again.' };
        if (!ids.has('hold27')) return { why: ids.has('roger') || ids.has('wilco') ? '“Roger” and “Wilco” are not a readback. The controller must hear the hold-short instruction in your own words.' : 'You left out the hold-short instruction. The controller must hear it read back, every time.', reply: LINES.gReadHold, again: 'Read it back again.' };
        if (!ids.has('cs')) return { why: 'End with your call sign, so the controller knows who read it back.', again: 'Read it back again.' };
        noRoute = !ids.has('viaCA'); return null;
      }, { freq: 121700, freqName: 'Ground', top: q(T.gT1), extra: '<button data-x="again">Say again</button>', onExtra: async () => { await again(); return 'Ground repeated the clearance. Now read it back.'; } });
      await L.info('Readback correct', `<p>Ground stays quiet: a correct readback needs no answer.${noRoute ? ' You may leave the route out, but reading it back lets the controller catch a route you misheard.' : ''}</p><p>You may now taxi south on Charlie as far as the bar north of runway 9-27, and no further until Ground says “cross runway two seven”.</p>`, 'Finish');
    } },
    { k: 'own', lead: 'Ground changes your clearance while you taxi. No hints until you check.', done: 'You caught what changed in a new clearance, and what still applied.', async run(L) {
      const { c, dg } = L; L.pose({ x: -120, y: 450, hdg: 0 }); dg.showRoute(G_EX, STOP_A);
      await L.info('Ground calls again', `<p>You read back <i>“Runway one eight, taxi via Alpha, hold short of runway two seven”</i> and you are taxiing north on Alpha. The diagram shows that route.</p><p>Now Ground calls you again. A new clearance replaces the old one, so listen for what is different.</p>`, 'Listen');
      L.say('Listen…', '<p>Ground is calling.</p>'); await L.hear(T.gAmend);
      await L.ask('What changed?', `${q(T.gAmend)}<p>Compared with your first clearance, what is different?</p>`, [['Nothing. Ground repeated it.', 'Listen to the runway part again: “runway one eight <b>at Alpha Four</b>”.'], ['I will join runway 18 at Alpha Four, not at its end', 'The destination changed: from the end of runway 18 to the place where connector A4 meets it. You will take off from that intersection. Everything else is as before.'], ['I may now cross runway 27', 'The clearance still says “hold short of runway two seven”.'], ['I should turn off Alpha right away', 'A4 is north of runway 9-27. You must still stop before that runway first.']], 1);
      dg.clearRoute();
      await L.pickHold('Where do you stop first?', '<p>With the new clearance, where does your taxi end for now?</p>', STOP_A, (id) => (id === 'hold:A4:18/36:W' ? 'You cannot reach A4 without crossing runway 9-27, and the clearance says to hold short of it.' : id === 'hold:A:9/27:N' ? 'That bar is on the far side of runway 9-27: you would already have crossed.' : 'That bar is not where this clearance ends. Follow Alpha north from where you are: which runway do you meet first?'), { right: '“Hold short of runway two seven” still applies: the bar on Alpha, south of the runway.' });
      await L.pickHold('And after the crossing?', '<p>Later Ground says <i>“cross runway two seven”</i> and you go on. Where is your next stop?</p>', 'hold:A4:18/36:W', (id) => (id === 'hold:A5:18/36:W' ? 'A5 is at the end of the runway. Your clearance now says “at Alpha Four”.' : id === 'hold:A:9/27:N' ? 'That bar faces the other way: it stops traffic coming south toward runway 9-27. You pass it as you leave the runway.' : 'Not that one. “Runway one eight at Alpha Four” takes you along Alpha to connector A4.'), { right: 'The bar on A4. A taxi clearance to a runway never lets you onto that runway: you stop at its holding position and wait for Tower.' });
      c.tab('radio');
      await L.compose('Read back the new clearance', 'Read back the new clearance, and end with your call sign.', PCS.rbAmend, async (ids) => {
        if (ids.has('cross27')) return { why: 'You were not cleared to cross runway 27.', reply: T.gAmendNeg, again: 'Read it back again.' };
        if (ids.has('hold18') && !ids.has('hold27')) return { why: 'Ground said to hold short of runway two seven. You read back a different runway.', reply: T.gAmendNeg, again: 'Read it back again.' };
        if (!ids.has('hold27')) return { why: 'You left out the hold-short instruction.', reply: LINES.gReadHold, again: 'Read it back again.' };
        if (ids.has('hold18')) return { why: 'Read back what Ground said and no more. “Hold short of runway one eight” was not in the clearance.', reply: T.gAmendNeg, again: 'Read it back again.' };
        if (!ids.has('rwyA4')) return { why: ids.has('rwy18') ? 'Read back the whole runway assignment: “runway one eight at Alpha Four”. The intersection is the part that changed.' : 'Read back the runway assignment: “runway one eight at Alpha Four”.', again: 'Read it back again.' };
        if (!ids.has('cs')) return { why: 'End with your call sign.', again: 'Read it back again.' };
        return null;
      }, { freq: 121700, freqName: 'Ground', top: q(T.gAmend) });
    } },
  ],
};
