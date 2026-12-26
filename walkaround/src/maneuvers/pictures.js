// The pictures of Section 12. The exercises have the one 3D picture (stage3d.js); the first page of Study shows a still of each part,
// taken from that same picture (capture-maneuvers.cjs).
export { paper, PARTNAMES, DOCS, MN, ninety } from '../becoming/pictures.js';
const img = (n, alt) => () => `<img class="paper still" src="pics/${n}.webp" width="960" height="600" loading="lazy" alt="${alt}">`;
export const SCENES = {}, SLIDE = {};
export const PIC = {
  p10: img('part10', 'The Cessna in level flight over fields'), p11: img('part11', 'The Cessna on the taxiway, in front of the hold line'), p12: img('part12', 'The Cessna leaves the runway'), p13: img('part13', 'The traffic pattern from above: a white line around the runway'),
  p14: img('part14', 'The Cessna just above the runway, with the nose a little high'), p15: img('part15', 'The Cessna flies slowly, with the flaps out and the nose high'), p16: img('part16', 'The Cessna in a spin, the nose far down'), p17: img('part17', 'The Cessna goes down in a turn, seen from above'),
  p1: img('part1', 'The Cessna in a steep turn over fields'), p2: img('part2', 'The Cessna with its nose very high'), p3: img('part3', 'A field from above, with the way of the airplane around it'), p4: img('part4', 'The way of the airplane: a circle around a crossroads'), p5: img('part5', 'The Cessna slips toward the runway with one wing low'),
  p6: img('part6', 'The Cessna climbs over trees at the end of a short runway'), p7: img('part7', 'The Cessna just above a runway of grass'), p8: img('part8', 'The instruments, and only grey cloud in front of the windows'), p9: img('part9', 'The Cessna with its nose low and one wing down') };
