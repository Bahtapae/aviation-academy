// Activity 3: build an initial call. Before the call: where you are, who you are calling, what you need.
// Three first calls: to Ground on the ramp, to Tower 15 miles out, and to the other pilots at a non-towered airport.
import { parked, tbl, q } from './util.js';
import { LINES } from './script.js';
import { T, PCS } from './lines2.js';

export default {
  id: 'call', title: 'Build an initial call', where: 'Aviationary Field, then Cedar Flats',
  blurb: 'Before a first call, settle where you are, who you are calling and what you need. Then say it in the order a controller expects.',
  keep: ['Before you press the button, settle three things: <b>where you are, who you are calling, what you need</b>.',
    'A first call goes: <b>who you are calling, your full call sign, where you are, what you want</b>, and the ATIS letter if there is an ATIS.',
    'Your position is said <b>from the airport</b>: flying south toward it, you are north of it.',
    '<b>Listen before you transmit.</b> Two transmissions at once block each other.',
    'With no tower you talk to the other pilots: “(airport) traffic … (airport)”. Nobody has to answer.'],
  src: 'AIM 4-2-1 to 4-2-4 (radio technique, initial contact, call signs), 4-1-13 (ATIS), 4-3-2 (calling Tower about 15 miles out), 4-1-9 (self-announce). The airports are fictional.',
  parts: [
    { k: 'look', done: 'You saw one first call built from the three questions and heard it work.', async run(L) {
      const { c, S, dg, radio } = L; parked(S); L.pose({ x: -195, y: 315, hdg: 90 });
      await L.info('Before you press the button', `<p>You are in N172AV, parked at Aviationary Field. You want to taxi out for takeoff.</p><p>A first call goes well when you settle three things <b>before</b> you press the microphone button:</p>${tbl([['Where you are', 'The main ramp, spot 6.'], ['Who you are calling', 'Ground. It controls the taxiways. Its frequency, 121.7, is in the Airport tab.'], ['What you need', 'To taxi out for takeoff. You have listened to the ATIS (the recorded airport information). It was “information Kilo”.']])}`, 'Build the call');
      await L.phrases('The call, piece by piece', `<p>Your three answers, with your call sign, become the call. The order is always the same: <b>who you are calling, who you are, where you are, what you want</b>. If the airport has an ATIS, you also give its letter.</p>`, T.mCallGnd, {
        to: { tip: 'Who you are calling. Ground is on 121.7. That frequency is in the ACTIVE window of COM1, the radio your microphone uses (the Radio tab).', go: () => c.tab('radio') },
        cs: { tip: 'Who you are: your full call sign. On a first call, say the make or type of the airplane, then the registration without the N, one character at a time.' },
        pos: { tip: 'Where you are. The controller has to know where you are before sending you anywhere. Your spot is pulsing in the Diagram tab.', go: () => { c.tab('diagram'); dg.zoom({ x: -230, y: 330 }, 0.55); dg.highlight(-200, 315); } },
        what: { tip: 'What you want, in a few words.' },
        atis: { tip: 'That you have the current ATIS, said by its letter. Then Ground knows you already have the wind, the runway in use and the altimeter setting. The ATIS frequency is in the Airport tab.', go: () => { dg.highlight(null); c.tab('info'); } },
      });
      dg.zoom(null); dg.highlight(null); c.tab('radio');
      L.say('Hear it', '<p>Listen to the whole call, then to Ground\'s answer.</p>'); await L.me(T.mCallGnd); await L.hear(LINES.g2);
      await L.info('Why each part matters', `<p>Ground answered with a taxi clearance straight away. Your call left Ground nothing to ask.</p>${tbl([['Leave out your position', 'Ground has to ask: “say your position.”'], ['Leave out what you want', 'Ground says “go ahead”. You then need a second call.'], ['Leave out the ATIS letter', 'Ground has to read you the airport information.']])}<p>Before every call, listen first and think it through. Then press the button and keep it short.</p>`, 'Finish');
    } },
    { k: 'try', lead: 'You make the first call to Tower, 15 miles out, with help.', done: 'You called Tower from 15 miles with your position, your intention and the ATIS letter.', async run(L) {
      const { c, radio } = L; L.pose({ x: 0, y: 29000, z: 930, hdg: 180 }); let noAlt = false;
      radio.preset({ com1: { act: 122800, sby: 121700 }, com2: { act: 125650, sby: 121500 }, rx: { com1: true, com2: false } });
      await L.info('Arriving at a towered airport', `<p>It is 2 PM. You are flying to Aviationary Field (KXYZ) to land there. You have already listened to its ATIS: information Kilo, runway 18 in use.</p><p>Your GPS shows the distance in nautical miles (NM) and the bearing (the direction from you to the airport):</p><p class="quote">KXYZ 15 NM · bearing to the airport 180°</p><p>Before you call, answer the three questions: where you are, who you are calling, what you need.</p>`, 'Question 1');
      await L.ask('Your position', '<p>The airport is 15 miles away, on a bearing of 180° from you. Your altimeter reads 4,500 ft.</p><p class="do">How do you say your position on the radio?</p>', [['“One five miles south, four thousand five hundred”', 'South is where the airport is, seen from you. A position is said the other way around: where you are, seen from the airport.'], ['“One five miles north, four thousand five hundred”', 'The airport is south of you, so you are north of the airport. You give the distance, the direction from the airport, then your altitude.'], ['“Heading one eight zero, four thousand five hundred”', 'A heading says which way you point, not where you are. The controller needs your distance and direction from the airport.']], 1);
      await L.ask('Who to call', '<p>It is 2 PM, and you are 15 miles from Aviationary Field. The Airport tab (press <kbd>I</kbd>) shows its tower hours and frequencies.</p><p class="do">Who do you call first?</p>', [['Aviationary Ground', 'Ground controls the taxiways. You talk to Ground after you land.'], ['Aviationary Tower', 'The tower is open from 6 AM to 10 PM, so it is open now. Tower controls the runways and the air around the airport, and you call it about 15 miles out.'], ['Aviationary traffic (other pilots)', 'You announce to the other pilots only when no tower is operating. At 2 PM this tower is open.']], 1);
      await L.ask('What you want', '<p>You are going to land at Aviationary Field. You have already listened to its ATIS, information Kilo.</p><p class="do">What do you tell Tower you want?</p>', [['“Inbound for landing, with information Kilo”', 'It says what you intend to do, and that you have the current ATIS.'], ['“Ready to taxi, with information Kilo”', '“Ready to taxi” is a request for Ground, when you are on the ground. You are in the air.'], ['“With you, information Kilo”', '“With you” tells the controller nothing about what you intend to do.']], 0);
      L.say('Tune Tower', `<p class="do">Put the Tower frequency in the ACTIVE window of the radio your microphone uses (the one chosen under MIC on the audio panel).</p><p class="small">The frequency is in the Airport tab. Type it into a STANDBY window, or set it with the MHz and kHz buttons. Then press ⇄.</p>`);
      await L.tune(118300, 'Tower (118.3)');
      await L.until(() => radio.micFreq() === 118300, 'You can hear Tower, but your microphone is on the other radio. Under MIC in the audio panel, choose the radio that has 118.3 in its ACTIVE window.', 0, { mic: 118300 });
      L.say('Listen first', '<p>Someone is already talking on the Tower frequency. Listen before you transmit. If you press the button during another call, neither call is heard.</p>');
      await L.hear(T.tLaneDw); await L.hear(T.tLaneClr); await L.hear(T.tLaneRb);
      await L.compose('Call Tower', 'Call Aviationary Tower now: the frequency is quiet, and you want to land. Your call must say who you are calling, who you are, where you are, what you want, and the ATIS letter.', PCS.twrCall, async (ids) => {
        if (ids.has('ground') && !ids.has('tower')) return { why: 'You called Ground, but this is the Tower frequency.', reply: T.tWho };
        if (!ids.has('tower')) return { why: 'Begin with who you are calling: Aviationary Tower.' };
        if (!ids.has('cs')) return { why: ids.has('short') ? 'On a first call you say your full call sign. You may shorten it only after the controller does.' : 'Tower did not hear who is calling. Say your full call sign.', reply: T.tWho };
        if (ids.has('taxi')) return { why: '“Ready to taxi” is a request for Ground when you are on the ground. You are in the air and want to land.', reply: T.tSayInt };
        if (!ids.has('pos')) return { why: 'Tower asked where you are. Give your distance and direction from the airport.', reply: T.tSayPos };
        if (!ids.has('land')) return { why: 'Tower asked what you want. Say that you are inbound for landing.', reply: T.tSayInt };
        if (!ids.has('kilo')) return { why: ids.has('numbers') ? '“With the numbers” only says you have the wind, runway and altimeter. Tower wants to know that you have the ATIS: say its letter.' : 'Tower asked whether you have the ATIS. Say “with information Kilo”.', reply: T.tVerifyK };
        noAlt = !ids.has('alt'); return null;
      }, { freq: 118300, freqName: 'Tower' });
      L.say('Tower answers', '<p>Listen…</p>'); await L.hear(T.tEnter);
      await L.ask('Your reply to Tower', `<p>Tower answers your call:</p>${q(T.tEnter)}${noAlt ? '<p class="small">Your call worked. Next time add your altitude too: it helps Tower and other pilots find you.</p>' : ''}<p class="do">What do you say back to Tower?</p>`, [['“Roger, Cessna One Seven Two Alpha Victor.”', '“Roger” only means “I received it”. Tower cannot check that you understood the instruction and the runway.'], ['“Left base, runway one eight, Cessna One Seven Two Alpha Victor.”', 'You repeat the instruction and the runway, then your call sign. Tower can check that you understood.'], ['“Cleared to land runway one eight, Cessna One Seven Two Alpha Victor.”', 'Tower did not clear you to land. “Enter left base” tells you how to join the traffic pattern. The landing clearance comes later.']], 1, { then: () => L.me(T.mRbBase) });
    } },
    { k: 'own', ap: 'KXYW', lead: 'A different airport, and no hints until you transmit.', done: 'You made a first call where nobody answers, and it was still the right call.', async run(L) {
      const { c, radio } = L; L.pose({ x: 0, y: -18520, z: 616, hdg: 0 }); let noAlt = false;
      radio.preset({ com1: { act: 118300, sby: 122800 }, com2: { act: 119025, sby: 121500 }, rx: { com1: true, com2: false } });
      await L.compose('Your first call at Cedar Flats', 'You are 10 miles south of <b>Cedar Flats</b> at 3,500 ft, and you are going to land there. Its entry is in the Airport tab (press <kbd>I</kbd>): find out who you talk to there, and set up the radio. Then make your first call: who you are calling, who you are, where you are, what you want.', PCS.ctaf10, async (ids, msg) => {
        if (ids.has('twr')) return { why: 'Cedar Flats has no tower: look at its entry in the Airport tab. You talk to the other pilots there: “Cedar Flats traffic”.' };
        if (!ids.has('traffic')) return { why: 'Begin with who the call is for: “Cedar Flats traffic”. Other airports share this frequency, and their pilots need to know the call is not for them.' };
        if (!ids.has('cs')) return { why: 'Say who you are: your call sign.' };
        if (!ids.has('pos')) return { why: 'Say where you are: your distance and direction from the airport.' };
        if (!ids.has('land')) return { why: 'Say what you intend to do: you are inbound for landing.' };
        if (ids.has('kilo')) return { why: 'Cedar Flats has no ATIS, so there is no information letter. Its automated weather (AWOS) has no letter.' };
        if (ids.has('advise')) return { why: '“Any traffic in the area, please advise” is not a recognized phrase, and the AIM says not to use it. Say where you are and what you intend. The other pilots do the same.' };
        if (!ids.has('name') || (msg.pieces && msg.ids[msg.ids.length - 1] !== 'name')) return { why: 'End with the airport name: “…, Cedar Flats.” Several airports share 122.8, and a pilot who missed your first words still learns which airport you mean.' };
        noAlt = !ids.has('alt'); return null;
      }, { freq: 122800, freqName: 'The Cedar Flats common frequency (CTAF)' });
      L.say('Listen…', '<p>You made the call. Listen for an answer.</p>'); await c.sleep(2600);
      await L.info('Nobody answers', `<p>That is normal. Cedar Flats has no tower and no controller. You called on 122.8, the CTAF (the common traffic advisory frequency, which pilots near the airport share).</p><p>Your call was for those pilots. Now they know where you are and what you plan to do.${noAlt ? ' Next time add your altitude: it helps them find you.' : ''} They tell you where they are in the same way. Keep listening.</p>`, 'Keep listening');
      L.say('Listen…', '<p>Another pilot is on the frequency.</p>'); await L.hear(T.xSkyDw33);
      await L.info('Three first calls', `<p>That pilot did not answer you. The call told everyone, you included, where that airplane is. Activity 6 shows how to build a picture of the traffic from calls like that one.</p>${tbl([['Ground, on the ramp', '“Aviationary Ground, Cessna 172AV, at the main ramp, spot 6, ready to taxi, with information Kilo.”'], ['Tower, 15 miles out', '“Aviationary Tower, Cessna 172AV, 15 miles north, 4,500, inbound for landing, with information Kilo.”'], ['No tower, 10 miles out', '“Cedar Flats traffic, Cessna 172AV, 10 miles south, 3,500, inbound for landing, Cedar Flats.”']], ['Who and where', 'The call'])}<p>The same four parts every time: <b>who you are calling, who you are, where you are, what you want</b>.</p>`, 'Finish');
    } },
  ],
};
