// On a phone, a question of Sections 8 and 9 stands under its picture. There is room for one picture, so this small bar over
// it swaps the 3D view and the chart, and makes the picture bigger. The page's own style sheet does the rest with the classes
// pic-chart and pic-big on the body; the bar shows itself only on a phone, while a question is on the card (.qpic).
export function picBar({ onChange } = {}) {
  const bar = document.createElement('div'); bar.className = 'qpic'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'The picture above the question');
  bar.innerHTML = '<button type="button" data-v="3d">3D view</button><button type="button" data-v="chart">Chart</button><button type="button" data-v="big">Bigger</button>';
  const cl = document.body.classList, state = () => ({ chart: cl.contains('pic-chart'), big: cl.contains('pic-big') });
  function draw() { const s = state(); for (const b of bar.children) { const on = b.dataset.v === 'big' ? s.big : (b.dataset.v === 'chart') === s.chart; b.setAttribute('aria-pressed', String(on)); if (b.dataset.v === 'big') b.textContent = s.big ? 'Smaller' : 'Bigger'; } }
  function set({ chart = state().chart, big = state().big } = {}) { cl.toggle('pic-chart', chart); cl.toggle('pic-big', big); draw(); onChange?.(state()); }
  bar.addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.v; if (!v) return; if (v === 'big') set({ big: !state().big }); else set({ chart: v === 'chart' }); });
  document.body.appendChild(bar); draw();
  return { set, state };
}
