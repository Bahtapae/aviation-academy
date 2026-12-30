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
    'Check the <b>call sign</b> first. If it is not yours, none of the clearance is for you.',
    'Find the route and the stop <b>on the diagram before you move</b>.',
    'Read back the <b>runway</b> and every <b>hold short</b>, and end with your call sign. “Roger” is not a readback.',
    'Missed a word? Ask: <b>“Say again.”</b> A new clearance replaces the old one, so listen for what changed.'],
  src: 'AIM 4-3-18 (taxiing: readback of runway assignment and hold-short instructions), 4-2-3 and 4-2-4 (contact and call signs), Pilot/Controller Glossary (SAY AGAIN, READ BACK); FAA Order JO 7110.65 3-7-1 and 3-7-2 (taxi phraseology). The airport is fictional.',
  parts: [
    { k: 'look', done: 'You heard one clearance, wrote it down, found each part on the diagram and heard it read back.', async run(L) {
      const { c, S, dg } = L; parked(S); L.pose({ x: -195, y: 315, hdg: 90 });
      await L.info('What a clearance tells you', `<p>A taxi clearance is Ground’s answer when you ask to taxi. It tells you three things: <b>where you are going, which taxiways to use, and where you must stop</b>.</p><p>You are parked at spot 6 on the ramp. You have called Ground and said you have information Kilo: you heard the latest ATIS, the recorded airport weather broadcast.</p><p>Listen to Ground’s answer once, as you would hear it in the airplane.</p>`, 'Listen');
      L.say('Listen…', '<p>Ground’s words appear under the 3D view as they are spoken. They also stay in the Transcript tab.</p>'); await L.hear(LINES.g2);
      await L.info('Write it down as you hear it', `${q(LINES.g2)}<p>Pilots write a clearance down in a few short marks while it is spoken. Then they read it back from the note:</p><p class="note">18 &nbsp;·&nbsp; A &nbsp;·&nbsp; <u>HS 27</u></p><p>The note means: runway 18, via Alpha, hold short of runway 27. “Hold short” means stop before that runway and do not enter it.</p><p>The stop is underlined: it is the part you <b>must not miss</b>.</p>`, 'Find each part');
      c.tab('diagram');
      await L.phrases('Phrase by phrase', '<p>Each phrase of the clearance points at something on the airport. Watch the Diagram tab below as you press them.</p>', LINES.g2, {
        cs: { tip: 'First, check that it is for you. “Cessna One Seven Two Alpha Victor” is your call sign. If the call sign is not yours, nothing after it is for you.' },
        rwy: { tip: 'Where you are going: runway 18. A runway number is the direction you face on it: 18 means about 180°, south. So runway 18 starts at the north end, which is pulsing on the diagram. A clearance to taxi to a runway does not let you onto it.', go: () => { c.tab('diagram'); c.setView('seat'); dg.highlight(0, 1524); } },
        route: { tip: 'Which taxiways: Alpha. From the ramp exit you turn north on Alpha. The route is drawn in blue on the diagram.', go: () => { c.tab('diagram'); c.setView('seat'); dg.highlight(null); dg.showRoute(G_EX, null); } },
        hold: { tip: 'Where you must stop: before runway 27, the runway marked 9-27 on the diagram. Alpha crosses it on the way. The red bar where you stop is pulsing on the diagram. The 3D view shows the real place: a red sign and four yellow lines across the taxiway.', go: () => { c.tab('diagram'); dg.showRoute(G_EX, STOP_A); dg.highlight(-120, 962); c.setView('shot', HOLD_SIGN); } },
      });
      c.setView('seat'); dg.highlight(null); c.tab('radio');
      L.say('Reading it back', '<p>Now you answer Ground with a readback: you repeat the key parts, so Ground can check you heard them right. Listen to how it sounds.</p>');
      await L.meText('Runway one eight, taxi via Alpha, hold short of runway two seven, Cessna One Seven Two Alpha Victor', ['Runway one eight', 'taxi via Alpha', 'hold short of runway two seven', ME.cs]);
      await L.info('The readback', `<p class="quote">“Runway one eight, taxi via Alpha, hold short of runway two seven, Cessna One Seven Two Alpha Victor.”</p><p>The controller listens for two things above all: the <b>runway</b>, and every instruction to <b>hold short</b>. You end with your call sign, so the controller knows who read it back.</p><p>A correct readback usually gets no reply. The controller checks it and speaks up only if something is wrong.</p>`, 'Finish');
    } },
    { k: 'try', lead: 'Ground gives you a clearance from the T-hangars. You trace it on the diagram and read it back, with help.', done: 'You traced a two-taxiway route, found the bar on the near side of the runway, and read it back.', async run(L) {
      const { c, dg } = L; L.pose({ x: -470, y: 1200, hdg: 180 }); let noRoute = false;
      await L.info('From the T-hangars', `<p>You are at the <b>T-hangars</b>, at the north end of taxiway Charlie. You want to taxi to the main ramp.</p><p>The page calls Ground for you. Then you trace Ground’s answer on the diagram and read it back.</p>`, 'Call Ground');
      L.say('Listen…', '<p>First your request, then Ground’s answer.</p>'); await L.me(T.mReqRamp); await L.hear(T.gT1);
      const again = async () => { await L.me(T.mSayAgainG); await L.hear(T.gT1); };
      await L.trace('Trace the clearance', `${q(T.gT1)}<p>Your airplane is at the T-hangars, at the north end of Charlie. Use the Diagram tab below. If you missed a word, press “Ask Ground to say again”.</p>`, { good: [R1, R2, R0], stop: STOP_C, starts: { 'C:1038-end': 'b' }, startWhy: 'Start at your airplane: the first piece is Charlie, leaving the T-hangars.',
        right: 'The route is Charlie south, around the bend onto Alpha, then Alpha south to the ramp. The stop is the bar on Charlie north of runway 9-27: the first bar you meet.',
        why: (rt, st) => {
          if (!rt.length) return 'Start with the piece of Charlie that leaves the T-hangars.';
          if (rt.some((id) => /^A:(640|962|1038|1180|1516)/.test(id) || /^A\d$/.test(id))) return 'Your route goes north on Alpha or onto a runway connector. “Via Charlie, Alpha” to the main ramp means Charlie first, then south on Alpha.';
          if (![R1, R2, R0].some((g) => g.join() === rt.join())) return 'Your route does not reach the main ramp yet. Follow Charlie south across the runway and around the bend to Alpha, then Alpha south to a ramp entrance. You may also end your route at the bar where you must stop.';
          if (!st) return 'Your route is good. Now press the red bar where “hold short of runway two seven” makes you stop.';
          if (st === 'hold:C:9/27:S') return 'That bar is on the far side of the runway: to reach it, you would already have crossed runway 27. Coming from the north, you meet the bar north of the runway first.';
          return 'That bar is not on Charlie. Your route meets runway 9-27 on Charlie, coming from the north.';
        } }, { buttons: [{ id: 'again', t: 'Ask Ground to say again' }], onButton: again });
      c.tab('radio');
      await L.compose('Read it back', 'Answer Ground with a readback, so Ground can check you heard the clearance right. Repeat the clearance, including the hold-short instruction, and end with your call sign.', PCS.rbT1, async (ids) => {
        if (ids.has('csOther')) return { why: 'That call sign is not yours: it says “One Two Seven”. Yours is Cessna One Seven Two Alpha Victor.', reply: T.gT1neg, again: 'Read it back again.' };
        if (ids.has('cross27')) return { why: 'You were not cleared to cross runway 27. You were told to hold short of it.', reply: T.gT1neg, again: 'Read it back again.' };
        if (ids.has('viaAC')) return { why: 'The route is Charlie first, then Alpha: the order you will taxi them.', reply: T.gT1neg, again: 'Read it back again.' };
        if (!ids.has('hold27')) return { why: ids.has('roger') || ids.has('wilco') ? '“Roger” and “Wilco” are not a readback. The controller must hear the hold-short instruction in your own words.' : 'You left out the hold-short instruction. The controller must hear it read back, every time.', reply: LINES.gReadHold, again: 'Read it back again.' };
        if (!ids.has('cs')) return { why: 'End with your call sign, so the controller knows who read it back.', again: 'Read it back again.' };
        noRoute = !ids.has('viaCA'); return null;
      }, { freq: 121700, freqName: 'Ground', top: q(T.gT1), extra: '<button data-x="again">Say again</button>', onExtra: async () => { await again(); return 'Ground repeated the clearance. Now read it back.'; } });
      await L.info('Readback correct', `<p>Ground stays quiet: a correct readback needs no answer.${noRoute ? ' You left out the route. That is allowed, but reading it back lets the controller catch a route you misheard.' : ''}</p><p>You may now taxi south on Charlie to the bar north of runway 9-27. You <b>stop there</b> until Ground says “cross runway two seven”.</p>`, 'Finish');
    } },
    { k: 'own', lead: 'Ground changes your clearance while you taxi. No hints until you check.', done: 'You caught what changed in a new clearance, and what still applied.', async run(L) {
      const { c, dg } = L; L.pose({ x: -120, y: 450, hdg: 0 }); dg.showRoute(G_EX, STOP_A);
      await L.info('Ground calls again', `<p>Earlier, Ground cleared you “runway one eight, taxi via Alpha, hold short of runway two seven”, and you read it back. You are now taxiing north on Alpha, and the Diagram tab shows that route.</p><p>Now Ground calls you again. A new clearance <b>replaces the old one</b>, so listen for what is different.</p>`, 'Listen');
      L.say('Listen…', '<p>Ground is calling.</p>'); await L.hear(T.gAmend);
      await L.ask('The new clearance', `${q(T.gAmend)}<p>Your first clearance was “runway one eight, taxi via Alpha, hold short of runway two seven”.</p><p class="do">What is different in the new clearance?</p>`, [['Nothing: it is the same clearance as before', 'Listen to the runway part again. Ground said “runway one eight <b>at Alpha Four</b>”.'], ['You go to runway 18 at Alpha Four, not to its end', 'Only the runway part changed: you now go to where taxiway A4 meets runway 18, and take off from there. The route and the “hold short” stay the same.'], ['You may now cross runway 27 without stopping', 'The new clearance still says “hold short of runway two seven”, so you still stop before it.'], ['You turn off Alpha onto Alpha Four right away', 'A4 is north of runway 9-27, and you must stop before that runway first.']], 1);
      dg.clearRoute();
      await L.pickHold('First stop', '<p>Before you read it back, find the new clearance on the diagram. You are taxiing north on Alpha. You need the <b>first</b> place where the new clearance makes you stop.</p>', STOP_A, (id) => (id === 'hold:A4:18/36:W' ? 'You cannot reach A4 without crossing runway 9-27, and the clearance says to hold short of it.' : id === 'hold:A:9/27:N' ? 'That bar is on the far side of runway 9-27: you would already have crossed it.' : 'That bar is not your first stop. Follow Alpha north from where you are: the first runway you meet is 9-27.'), { right: '“Hold short of runway two seven” still applies, so you stop at the bar on Alpha, south of runway 9-27.' });
      await L.pickHold('Next stop', '<p>Now look further ahead. At that first stop, Ground will later say “cross runway two seven”. After you cross, you keep taxiing north on Alpha. You need your <b>next</b> stop.</p>', 'hold:A4:18/36:W', (id) => (id === 'hold:A5:18/36:W' ? 'A5 is at the end of the runway. Your clearance now says “at Alpha Four”.' : id === 'hold:A:9/27:N' ? 'That bar faces the other way: it stops traffic coming south toward runway 9-27. You pass it as you leave the runway.' : 'Your clearance says “runway one eight at Alpha Four”: it takes you along Alpha to connector A4.'), { right: '“Runway one eight at Alpha Four” ends at the bar on A4. A taxi clearance to a runway never lets you onto it: you wait at its holding position for Tower.' });
      c.tab('radio');
      await L.compose('Read back the new clearance', 'Now answer Ground with a readback of the new clearance, so Ground can check you heard the change. End with your call sign.', PCS.rbAmend, async (ids) => {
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
