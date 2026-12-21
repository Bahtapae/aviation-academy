// Test Yourself, Stage 2: close-up pictures of what the pilot sees during the walkaround, drawn as SVG so the detail that
// decides the answer (a bead of water at the bottom of a fuel sample, the oil level on the dipstick, cord showing through a
// tire's tread) is sharp on any screen. Each picture is drawn from the airplane's actual condition in this run.
// Drawings are illustrations: the dipstick and the fuel stick show the idea, not the exact markings of a real part.
const W = 340, H = 210;
const svg = (body, label, bg = '#20282f') => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" rx="10" fill="${bg}"/>${body}</svg>`;

// ---- the fuel sample, in a clear sampler cup. fuel: blue (100LL), green (100), jet (kerosene, almost clear); water: 0..1
// (the size of the water bead at the bottom); light: held up against the sky
export function sampleSVG({ fuel = 'blue', water = 0, sediment = false, light = false }) {
  const col = { blue: light ? '#3d9bff' : '#2f6fae', green: light ? '#39c46a' : '#2f7d4c', jet: light ? '#efe2b0' : '#8d8670' }[fuel];
  const op = light ? 0.62 : 0.42;
  const bg = light ? '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcdcff"/><stop offset="1" stop-color="#f4f9ff"/></linearGradient></defs><rect width="340" height="210" rx="10" fill="url(#sky)"/>'
    : '<defs><linearGradient id="ramp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4248"/><stop offset="1" stop-color="#262b30"/></linearGradient></defs><rect width="340" height="210" rx="10" fill="url(#ramp)"/>';
  const x0 = 125, x1 = 215, top = 34, bot = 186, lvl = 70;
  const wH = water > 0 ? 8 + water * 34 : 0, wTop = bot - wH;
  let b = bg;
  // liquid (fuel above, water below with its curved boundary)
  b += `<path d="M${x0 + 4} ${lvl} H${x1 - 4} V${bot - 10} Q${x1 - 4} ${bot - 2} ${x1 - 14} ${bot - 2} H${x0 + 14} Q${x0 + 4} ${bot - 2} ${x0 + 4} ${bot - 10} Z" fill="${col}" opacity="${op}"/>`;
  b += `<ellipse cx="170" cy="${lvl}" rx="41" ry="4" fill="${col}" opacity="${op + 0.15}"/>`;
  if (water > 0) {
    const edge = light ? 'rgba(255,255,255,.95)' : 'rgba(220,230,240,.35)';
    b += `<path d="M${x0 + 4} ${bot - 10} V${wTop + 6} Q170 ${wTop - 5} ${x1 - 4} ${wTop + 6} V${bot - 10} Q${x1 - 4} ${bot - 2} ${x1 - 14} ${bot - 2} H${x0 + 14} Q${x0 + 4} ${bot - 2} ${x0 + 4} ${bot - 10} Z" fill="${light ? '#eef6ff' : '#5a6670'}" opacity="${light ? 0.9 : 0.55}"/>`;
    b += `<path d="M${x0 + 5} ${wTop + 6} Q170 ${wTop - 5} ${x1 - 5} ${wTop + 6}" fill="none" stroke="${edge}" stroke-width="${light ? 2 : 1}"/>`;
    if (light) for (let i = 0; i < 5; i++) b += `<circle cx="${140 + i * 13}" cy="${wTop - 8 - (i % 2) * 7}" r="${2 + (i % 3)}" fill="#f4faff" opacity=".9"/>`;
  }
  if (sediment) for (let i = 0; i < 14; i++) b += `<circle cx="${x0 + 14 + ((i * 37) % 62)}" cy="${bot - 5 - (i % 3) * 2}" r="${1 + (i % 2)}" fill="#2a1d10" opacity=".9"/>`;
  // the cup: clear plastic with highlights, the probe on top
  b += `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="${bot - top}" rx="12" fill="rgba(255,255,255,${light ? 0.08 : 0.05})" stroke="rgba(235,245,255,${light ? 0.85 : 0.5})" stroke-width="2.2"/>`;
  b += `<rect x="${x0 + 8}" y="${top + 8}" width="7" height="${bot - top - 22}" rx="3.5" fill="rgba(255,255,255,${light ? 0.55 : 0.22})"/>`;
  b += `<rect x="${x1 - 14}" y="${top + 14}" width="3" height="${bot - top - 40}" rx="1.5" fill="rgba(255,255,255,${light ? 0.35 : 0.14})"/>`;
  b += `<rect x="163" y="14" width="14" height="22" rx="3" fill="#c9ced3" stroke="#8b939a"/><rect x="167" y="4" width="6" height="12" rx="2" fill="#aeb5bb"/>`;
  for (let i = 0; i < 6; i++) b += `<line x1="${x1 - 1}" x2="${x1 + 7}" y1="${top + 22 + i * 24}" y2="${top + 22 + i * 24}" stroke="rgba(235,245,255,.55)"/>`;
  const txt = light ? '#203040' : '#c4ccd4';
  b += `<text x="16" y="26" font-size="12" fill="${txt}" font-family="Archivo,sans-serif">${light ? 'Held up against the sky' : 'On the ramp, in the shade of the wing'}</text>`;
  return svg(b, `Fuel sample in a clear cup${light ? ', held up to the light' : ''}`);
}

// ---- the oil dipstick: level in quarts (4 to 8 marked); before it is wiped, oil splashed up the blade blurs the reading
export function dipstickSVG({ qt = 7, wiped = false }) {
  const y8 = 44, y4 = 176, yq = (q) => y4 - (q - 4) * ((y4 - y8) / 4);
  let b = '<defs><linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e979f"/><stop offset=".5" stop-color="#e5eaee"/><stop offset="1" stop-color="#7f8890"/></linearGradient><linearGradient id="oil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b4210"/><stop offset=".5" stop-color="#c98a2c"/><stop offset="1" stop-color="#5d3a0e"/></linearGradient></defs>';
  b += '<rect x="145" y="8" width="50" height="16" rx="4" fill="#2f3336" stroke="#555"/><rect x="160" y="22" width="20" height="10" fill="#444"/>';
  b += `<rect x="158" y="30" width="24" height="${y4 + 14 - 30}" rx="3" fill="url(#steel)"/>`;
  const lvl = yq(qt);
  b += `<rect x="158" y="${lvl}" width="24" height="${y4 + 14 - lvl}" rx="3" fill="url(#oil)" opacity=".92"/>`;
  b += `<path d="M158 ${lvl} q6 -3 12 0 t12 0" fill="none" stroke="#e9b35a" stroke-width="1.4" opacity=".8"/>`;
  if (!wiped) { for (let i = 0; i < 6; i++) b += `<ellipse cx="${163 + (i * 7) % 16}" cy="${y8 + 6 + i * 15}" rx="${3 + (i % 3)}" ry="${5 + (i % 2) * 4}" fill="#b07a26" opacity=".75"/>`; }
  for (let q = 4; q <= 8; q++) { const y = yq(q); b += `<line x1="150" x2="190" y1="${y}" y2="${y}" stroke="#20262b" stroke-width="1.6"/><text x="${q % 2 ? 132 : 198}" y="${y + 4}" font-size="13" fill="#dfe6ec" font-family="IBM Plex Mono,monospace">${q}</text>`; }
  b += '<text x="16" y="26" font-size="12" fill="#c4ccd4" font-family="Archivo,sans-serif">Quarts (illustration)</text>';
  b += `<text x="16" y="198" font-size="12" fill="#c4ccd4" font-family="Archivo,sans-serif">${wiped ? 'Wiped, pushed fully in, pulled again' : 'First pull: oil splashed up the blade'}</text>`;
  return svg(b, `Oil dipstick, ${wiped ? 'a clean reading' : 'oil smeared up the blade'}`);
}

// ---- a main wheel tire: tread view or side view. cond: ok, low (under-inflated), cord (worn to the cord)
export function tireSVG({ cond = 'ok', view = 'tread' }) {
  let b = '<defs><linearGradient id="rub" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#141618"/><stop offset=".5" stop-color="#2c3034"/><stop offset="1" stop-color="#121416"/></linearGradient></defs>';
  if (view === 'tread') {
    b += '<rect x="80" y="20" width="180" height="170" rx="30" fill="url(#rub)"/>';
    for (const x of [122, 170, 218]) b += `<rect x="${x - 4}" y="20" width="8" height="170" fill="#0a0b0c"/>`;
    if (cond === 'cord') {
      b += '<path d="M96 88 Q170 70 244 88 L244 132 Q170 150 96 132 Z" fill="#b9a68a"/>';
      for (let i = 0; i < 22; i++) b += `<line x1="${98 + i * 7}" y1="88" x2="${108 + i * 7}" y2="134" stroke="#8a7658" stroke-width="1.4"/>`;
      for (let i = 0; i < 22; i++) b += `<line x1="${108 + i * 7}" y1="88" x2="${98 + i * 7}" y2="134" stroke="#d6c7ad" stroke-width="0.9"/>`;
      b += '<path d="M96 88 Q170 70 244 88" fill="none" stroke="#3a3f44" stroke-width="3"/><path d="M96 132 Q170 150 244 132" fill="none" stroke="#3a3f44" stroke-width="3"/>';
    }
    if (cond === 'low') b += '<text x="170" y="112" font-size="12" fill="#8f979e" text-anchor="middle" font-family="Archivo,sans-serif">tread looks normal</text>';
    b += `<text x="16" y="26" font-size="12" fill="#c4ccd4" font-family="Archivo,sans-serif">The tread, where it meets the ground</text>`;
  } else {
    const flat = cond === 'low' ? 26 : 6;
    b += '<rect x="0" y="176" width="340" height="34" fill="#3b4045"/>';
    b += `<path d="M170 ${30} a70 70 0 1 1 -0.1 0 Z" fill="none"/>`;
    b += `<path d="M${170 - 70} ${106} a70 70 0 0 1 140 0 L${170 + 70 + (flat - 6) * 0.9} ${176 - 8} Q170 ${176 + 2} ${170 - 70 - (flat - 6) * 0.9} ${176 - 8} Z" fill="url(#rub)"/>`;
    b += `<path d="M${170 - 70 - (flat - 6) * 0.9} ${168} Q170 ${178} ${170 + 70 + (flat - 6) * 0.9} ${168}" fill="none" stroke="#0c0d0e" stroke-width="2"/>`;
    b += '<circle cx="170" cy="106" r="34" fill="#9aa3ab" stroke="#6d757c" stroke-width="3"/><circle cx="170" cy="106" r="9" fill="#5c646b"/>';
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; b += `<circle cx="${170 + Math.cos(a) * 21}" cy="${106 + Math.sin(a) * 21}" r="2.6" fill="#596168"/>`; }
    b += `<text x="16" y="26" font-size="12" fill="#c4ccd4" font-family="Archivo,sans-serif">From the side: how it sits on the ramp</text>`;
    if (cond === 'low') b += '<text x="170" y="200" font-size="12" fill="#ffcf7a" text-anchor="middle" font-family="Archivo,sans-serif">The bottom of the tire bulges out</text>';
  }
  return svg(b, `Main wheel tire, ${view === 'tread' ? 'tread' : 'side view'}`);
}

// ---- the elevator trim tab's push rod at its horn: nut and cotter pin, and how much the tab moves by hand
export function tabSVG({ cond = 'ok', wiggle = false }) {
  let b = '<defs><linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f5f6"/><stop offset="1" stop-color="#c9cfd3"/></linearGradient></defs>';
  b += '<rect x="14" y="40" width="312" height="84" fill="url(#skin)"/>';
  const tilt = wiggle && cond === 'loose' ? 6 : 0;
  b += `<g transform="rotate(${tilt} 190 124)"><rect x="190" y="124" width="120" height="44" fill="#e3e7ea" stroke="#9aa3aa"/></g>`;
  b += '<line x1="14" y1="124" x2="326" y2="124" stroke="#7d868d" stroke-width="2"/>';
  for (let i = 0; i < 12; i++) b += `<circle cx="${30 + i * 25}" cy="52" r="1.6" fill="#8a9298"/>`;
  b += '<rect x="230" y="134" width="12" height="18" fill="#9aa3aa"/>';
  b += '<line x1="236" y1="143" x2="120" y2="182" stroke="#6f777e" stroke-width="5" stroke-linecap="round"/>';
  b += '<circle cx="236" cy="143" r="7" fill="#b7bec4" stroke="#5f676e" stroke-width="1.5"/>';
  if (cond !== 'loose') b += '<path d="M231 143 h10 M236 138 v10" stroke="#3b4248" stroke-width="1.5"/><path d="M243 140 q8 3 4 10" fill="none" stroke="#c9a23a" stroke-width="2"/>';
  else b += '<circle cx="248" cy="150" r="5" fill="#b7bec4" stroke="#5f676e"/><text x="258" y="196" font-size="11.5" fill="#ffcf7a" font-family="Archivo,sans-serif">no cotter pin, nut backed off</text>';
  b += `<text x="16" y="26" font-size="12" fill="#c4ccd4" font-family="Archivo,sans-serif">Right elevator, trim tab and its push rod</text>`;
  if (wiggle) b += `<text x="16" y="198" font-size="12" fill="${cond === 'loose' ? '#ffcf7a' : '#9fe3b5'}" font-family="Archivo,sans-serif">${cond === 'loose' ? 'The tab moves freely by hand: there is play in it' : 'The tab is firm: no play'}</text>`;
  return svg(b, 'Elevator trim tab close-up');
}

// ---- the pitot tube from the front: the red cover, a clear opening, or an insect nest in it
export function pitotSVG({ cover = false, blocked = false }) {
  let b = '<rect x="0" y="0" width="340" height="60" rx="10" fill="#e9edf0"/><rect x="0" y="50" width="340" height="10" fill="#cfd5d9"/>';
  b += '<rect x="150" y="58" width="40" height="40" fill="#bfc6cb"/>';
  b += '<circle cx="170" cy="130" r="42" fill="#c7ced3" stroke="#8a939a" stroke-width="3"/>';
  if (cover) {
    b += '<circle cx="170" cy="130" r="46" fill="#d62a1f" stroke="#8f1510" stroke-width="3"/>';
    b += '<path d="M200 160 q40 20 30 46 l26 -6 q8 -30 -40 -50 Z" fill="#d62a1f"/><text x="236" y="196" font-size="8.5" fill="#fff" transform="rotate(-62 236 196)" font-family="Archivo,sans-serif" font-weight="700">REMOVE BEFORE FLIGHT</text>';
  } else if (blocked) {
    b += '<circle cx="170" cy="130" r="22" fill="#7a5a36"/>';
    for (let i = 0; i < 9; i++) b += `<circle cx="${160 + (i * 7) % 22}" cy="${120 + (i * 11) % 22}" r="${2 + (i % 3)}" fill="#5d4126"/>`;
    b += '<text x="170" y="196" font-size="12" fill="#ffcf7a" text-anchor="middle" font-family="Archivo,sans-serif">Dried mud in the opening (a wasp nest)</text>';
  } else b += '<circle cx="170" cy="130" r="22" fill="#121416"/><circle cx="163" cy="122" r="5" fill="#2a2f33"/>';
  b += `<text x="16" y="26" font-size="12" fill="#3a434a" font-family="Archivo,sans-serif">Pitot tube, under the left wing, from the front</text>`;
  return svg(b, 'Pitot tube from the front', '#9aa5ad');
}

// ---- the fuel tanks: a calibrated stick dipped in each tank (gallons in that tank), and the cockpit gauges
export function fuelSVG({ L = 20, R = 20, dipped = { L: false, R: false } }) {
  let b = '';
  const stick = (x, gal, on, name) => {
    let s = `<rect x="${x}" y="30" width="26" height="150" rx="4" fill="rgba(235,245,255,.12)" stroke="rgba(235,245,255,.6)"/>`;
    if (on) { const h = Math.min(1, gal / 26.5) * 146; s += `<rect x="${x + 2}" y="${178 - h}" width="22" height="${h}" rx="3" fill="#3d9bff" opacity=".75"/>`; }
    for (let g = 0; g <= 25; g += 5) { const y = 178 - (g / 26.5) * 146; s += `<line x1="${x + 26}" x2="${x + 34}" y1="${y}" y2="${y}" stroke="#c4ccd4"/><text x="${x + 37}" y="${y + 4}" font-size="11" fill="#c4ccd4" font-family="IBM Plex Mono,monospace">${g}</text>`; }
    s += `<text x="${x + 13}" y="198" font-size="12" fill="#dfe6ec" text-anchor="middle" font-family="Archivo,sans-serif">${name}</text>`;
    s += on ? `<text x="${x + 13}" y="22" font-size="13" fill="#9fd0ff" text-anchor="middle" font-family="IBM Plex Mono,monospace">${gal.toFixed(0)} gal</text>` : `<text x="${x + 13}" y="22" font-size="11" fill="#8f979e" text-anchor="middle" font-family="Archivo,sans-serif">not dipped</text>`;
    return s;
  };
  b += stick(60, L, dipped.L, 'Left tank') + stick(210, R, dipped.R, 'Right tank');
  b += '<text x="170" y="104" font-size="11" fill="#8f979e" text-anchor="middle" font-family="Archivo,sans-serif">gallons</text>';
  return svg(b, 'Fuel stick readings for the two tanks');
}
