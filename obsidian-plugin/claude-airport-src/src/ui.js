// The panel around the 3D stage: status header, bot roster and flight log.
import { Airport, STATE_COLOR, STATIONS } from './airport.js';

export const STATUS_PATH = 'Claude Status/status.json';
const STATE_WORD = { working: 'Working', waiting: 'Needs you', idle: 'Idle', done: 'All done', error: 'Problem' };

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function ago(iso) {
  const t = Date.parse(iso); if (!t) return 'never';
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago';
  if (s < 86400) return Math.round(s / 3600) + ' h ago'; return Math.round(s / 86400) + ' d ago';
}

export class AirportPanel {
  constructor(root, { onOpenNote = null, night = false } = {}) {
    this.root = root; this.onOpenNote = onOpenNote; this.night = night;
    root.empty ? root.empty() : (root.innerHTML = '');
    root.classList.add('ca3-root');
    this.el = document.createElement('div'); this.el.className = 'ca3' + (night ? ' ca3-night' : '');
    this.el.innerHTML = `
      <div class="ca3-stage">
        <div class="ca3-sky"></div>
        <div class="ca3-hud">
          <div class="ca3-status"><span class="ca3-dot"></span><div><div class="ca3-headline"></div><div class="ca3-sub"></div></div></div>
          <div class="ca3-tools">
            <button class="ca3-btn" data-act="reset" aria-label="Reset camera" title="Reset camera">⟲</button>
            <button class="ca3-btn" data-act="spin" aria-label="Pause rotation" title="Pause rotation">❚❚</button>
          </div>
        </div>
        <div class="ca3-legend">${['working', 'waiting', 'done', 'idle'].map(s => `<span><i style="background:${STATE_COLOR[s]}"></i>${STATE_WORD[s]}</span>`).join('')}</div>
        <div class="ca3-hint">Drag to orbit · scroll to zoom · click a bot to open its note</div>
      </div>
      <div class="ca3-below">
        <section class="ca3-roster"><h3>Crew</h3><div class="ca3-list"></div></section>
        <section class="ca3-logbox"><h3>Flight log</h3><ol class="ca3-log"></ol></section>
      </div>
      <p class="ca3-foot">Reads <code>${STATUS_PATH}</code> in this vault. It only reads that file and never sends anything anywhere.</p>`;
    root.appendChild(this.el);
    this.stage = this.el.querySelector('.ca3-stage');
    try {
      this.airport = new Airport(this.stage, { night, onBotClick: (n) => this.onOpenNote && this.onOpenNote(n) });
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { this.airport.controls.autoRotate = false; this.airport.reducedMotion = true; }
    } catch (e) {
      this.stage.insertAdjacentHTML('beforeend', `<div class="ca3-nogl">3D needs WebGL, which this device has turned off. The crew list below still updates.</div>`);
    }
    this.el.querySelector('[data-act="reset"]').addEventListener('click', () => this.airport && this.airport.resetCamera());
    const spin = this.el.querySelector('[data-act="spin"]');
    spin.addEventListener('click', () => {
      if (!this.airport) return; const c = this.airport.controls; c.autoRotate = !c.autoRotate; this.airport.userPaused = !c.autoRotate;
      spin.textContent = c.autoRotate ? '❚❚' : '▶'; spin.setAttribute('aria-label', c.autoRotate ? 'Pause rotation' : 'Resume rotation'); spin.title = spin.getAttribute('aria-label');
    });
    this.lastDone = null;
  }

  update(status) {
    const st = status || { state: 'idle', bots: [], log: [] };
    const bots = st.bots || [];
    const stale = st.state === 'working' && Date.parse(st.updated) && (Date.now() - Date.parse(st.updated)) > 20 * 60 * 1000;
    const state = stale ? 'waiting' : (st.state || 'idle');
    const dot = this.el.querySelector('.ca3-dot'); dot.style.background = STATE_COLOR[state] || STATE_COLOR.idle; dot.classList.toggle('ca3-pulse', state === 'working');
    this.el.querySelector('.ca3-headline').textContent = status ? (st.current || STATE_WORD[state] || 'Idle') : 'No status file yet';
    this.el.querySelector('.ca3-sub').textContent = status
      ? `${stale ? 'No update in a while. Claude may have stopped' : STATE_WORD[state] || state} · ${st.completed || 0} job${(st.completed || 0) === 1 ? '' : 's'} landed · updated ${ago(st.updated)}`
      : `Claude creates ${STATUS_PATH} when it starts a job.`;

    const list = this.el.querySelector('.ca3-list');
    list.innerHTML = bots.length ? bots.map((b, i) => `
      <button class="ca3-row" data-id="${esc(b.id)}" data-note="${esc(b.note || '')}" title="${b.note ? 'Show this bot and open its note' : 'Show this bot'}">
        <span class="ca3-pill" style="--c:${STATE_COLOR[b.state] || STATE_COLOR.idle}">${b.state === 'idle' ? '' : i + 1}</span>
        <span class="ca3-name">${esc(b.name || b.id)}</span>
        <span class="ca3-where">${esc(b.state === 'idle' || !STATIONS[b.station] ? 'Bot dock' : STATIONS[b.station].label)}</span>
        <span class="ca3-task">${esc(b.task || STATE_WORD[b.state] || 'Idle')}</span>
      </button>`).join('') : '<p class="ca3-empty">No crew yet. When Claude starts a job, its helpers walk out here.</p>';
    list.querySelectorAll('.ca3-row').forEach(el => {
      el.addEventListener('mouseenter', () => this.airport && this.airport.highlight(el.dataset.id, true));
      el.addEventListener('mouseleave', () => this.airport && this.airport.highlight(el.dataset.id, false));
      el.addEventListener('click', () => { if (this.airport) this.airport.focus(el.dataset.id); if (el.dataset.note && this.onOpenNote) this.onOpenNote(el.dataset.note); });
    });
    const log = (st.log || []).slice(-12).reverse();
    this.el.querySelector('.ca3-log').innerHTML = log.length
      ? log.map(l => `<li><time>${esc(new Date(l.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))}</time><span>${esc(l.text)}</span></li>`).join('')
      : '<li class="ca3-empty">Nothing logged yet.</li>';

    if (this.airport) this.airport.setStatus(st);
    const done = st.completed || 0;
    if (this.lastDone !== null && done > this.lastDone && this.airport) this.airport.takeoff();
    this.lastDone = done;
  }
  dispose() { if (this.airport) this.airport.dispose(); this.el.remove(); }
}
