// Section 7, Airports and Radio Communication: Stage 1 preview (the taxi-and-radio sequence at a fictional airport).
import { start } from './ui.js';
start().catch((e) => { console.error(e); const v = document.getElementById('veil'); if (v && !document.body.dataset.fbdead) { v.hidden = false; v.innerHTML = '<div><b>Something went wrong.</b>' + String(e && e.message || e) + '</div>'; } });
