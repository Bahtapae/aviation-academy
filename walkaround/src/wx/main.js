// Section 6, Weather and Weather Reports: entry point.
import './clock.js';
import { createUI } from './ui.js';
import { startRec } from './rec.js';

const ui = createUI();
window.__wx = ui;
if (/[?&]rec=1\b/.test(location.search)) startRec(ui);
