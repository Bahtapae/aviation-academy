/* Aviation Academy: which page this is, the course outline and the settings. Every page is a real address: the front page
   (index.html), one page for each section (course/<id>/) and the text pages (how-it-works/, sources/), all made from
   index.html by scripts/build-pages.mjs. <html data-page> says which one it is. Progress lives in this browser only. */
(() => {
  'use strict';
  const C = window.AACourse, $main = document.getElementById('main'), root = document.documentElement;
  const page = root.dataset.page || 'home', section = root.dataset.section;
  const storageOk = (() => { try { localStorage.setItem('aa-probe', '1'); localStorage.removeItem('aa-probe'); return true; } catch { return false; } })();
  const notice = storageOk ? '' : '<p class="notice">This browser isn’t saving progress (private mode or blocked storage). You can still study, but your progress will be gone when you close the tab.</p>';
  // the first lesson drafts are not part of the course; the owner can still open them with developer mode on
  const DRAFTS = new Set(['lesson', 'concept', 'review', 'map', 'drafts', 'milestones', 'evidence', 'draft-sources']);
  const missing = () => { root.classList.remove('is-home'); $main.innerHTML = '<section class="page"><h1>Page not found</h1><p>That page doesn’t exist.</p><p><a class="btn" href="#/">Go to the front page</a></p></section>'; };

  // ---------- the front page and the old links ----------
  function home() {
    const parts = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean).map(decodeURIComponent);
    if (!parts.length) return C.renderHome($main, notice);
    if (parts[0] === 'course') { const s = C.resolve(parts[1] || 1); if (!s) return missing(); return location.replace(C.secHref(s.id) + (parts[2] ? `#part-${parts[2]}` : '')); }
    if (parts[0] === 'method') return location.replace('how-it-works/');
    if (parts[0] === 'sources') return location.replace('sources/');
    if (DRAFTS.has(parts[0])) {
      if (!C.isDev()) { history.replaceState(null, '', location.pathname + location.search); return C.renderHome($main, notice); }
      if (window.AADrafts) return window.AADrafts.show();
      const sc = document.createElement('script'); sc.src = 'assets/drafts.js'; sc.onload = () => window.AADrafts.show(); document.head.appendChild(sc); return;
    }
    if (parts[0].startsWith('s-')) return;   // a place inside a draft
    missing();
  }
  function show() {
    if (page === 'home') home();
    else if (page === 'section') { // the parts of the first Section 1 had places of their own on its page; they are in Study now
      if (section === 'becoming' && /^#part-\d$/.test(location.hash)) return location.replace(location.hash === '#part-4' ? 'becoming/#test' : 'becoming/#study/1');
      C.renderSection($main, section); if (notice) $main.insertAdjacentHTML('afterbegin', notice); }
    // a text page is already written in its HTML
  }

  // ---------- course outline ----------
  const dlg = document.getElementById('outline-dlg');
  const closeOutline = () => { if (dlg.open) dlg.close ? dlg.close() : dlg.removeAttribute('open'); };
  document.getElementById('outline-btn').addEventListener('click', () => {
    document.getElementById('outline-body').innerHTML = C.outlineHTML();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    dlg.querySelector('.outline a, .dlg-close')?.focus();
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('.dlg-close') || e.target.closest('a')) closeOutline(); });

  // ---------- settings ----------
  const sdlg = document.getElementById('settings-dlg'), erase = document.getElementById('erase'), eraseMsg = document.getElementById('erase-msg');
  // Developer mode is a convenience lock, not security: the site is static, so anyone reading its code can find the password.
  function paintDev() {
    const on = C.isDev();
    document.getElementById('dev-form').hidden = on; document.getElementById('dev-on').hidden = !on;
    root.classList.toggle('dev-mode', on);
  }
  function setDev(on) { try { on ? localStorage.setItem('aa-dev', '1') : localStorage.removeItem('aa-dev'); } catch { /* storage unavailable */ } paintDev(); if (page !== 'text') show(); }
  const unarm = () => { delete erase.dataset.armed; erase.textContent = 'Erase my progress'; };
  document.getElementById('settings-btn').addEventListener('click', () => {
    paintDev(); unarm(); eraseMsg.textContent = ''; document.getElementById('dev-msg').textContent = ''; document.getElementById('dev-pass').value = '';
    if (sdlg.showModal) sdlg.showModal(); else sdlg.setAttribute('open', '');
    sdlg.querySelector('.dlg-close').focus();
  });
  sdlg.addEventListener('click', (e) => { if (e.target === sdlg || e.target.closest('.dlg-close') || e.target.closest('a')) sdlg.close ? sdlg.close() : sdlg.removeAttribute('open'); });
  // two clicks: every section's answers, test scores and watched videos in this browser
  erase.addEventListener('click', () => {
    if (!erase.dataset.armed) { erase.dataset.armed = '1'; erase.textContent = 'Yes, erase everything'; eraseMsg.textContent = 'This erases your Study progress, test scores and watched videos in all sections. It can’t be undone.'; return; }
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('aviation-academy-')) localStorage.removeItem(k); } catch { /* storage unavailable */ }
    C.reset(); unarm(); eraseMsg.textContent = 'Your progress is erased.'; if (page !== 'text') show();
  });
  document.getElementById('dev-form').addEventListener('submit', (e) => {
    e.preventDefault(); const f = document.getElementById('dev-pass');
    if (f.value === '111') { setDev(true); document.getElementById('dev-off').focus(); }
    else { document.getElementById('dev-msg').textContent = 'That password is not right.'; f.select(); }
  });
  document.getElementById('dev-off').addEventListener('click', () => { setDev(false); document.getElementById('dev-pass').focus(); });
  paintDev();

  show();
  addEventListener('hashchange', () => { if (page === 'home') { closeOutline(); show(); } });
  // the student did something in a lesson and came back with the browser's Back button: draw the page again with the new progress
  addEventListener('pageshow', (e) => { document.querySelectorAll('.page-fade').forEach((n) => n.remove()); if (e.persisted && page !== 'text') show(); });
})();
