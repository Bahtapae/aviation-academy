# Section 8: the shape of a scene, a Study step and a Test question

Shared by the Study/Test screens (study.js, test.js), the content (bank.js, lessons.js) and the 3D and chart modules.
Positions are NM east (x) and north (y) of KXYZ, altitudes feet MSL, as in region.json.

## A scene: what the pilot sees and knows before answering
```js
scene: {
  piece: 'b',                       // a region.json piece id: camera and chart framing (or `view` and `pose` below)
  view: [x0, y0, x1, y1],           // optional: chart framing that overrides the piece's
  pose: { target: [x, y, ft], az, el, dist },   // optional: 3D camera that overrides the piece's
  plane: { x, y, alt, hdg, bank },  // the Cessna; the page "jumps" it here along an arc
  route: [[x, y], [x, y]],          // optional: course line on the chart and on the 3D ground (magenta)
  clouds: [{ x, y, r, base, top }], // optional: cloud layers or buildups, feet MSL (3D and a chart note)
  vis: 5,                           // optional: flight visibility in statute miles (3D haze)
  tower: true,                      // Aviationary's tower open (6 AM to 10 PM) or closed
  tfr: false,                       // show the wildfire TFR
  time: '10:15 AM',                 // shown in the facts
  show: ['b-shelf1'],               // airspace to outline lightly before the answer (or [] to hide the hint)
}
facts: [ ['Altitude', '4,500 ft MSL'], ['Transponder', 'Mode C on'], ['ADS-B Out', 'Yes'], ['Radio', 'Talking to Riverbend Approach'], ['Weather', '...'] ]
```
## A Test question (bank.js: export const BANK = [ ... ], exactly 30)
```js
{ id: 'AS-01', part: 1, skill: 'b-entry', topic: 'Class B entry',
  acs: 'PA.I.E.K1',                 // Private Pilot ACS element(s), as read in the ACS
  src: '14 CFR 91.131(a)(1); AIM 3-2-3', srcUrl: ['https://...'],
  why: 'Why it is likely on the knowledge test (ACS element + FAA sample question + rule)',
  scene: { ... }, facts: [ ... ],
  ask: 'May you fly on into the Class B ahead?',   // one short plain question
  choices: [ ['No. You need a clearance from ATC first.', 'Right. ...'], ['Yes, ...', 'Why not ...'], ['...', '...'] ],  // 3 choices, like the FAA test
  answer: 0,                        // index into choices (the page shuffles the order it shows)
  ev: { hi: 'b-shelf1', text: 'Evidence shown after the answer: the shell and the chart line, and one sentence with the rule.' } }
```
## A Study part (lessons.js: export const PARTS = [ 6 parts ])
```js
{ id: 1, title: 'Airspace classes', goal: 'One sentence', skills: ['b-entry', ...],
  intro: [ { scene, say: 'Short paragraph', hi: 'b' }, ... ],         // a few looks round the 3D and chart, explained
  worked: { scene, facts, ask, steps: [ { say, hi }, ... ], answer: 'The worked answer in one sentence' },
  guided: { scene, facts, ask, choices, answer, clues: ['first clue', 'second clue'], ev },
  own:    { scene, facts, ask, choices, answer, ev } }
```
Parts: 1 classes A B C D E G (limits, chart, entry); 2 VFR weather minimums; 3 special use airspace and TFRs;
4 rules: speed limits, VFR cruising altitudes, NOTAMs; 5 boundary decisions: go, ask first, stay out; 6 interception
(no Test questions of its own; a scene's `jet: { act }` puts a military jet beside the airplane, `ev.you: 'rock' | 'follow'` is what the Cessna answers: scene3d-jet.js).
Progress key: localStorage 'aviation-academy-airspace-v1' = { v: 1, study: { '1': { worked, guided, own } }, test: { order, at, answers }, testBest }.
