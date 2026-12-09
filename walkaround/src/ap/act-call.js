// Activity 3: build an initial call. Before the call: where am I, who am I calling, what do I need?
// Three first calls: to Ground on the ramp, to Tower 15 miles out, and to the other pilots at a non-towered airport.
import { parked, tbl, q } from './util.js';
import { LINES } from './script.js';
import { T, PCS } from './lines2.js';

export default {
  id: 'call', title: 'Build an initial call', where: 'Aviationary Field, then Cedar Flats',
  blurb: 'Where am I, who am I calling, what do I need? Then say it in the order a controller expects.',
  keep: ['Before you press the button, settle three things: <b>where you are, who you are calling, what you need</b>.',
    'A first call goes: <b>who you are calling, your full call sign, where you are, what you want</b>, and the ATIS letter if there is an ATIS.',
    'Your position is said <b>from the airport</b>: flying south toward it, you are north of it.',
    '<b>Listen before you transmit.</b> Two transmissions at once block each other.',
    'With no tower you talk to the other pilots: “(airport) traffic … (airport)”. Nobody has to answer.'],
  src: 'AIM 4-2-1 to 4-2-4 (radio technique, initial contact, call signs), 4-1-13 (ATIS), 4-3-2 (calling Tower about 15 miles out), 4-1-9 (self-announce). The airports are fictional.',
  parts: [
    { k: 'look', done: 'You saw one first call built from the three questions and heard it work.', async run(L) {
      const { c, S, dg, radio } = L; parked(S); L.pose({ x: -195, y: 315, hdg: 90 });
      await L.info('Before you press the button', `<p>A first call to a controller goes well when three things are settled <b>before</b> you press the microphone button:</p>${tbl([['Where am I?', 'Main ramp, spot 6.'], ['Who am I calling?', 'Ground. It controls the taxiways. Its frequency, 121.7, is in the airport entry.'], ['What do I need?', 'To taxi for takeoff. I have listened to the ATIS (the recorded airport information): it was “information Kilo”.']])}<p>You are in N172AV, parked at Aviationary Field.</p>`, 'Build the call');
      await L.phrases('The call, piece by piece', `<p>The answers become the call, always in the same order: <b>who you are calling, who you are, where you are, what you want</b>.</p>`, T.mCallGnd, {
        to: { tip: 'Who you are calling. Ground is on 121.7. It is in the ACTIVE window of COM1, the radio your microphone uses (the Radio tab).', go: () => c.tab('radio') },
        cs: { tip: 'Who you are. On a first call you say the full call sign: the make or type, then the registration without the N, one character at a time.' },
        pos: { tip: 'Where you are. The controller has to know where you are before sending you anywhere. Your spot is pulsing on the diagram.', go: () => { c.tab('diagram'); dg.zoom({ x: -230, y: 330 }, 0.55); dg.highlight(-200, 315); } },
        what: { tip: 'What you want, in a few words.' },
        atis: { tip: 'That you have the current ATIS, by its letter. Ground then knows you already have the wind, the runway in use and the altimeter setting. The ATIS frequency is in the airport entry.', go: () => { dg.highlight(null); c.tab('info'); } },
      });
      dg.zoom(null); dg.highlight(null); c.tab('radio');
      L.say('Hear it', '<p>Now the call as it sounds, and Ground\'s answer.</p>'); await L.me(T.mCallGnd); await L.hear(LINES.g2);
      await L.info('Why the order matters', `<p>Ground answered with a taxi clearance straight away, because the call left nothing to ask.</p>${tbl([['Leave out your position', 'Ground has to ask: “say your position.”'], ['Leave out what you want', 'Ground says “go ahead”, and you need a second call.'], ['Leave out the ATIS letter', 'Ground has to read you the airport information.']])}<p>Listen before you transmit, think before you press the button, and keep it short.</p>`, 'Finish');
    } },
    { k: 'try', lead: 'You make the first call to Tower, 15 miles out, with help.', done: 'You called Tower from 15 miles with your position, your intention and the ATIS letter.', async run(L) {
      const { c, radio } = L; L.pose({ x: 0, y: 29000, z: 930, hdg: 180 }); let noAlt = false;
      radio.preset({ com1: { act: 122800, sby: 121700 }, com2: { act: 125650, sby: 121500 }, rx: { com1: true, com2: false } });
      await L.info('Arriving at a towered airport', `<p>It is 2 PM. You are flying to Aviationary Field to land. You have already listened to its ATIS: information Kilo, runway 18 in use. Your GPS shows:</p><p class="quote">KXYZ 15 NM · bearing to the airport 180°</p><p>Settle the three questions first.</p>`, 'Question 1');
      await L.ask('Where am I?', '<p>The airport is 15 miles away on a bearing of 180° from you, and your altimeter reads 4,500 ft.</p><p>How do you say your position?</p>', [['One five miles south, four thousand five hundred', 'You are flying south toward the airport, so the airport is south of you. A position is said from the airport: you are north of it.'], ['One five miles north, four thousand five hundred', 'Right. The airport is south of you, so you are north of the airport.'], ['Heading one eight zero, four thousand five hundred', 'A heading says which way you point, not where you are. The controller needs your distance and direction from the airport.']], 1);
      await L.ask('Who am I calling?', '<p>Look at the airport entry: the Airport tab, or press <kbd>I</kbd>. It is 2 PM.</p><p>Who do you call first?</p>', [['Aviationary Ground', 'Ground controls the taxiways. You talk to Ground after you land.'], ['Aviationary Tower', 'Right. The tower is open from 6 AM to 10 PM. Tower controls the runways and the air around the airport, and you call it about 15 miles out.'], ['Aviationary traffic (announce to other pilots)', 'You announce to other pilots only when no tower is operating. At 2 PM this tower is open.']], 1);
      await L.ask('What do I need?', '<p>What do you tell Tower you want?</p>', [['“Inbound for landing, with information Kilo”', 'Right: what you intend, and that you have the current ATIS.'], ['“Ready to taxi”', 'That is a request for Ground, when you are on the ground.'], ['“With you”', 'That tells the controller nothing: no intention and no ATIS.']], 0);
      L.say('Tune Tower', `<p class="do">Put the Tower frequency in the ACTIVE window of the radio your microphone uses.</p><p class="small">Type it into a standby window or use the knobs, then press ⇄. The frequency is in the Airport tab.</p>`);
      await L.tune(118300, 'Tower (118.3)');
      await L.until(() => radio.micFreq() === 118300, 'You can hear Tower, but your microphone is on the other radio. Under MIC in the audio panel, choose the radio that has 118.30 in its active window.', 0, { mic: 118300 });
      L.say('Listen first', '<p>Somebody is talking. Listen before you transmit: if you press the button while another call is on the air, neither one is heard.</p>');
      await L.hear(T.tLaneDw); await L.hear(T.tLaneClr); await L.hear(T.tLaneRb);
      await L.compose('Call Tower', 'The frequency is quiet now. Build your first call to Tower: who you are calling, who you are, where you are, what you want.', PCS.twrCall, async (ids) => {
        if (ids.has('ground') && !ids.has('tower')) return { why: 'You addressed Ground, but this is the Tower frequency.', reply: T.tWho };
        if (!ids.has('tower')) return { why: 'Begin with who you are calling: Aviationary Tower.' };
        if (!ids.has('cs')) return { why: ids.has('short') ? 'On a first call you say your full call sign. You may shorten it only after the controller does.' : 'Tower did not hear who is calling. Say your full call sign.', reply: T.tWho };
        if (ids.has('taxi')) return { why: '“Ready to taxi” is a request for Ground when you are on the ground. You are in the air and want to land.', reply: T.tSayInt };
        if (!ids.has('pos')) return { why: 'Tower asked where you are. Give your distance and direction from the airport.', reply: T.tSayPos };
        if (!ids.has('land')) return { why: 'Tower asked what you want. Say that you are inbound for landing.', reply: T.tSayInt };
        if (!ids.has('kilo')) return { why: ids.has('numbers') ? '“With the numbers” only says you have the wind, runway and altimeter. Tower wants to know that you have the ATIS: say its letter.' : 'Tower asked whether you have the ATIS. Say “with information Kilo”.', reply: T.tVerifyK };
        noAlt = !ids.has('alt'); return null;
      }, { freq: 118300, freqName: 'Tower' });
      L.say('Tower answers', '<p>Listen…</p>'); await L.hear(T.tEnter);
      await L.ask('How do you answer?', `${q(T.tEnter)}${noAlt ? '<p class="small">Your call worked. Next time add your altitude too: it helps Tower and other pilots find you.</p>' : ''}<p>What do you say back?</p>`, [['“Roger.”', 'Roger only means “I received it”. Tower cannot tell who answered, or what you understood.'], ['“Left base, runway one eight, Cessna One Seven Two Alpha Victor.”', 'Right: the instruction, the runway, and your call sign.'], ['“Cleared to land runway one eight, Cessna One Seven Two Alpha Victor.”', 'Tower did not clear you to land. “Enter left base” tells you how to join the traffic pattern. The landing clearance comes later.']], 1, { then: () => L.me(T.mRbBase) });
    } },
    { k: 'own', ap: 'KXYW', lead: 'A different airport, and no hints until you transmit.', done: 'You made a first call where nobody answers, and it was still the right call.', async run(L) {
      const { c, radio } = L; L.pose({ x: 0, y: -18520, z: 616, hdg: 0 }); let noAlt = false;
      radio.preset({ com1: { act: 118300, sby: 122800 }, com2: { act: 119025, sby: 121500 }, rx: { com1: true, com2: false } });
      await L.compose('Your first call at Cedar Flats', 'You are 10 miles south of <b>Cedar Flats</b> at 3,500 ft, and you are going to land there. Its entry is in the Airport tab (press <kbd>I</kbd>). Set up the radio, then make the call you would make now.', PCS.ctaf10, async (ids, msg) => {
        if (ids.has('twr')) return { why: 'Cedar Flats has no tower: look at its entry in the Airport tab. You talk to the other pilots there: “Cedar Flats traffic”.' };
        if (!ids.has('traffic')) return { why: 'Begin with who the call is for: “Cedar Flats traffic”. Other airports share this frequency, and their pilots need to know the call is not for them.' };
        if (!ids.has('cs')) return { why: 'Say who you are: your call sign.' };
        if (!ids.has('pos')) return { why: 'Say where you are: your distance and direction from the airport.' };
        if (!ids.has('land')) return { why: 'Say what you intend to do: you are inbound for landing.' };
        if (ids.has('kilo')) return { why: 'Cedar Flats has no ATIS, so there is no information letter. Its automated weather (AWOS) has no letter.' };
        if (ids.has('advise')) return { why: '“Any traffic in the area, please advise” is not a recognised phrase, and the AIM says not to use it. Say where you are and what you intend. The other pilots do the same.' };
        if (!ids.has('name') || (msg.pieces && msg.ids[msg.ids.length - 1] !== 'name')) return { why: 'End with the airport name: “…, Cedar Flats.” Several airports share 122.8, and a pilot who missed your first words still learns which airport you mean.' };
        noAlt = !ids.has('alt'); return null;
      }, { freq: 122800, freqName: 'The Cedar Flats common frequency (CTAF)' });
      L.say('Listen…', '<p>You made the call. Listen for an answer.</p>'); await c.sleep(2600);
      await L.info('Nobody answers', `<p>That is normal. Cedar Flats has no tower and no controller. Your call was for the other pilots near the airport, so that they know where you are and what you plan to do.${noAlt ? ' Next time add your altitude: it helps them find you.' : ''}</p><p>They tell you where they are in the same way. Keep listening.</p>`, 'Keep listening');
      L.say('Listen…', '<p>Another pilot is on the frequency.</p>'); await L.hear(T.xSkyDw33);
      await L.info('Three first calls', `<p>That pilot did not answer you. The call told everyone, you included, where that airplane is. Building a picture of the traffic from calls like that one is activity 6.</p>${tbl([['Ground, on the ramp', 'Aviationary Ground, Cessna 172AV, at the main ramp, spot 6, ready to taxi, with information Kilo.'], ['Tower, 15 miles out', 'Aviationary Tower, Cessna 172AV, 15 miles north, 4,500, inbound for landing, with information Kilo.'], ['No tower, 10 miles out', 'Cedar Flats traffic, Cessna 172AV, 10 miles south, 3,500, inbound for landing, Cedar Flats.']], ['Who', 'The call'])}<p>The same four parts every time: who you are calling, who you are, where you are, what you want.</p>`, 'Finish');
    } },
  ],
};
