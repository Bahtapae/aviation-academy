/* Claude Airport — shows Claude's work as bots at a tiny isometric airport.
   Reads "Claude Status/status.json" in the vault. Read-only: it never writes or sends anything. */
const { Plugin, ItemView } = require('obsidian');

const VIEW = 'claude-airport-view';
const STATUS_PATH = 'Claude Status/status.json';
const STALE_MIN = 20;

// ---------- isometric geometry ----------
const T = 30, OX = 360, OY = 130, VW = 720, VH = 560;
const iso = (x, y, z = 0) => [OX + (x - y) * T * 0.866, OY + (x + y) * T * 0.5 - z * T];
const pts = (a) => a.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;
function box(x, y, z, w, d, h, c) {
  const top = [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)];
  const right = [iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)];
  const left = [iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)];
  return poly(left, c[1]) + poly(right, c[2]) + poly(top, c[0]);
}
const flat = (x, y, w, d, fill, z = 0.005) => poly([iso(x, y, z), iso(x + w, y, z), iso(x + w, y + d, z), iso(x, y + d, z)], fill);

// stations: where each kind of work happens
const STATIONS = {
  research: { label: 'Weather station', sub: 'Research',   at: [10.2, 3.4], tag: [10.6, 1.2, 1.6] },
  plan:     { label: 'Control tower',   sub: 'Planning',   at: [3.6, 3.6], tag: [2.75, 2.75, 4.3] },
  build:    { label: 'Hangar',          sub: 'Building',   at: [6.6, 4.4], tag: [6.7, 2.6, 2.3] },
  test:     { label: 'Test pad',        sub: 'Testing',    at: [3.0, 7.6], tag: [1.2, 8.9, 0] },
  publish:  { label: 'Runway',          sub: 'Publishing', at: [8.6, 8.8], tag: [4.0, 12.3, 0] },
  you:      { label: 'Terminal',        sub: 'Waiting on you', at: [10.2, 7.2], tag: [10.0, 5.6, 1.7] },
};
const PARK = [[5.2, 6.4], [5.9, 6.4], [6.6, 6.4], [7.3, 6.4], [5.2, 7.0], [5.9, 7.0]];
const STATE_COLOR = { working: '#F5B53D', done: '#3DBE7A', waiting: '#E2569F', idle: '#9AA7AE', error: '#E5534B' };

function scene() {
  const g = [];
  // ground and apron
  g.push(poly([iso(0, 0), iso(13, 0), iso(13, 12), iso(0, 12)], '#7FB069'));
  g.push(poly([iso(0, 12), iso(13, 12), iso(13, 12, -0.35), iso(0, 12, -0.35)], '#5E8A4C'));
  g.push(poly([iso(13, 0), iso(13, 12), iso(13, 12, -0.35), iso(13, 0, -0.35)], '#4E7640'));
  g.push(flat(2.2, 5.8, 7.2, 2.2, '#B9C2B5'));
  // runway with centerline and numbers
  g.push(flat(0.6, 9.4, 11.8, 1.7, '#3B4248', 0.01));
  for (let x = 1.6; x < 11.6; x += 1.1) g.push(flat(x, 10.18, 0.55, 0.14, '#F1F3F2', 0.02));
  g.push(flat(0.8, 9.6, 0.25, 1.3, '#F1F3F2', 0.02), flat(12.0, 9.6, 0.25, 1.3, '#F1F3F2', 0.02));
  // taxiway
  g.push(flat(8.4, 8.0, 0.9, 1.4, '#565E64', 0.01));
  // control tower
  g.push(box(2.2, 2.2, 0, 1.1, 1.1, 2.6, ['#E8ECEA', '#C9D0CD', '#AEB8B4']));
  g.push(box(1.95, 1.95, 2.6, 1.6, 1.6, 0.75, ['#5B8DB8', '#3E6E99', '#2F5A82']));
  g.push(box(1.85, 1.85, 3.35, 1.8, 1.8, 0.14, ['#E8ECEA', '#C9D0CD', '#AEB8B4']));
  g.push(`<circle class="ca-beacon" cx="${iso(2.75, 2.75, 3.75)[0]}" cy="${iso(2.75, 2.75, 3.75)[1]}" r="4" fill="#E2569F"/>`);
  // hangar
  g.push(box(5.0, 1.4, 0, 3.4, 2.4, 1.6, ['#C5CED3', '#9AA7AE', '#7F8D95']));
  g.push(poly([iso(5.5, 3.8, 0), iso(7.9, 3.8, 0), iso(7.9, 3.8, 1.25), iso(5.5, 3.8, 1.25)], '#3B4248'));
  for (let x = 5.7; x < 7.9; x += 0.4) g.push(poly([iso(x, 3.8, 0.05), iso(x + 0.02, 3.8, 0.05), iso(x + 0.02, 3.8, 1.2), iso(x, 3.8, 1.2)], '#4E575D'));
  // weather station: shed, pole, windsock
  g.push(box(9.6, 1.8, 0, 1.2, 1.0, 0.8, ['#F1E3C6', '#D8C59E', '#C0AC84']));
  const p0 = iso(11.3, 2.2, 0), p1 = iso(11.3, 2.2, 2.4);
  g.push(`<line x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}" stroke="#5B656B" stroke-width="3"/>`);
  g.push(`<g class="ca-sock" style="transform-origin:${p1[0]}px ${p1[1]}px"><polygon points="${p1[0]},${p1[1] - 5} ${p1[0] + 34},${p1[1] + 2} ${p1[0] + 34},${p1[1] + 8} ${p1[0]},${p1[1] + 6}" fill="#F08A3C"/><rect x="${p1[0] + 11}" y="${p1[1] - 3}" width="6" height="11" fill="#fff" opacity=".85"/></g>`);
  // test pad
  g.push(flat(1.9, 6.6, 2.4, 2.0, '#D6DBD3', 0.02));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) g.push(flat(2.0 + i * 0.55, 6.7 + j * 0.6, 0.55, 0.6, '#F5B53D', 0.03));
  g.push(box(4.4, 6.9, 0, 0.6, 0.5, 0.7, ['#5B656B', '#454E54', '#3A4247']));
  g.push(`<rect class="ca-screen" x="${iso(4.7, 7.4, 0.45)[0] - 6}" y="${iso(4.7, 7.4, 0.45)[1] - 5}" width="11" height="7" fill="#7DE3A6"/>`);
  // terminal
  g.push(box(8.3, 5.2, 0, 3.2, 1.4, 1.1, ['#EDEFEA', '#CED4CF', '#B6BEB8']));
  for (let x = 8.6; x < 11.3; x += 0.5) g.push(poly([iso(x, 6.6, 0.35), iso(x + 0.32, 6.6, 0.35), iso(x + 0.32, 6.6, 0.85), iso(x, 6.6, 0.85)], '#6FA3CC'));
  // trees
  for (const [x, y] of [[0.5, 5.6], [0.8, 4.0], [12.2, 5.4], [12.3, 7.6], [0.9, 7.9]]) {
    const b = iso(x, y, 0), t = iso(x, y, 0.9);
    g.push(`<line x1="${b[0]}" y1="${b[1]}" x2="${t[0]}" y2="${t[1]}" stroke="#6B4F35" stroke-width="4"/><circle cx="${t[0]}" cy="${t[1] - 8}" r="13" fill="#3F7D4A"/><circle cx="${t[0] - 6}" cy="${t[1] - 2}" r="9" fill="#4A8C55"/>`);
  }
  return g.join('');
}

function plane() {
  // a small top-view-ish plane drawn around 0,0, nose pointing down-right along the runway
  return `<g class="ca-plane"><g transform="rotate(30)">
    <ellipse cx="0" cy="0" rx="22" ry="5.5" fill="#F4F6F5" stroke="#8C979D" stroke-width="1"/>
    <polygon points="-4,-4 6,-4 2,-24 -6,-24" fill="#E2569F"/><polygon points="-4,4 6,4 2,24 -6,24" fill="#E2569F"/>
    <polygon points="-20,-1 -14,-1 -18,-10 -22,-10" fill="#1D5FA8"/><polygon points="-20,1 -14,1 -18,10 -22,10" fill="#1D5FA8"/>
    <circle cx="17" cy="0" r="2.2" fill="#2F5A82"/></g></g>`;
}

function bot(b, x, y, n) {
  const c = STATE_COLOR[b.state] || STATE_COLOR.idle;
  return `<g class="ca-bot ca-${b.state || 'idle'}" data-id="${esc(b.id)}" style="transform:translate(${x}px,${y}px)"><g transform="scale(1.45)">
    <ellipse cx="0" cy="2" rx="11" ry="4.5" fill="#000" opacity=".22"/>
    <g class="ca-body">
      <rect x="-9" y="-24" width="18" height="20" rx="6" fill="#F4F6F5" stroke="#5B656B" stroke-width="1.5"/>
      <rect x="-7" y="-20" width="14" height="8" rx="3" fill="#25303A"/>
      <circle class="ca-eye" cx="-3.2" cy="-16" r="1.7" fill="#7DE3FF"/><circle class="ca-eye" cx="3.2" cy="-16" r="1.7" fill="#7DE3FF"/>
      <line x1="0" y1="-24" x2="0" y2="-31" stroke="#5B656B" stroke-width="1.5"/>
      <circle class="ca-light" cx="0" cy="-33" r="3.4" fill="${c}"/>
      <rect x="-6" y="-7" width="12" height="3" rx="1.5" fill="${c}" opacity=".9"/>
      ${n ? `<circle cx="11" cy="-24" r="7" fill="#18232B" stroke="#fff" stroke-width="1.5"/><text x="11" y="-20.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">${n}</text>` : ''}
    </g></g></g>`;
}

const short = (t) => { t = String(t || ''); return t.length > 26 ? t.slice(0, 24).trimEnd() + '…' : t; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const ago = (iso) => {
  if (!iso) return 'never';
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'just now'; if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
};

// Pure renderer, so it can be tested outside Obsidian.
function renderAirport(root, status, onOpenNote) {
  root.empty ? root.empty() : (root.innerHTML = '');
  root.classList.add('ca-root');
  const st = status || { state: 'idle', bots: [], log: [] };
  const bots = (st.bots || []).slice(0, 12);
  const stale = st.state === 'working' && st.updated && (Date.now() - new Date(st.updated).getTime()) / 60000 > STALE_MIN;
  const headline = !status ? 'No status yet' : stale ? 'Quiet for a while' : ({ working: 'Claude is working', waiting: 'Waiting on you', idle: 'All quiet', done: 'Finished' }[st.state] || 'All quiet');

  let parked = 0; const occupancy = {};
  const placed = bots.map(b => {
    let x, y;
    if (b.state === 'idle' || !STATIONS[b.station]) { [x, y] = iso(...PARK[parked++ % PARK.length]); }
    else {
      const n = (occupancy[b.station] = (occupancy[b.station] || 0) + 1) - 1;
      [x, y] = iso(STATIONS[b.station].at[0] + n * 0.55, STATIONS[b.station].at[1] + n * 0.2);
    }
    return { b, x, y };
  });

  const wrap = document.createElement('div');
  wrap.className = 'ca-wrap';
  wrap.innerHTML = `
    <div class="ca-head">
      <div><div class="ca-title">Claude Airport</div>
        <div class="ca-status ${stale ? 'ca-stale' : 'ca-s-' + esc(st.state)}"><span class="ca-dot"></span>${esc(headline)}<span class="ca-ago">${status ? 'updated ' + ago(st.updated) : ''}</span></div></div>
    </div>
    ${st.current ? `<div class="ca-now"><b>Now:</b> ${esc(st.current)}</div>` : ''}
    ${stale ? `<div class="ca-note">No update for over ${STALE_MIN} minutes. Claude may have finished, paused, or lost the connection to this computer.</div>` : ''}
    <div class="ca-stage">
      <svg viewBox="0 0 ${VW} ${VH}" class="ca-svg" role="img" aria-label="Isometric airport with Claude's helper bots">${scene()}
        <g class="ca-plane-holder" style="transform:translate(${iso(2.2, 10.25, 0.05)[0]}px,${iso(2.2, 10.25, 0.05)[1]}px)">${plane()}</g>
        ${placed.map((p, i) => bot(p.b, p.x, p.y, p.b.state === 'idle' ? 0 : i + 1)).join('')}
      </svg>
      <div class="ca-bubbles">${placed.filter(p => p.b.id === (st.lead || (bots.find(b => b.state === 'working') || {}).id)).map(p =>
        `<div class="ca-bubble ca-b-${esc(p.b.state)}" title="${esc(p.b.task || '')}" style="left:${(p.x / VW * 100).toFixed(2)}%;top:${(p.y / VH * 100).toFixed(2)}%">${esc(short(p.b.task))}</div>`).join('')}</div>
    </div>
    <div class="ca-list">${bots.length ? bots.map(b => `
      <button class="ca-row" data-note="${esc(b.note || '')}" ${b.note ? '' : 'disabled'}>
        <span class="ca-pill" style="background:${STATE_COLOR[b.state] || STATE_COLOR.idle}">${b.state === 'idle' ? '' : bots.indexOf(b) + 1}</span>
        <span class="ca-name">${esc(b.name || b.id)}</span>
        <span class="ca-where">${b.state === 'idle' ? 'Parked' : esc((STATIONS[b.station] || {}).label || 'Parked')}</span>
        <span class="ca-task">${esc(b.task || (b.state === 'done' ? 'Done' : 'Idle'))}</span>
      </button>`).join('') : '<p class="ca-empty">No bots yet. When Claude starts a job, its helpers show up here.</p>'}</div>
    ${(st.log || []).length ? `<details class="ca-log" open><summary>Flight log</summary><ol>${st.log.slice(-10).reverse().map(l => `<li><time>${esc(new Date(l.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))}</time> ${esc(l.text)}</li>`).join('')}</ol></details>` : ''}
    <p class="ca-foot">Reads <code>${STATUS_PATH}</code>. This view only reads the file; it never sends anything anywhere.</p>`;
  root.appendChild(wrap);

  wrap.querySelectorAll('.ca-row[data-note]').forEach(el => el.addEventListener('click', () => el.dataset.note && onOpenNote && onOpenNote(el.dataset.note)));
  wrap.querySelectorAll('.ca-bot').forEach(el => el.addEventListener('click', () => {
    const b = bots.find(x => x.id === el.dataset.id); if (b && b.note && onOpenNote) onOpenNote(b.note);
  }));
  return wrap;
}

function takeoff(wrap) {
  const holder = wrap && wrap.querySelector('.ca-plane-holder');
  if (!holder || !holder.animate) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = iso(2.2, 10.25, 0.05), b = iso(8.5, 10.25, 0.05), c = iso(14, 10.25, 3.2);
  holder.animate([
    { transform: `translate(${a[0]}px,${a[1]}px)`, opacity: 1 },
    { transform: `translate(${b[0]}px,${b[1]}px)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${c[0]}px,${c[1]}px) scale(.55)`, opacity: 0 },
  ], { duration: 3200, easing: 'ease-in' });
}

class AirportView extends ItemView {
  constructor(leaf, plugin) { super(leaf); this.plugin = plugin; this.lastDone = null; this.lastRaw = null; }
  getViewType() { return VIEW; }
  getDisplayText() { return 'Claude Airport'; }
  getIcon() { return 'plane'; }
  async onOpen() { await this.refresh(true); }
  async refresh(force) {
    let status = null, raw = null;
    try {
      if (await this.app.vault.adapter.exists(STATUS_PATH)) { raw = await this.app.vault.adapter.read(STATUS_PATH); status = JSON.parse(raw); }
    } catch (e) { status = { state: 'error', current: 'The status file could not be read: ' + e.message, bots: [], log: [] }; }
    if (!force && raw === this.lastRaw) { const a = this.contentEl.querySelector('.ca-ago'); if (a && status) a.textContent = 'updated ' + ago(status.updated); return; }
    this.lastRaw = raw;
    const wrap = renderAirport(this.contentEl, status, (n) => this.app.workspace.openLinkText(n, '', false));
    const done = (status && status.completed) || 0;
    if (this.lastDone !== null && done > this.lastDone) takeoff(wrap);
    this.lastDone = done;
  }
}

class ClaudeAirport extends Plugin {
  async onload() {
    this.registerView(VIEW, (leaf) => new AirportView(leaf, this));
    this.addRibbonIcon('plane', 'Open Claude Airport', () => this.activate());
    this.addCommand({ id: 'open', name: 'Open Claude Airport', callback: () => this.activate() });
    const onChange = (f) => { if (f && f.path === STATUS_PATH) this.views().forEach(v => v.refresh()); };
    this.registerEvent(this.app.vault.on('modify', onChange));
    this.registerEvent(this.app.vault.on('create', onChange));
    this.registerInterval(window.setInterval(() => this.views().forEach(v => v.refresh()), 15000));
  }
  views() { return this.app.workspace.getLeavesOfType(VIEW).map(l => l.view).filter(v => v instanceof AirportView); }
  async activate() {
    let leaf = this.app.workspace.getLeavesOfType(VIEW)[0];
    if (!leaf) { leaf = this.app.workspace.getRightLeaf(false) || this.app.workspace.getLeaf(true); await leaf.setViewState({ type: VIEW, active: true }); }
    this.app.workspace.revealLeaf(leaf);
  }
}

module.exports = ClaudeAirport;
module.exports.renderAirport = renderAirport;
module.exports.takeoff = takeoff;
