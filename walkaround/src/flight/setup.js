// Runs before the walkaround script: builds the flight and the lesson and registers the host hooks.
import { buildLocalFlight } from './plan-local.js';
import { createHost } from './host.js';
import { pickLesson } from './lessons/index.js';

const lesson = pickLesson(new URLSearchParams(location.search).get('lesson'));

const figures = {
  // a fuel sampler cup: blue 100LL floating on a layer of water (the labels appear once the student has looked)
  'fuel-sample': `<svg viewBox="0 0 220 120" role="img" aria-label="A fuel sample cup: blue fuel, with a clear layer at the bottom"><rect x="76" y="8" width="68" height="100" rx="6" fill="#EEF3F5" stroke="#18232B" stroke-width="2.5"/><rect x="79" y="26" width="62" height="56" fill="#7FB6E6"/><rect x="79" y="82" width="62" height="23" rx="3" fill="#DDE7EA"/><line x1="79" y1="82" x2="141" y2="82" stroke="#18232B" stroke-width="1.5" stroke-dasharray="4 3"/><g class="flabels"><text x="150" y="58" font-size="13" font-weight="700" fill="#18232B">fuel</text><text x="150" y="98" font-size="13" font-weight="700" fill="#18232B">water</text></g></svg>`,
};
const flight = buildLocalFlight();
export const host = createHost({ flight, lesson, figures });
window.__WALK_HOST = host.HOST;
