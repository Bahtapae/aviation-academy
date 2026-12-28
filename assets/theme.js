/* Light or dark, for every page of the site. Loaded in the <head>, before anything is drawn, so a dark page never flashes
   white. The style sheets hold both colors (scripts/dark-css.mjs); here the page is told which one to use. The choice stays in
   this browser. A new visitor gets the light look. Pages listen for "aa:theme" on document, and ask AATheme.dark. */
(() => {
  const KEY = 'aa-theme', root = document.documentElement, BAR = { light: '#2A7FCE', dark: '#15181A' };
  const saved = () => { try { return localStorage.getItem(KEY) === 'dark'; } catch { return false; } };
  const meta = (name, content) => { let m = document.querySelector(`meta[name="${name}"]`); if (!m) { m = document.createElement('meta'); m.name = name; document.head.append(m); } m.content = content; };
  let dark = false;
  function apply(on, tell) {
    dark = on; const t = on ? 'dark' : 'light';
    root.dataset.theme = t; root.style.colorScheme = t; meta('color-scheme', t); meta('theme-color', BAR[t]);
    for (const b of document.querySelectorAll('.theme-btn')) b.setAttribute('aria-pressed', String(on));
    if (tell) document.dispatchEvent(new CustomEvent('aa:theme', { detail: { dark: on } }));
  }
  function set(on) { try { localStorage.setItem(KEY, on ? 'dark' : 'light'); } catch { /* it still changes this page */ } apply(on, true); }
  window.AATheme = { get dark() { return dark; }, set, toggle: () => set(!dark) };
  apply(saved(), false);

  // the button: <button class="theme-btn" …></button> in the bar of every page; its look and its pictures come from here
  const CSS = `.theme-btn.theme-btn.theme-btn{display:grid;place-items:center;flex:none;box-sizing:border-box;width:36px;min-width:36px;height:36px;min-height:36px;padding:0;border:0;border-radius:8px;background:none;color:inherit;box-shadow:none;cursor:pointer}
.theme-btn.theme-btn.theme-btn:hover{background:rgba(127,140,150,.2)}
@media print{html[data-theme]{color-scheme:light!important}}
.theme-btn svg{display:block}.theme-btn .ic-sun,[data-theme=dark] .theme-btn .ic-moon{display:none}[data-theme=dark] .theme-btn .ic-sun{display:inline}
.theme-btn.theme-btn.theme-btn.alone{position:fixed;z-index:60;top:calc(12px + env(safe-area-inset-top,0px));right:calc(12px + env(safe-area-inset-right,0px));background:#fff;color:#14181B;border:1px solid #DAE0E3}
[data-theme=dark] .theme-btn.theme-btn.theme-btn.alone{background:#23282C;color:#EDF0F2;border-color:#3A4147}`;
  { const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); } // before the page's own styles, which may change it
  const ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path class="ic-moon" fill="currentColor" d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a.6.6 0 0 0-.8-.7 9.7 9.7 0 1 0 12.6 12.6.6.6 0 0 0-.7-.8Z"/><g class="ic-sun" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none"/><path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5 7 7M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5"/></g></svg>';
  function ready() {
    for (const b of document.querySelectorAll('.theme-btn')) { if (!b.firstElementChild) b.innerHTML = ICON; b.setAttribute('aria-pressed', String(dark)); }
    document.addEventListener('click', (e) => { if (e.target.closest?.('.theme-btn')) set(!dark); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  addEventListener('storage', (e) => { if (e.key === KEY) apply(saved(), true); });          // another tab changed it
  addEventListener('pageshow', (e) => { if (e.persisted && saved() !== dark) apply(saved(), true); }); // back from another page
})();
