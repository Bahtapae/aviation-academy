// The pictures of Section 12. The exercises have the one 3D picture (stage3d.js); the first page of Study shows a still of each part,
// taken from that same picture (capture-maneuvers.cjs).
export { paper, PARTNAMES, DOCS, MN, ninety } from '../becoming/pictures.js';
const img = (n, alt) => () => `<img class="paper still" src="pics/${n}.webp" width="960" height="600" loading="lazy" alt="${alt}">`;
export const SCENES = {}, SLIDE = {};
export const PIC = { p1: img('part1', 'The Cessna in a steep turn over fields'), p2: img('part2', 'The Cessna with its nose very high'), p3: img('part3', 'A field from above, with the way of the airplane around it'), p4: img('part4', 'The way of the airplane: a circle around a crossroads'), p5: img('part5', 'The Cessna slips toward the runway with one wing low'),
  p6: img('part6', 'The Cessna climbs over trees at the end of a short runway'), p7: img('part7', 'The Cessna just above a runway of grass'), p8: img('part8', 'The instruments, and only grey cloud in front of the windows'), p9: img('part9', 'The Cessna with its nose low and one wing down') };
