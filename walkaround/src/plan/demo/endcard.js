// Demo "endcard": the 2-second Aviationary end card every module video ends with. Same file, same timing, every time.
export const endCard = {
  id: 'endcard',
  title: 'Aviationary end card',
  duration: 2.25,
  // cfg.sub: the course part under the name (default: this module's own, so the planning videos' card is unchanged)
  setup(stage, D, cfg = {}) {
    const subText = String(cfg.sub || 'Plan a Complete Flight').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    stage.innerHTML = `<div class="dm endcard"><div class="ec-in"><span class="ec-mark" aria-hidden="true"></span><p class="ec-name">Aviationary</p><p class="ec-sub">${subText}</p></div></div>`;
    const inner = stage.querySelector('.ec-in'), sub = stage.querySelector('.ec-sub');
    const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 3));
    this.seek = (t) => {
      // the card itself holds still: the dissolve into it is the one transition style; only a slow settle here
      const k = ease(Math.min(1, t / 1.2));
      inner.style.transform = `scale(${(0.97 + 0.03 * k).toFixed(4)})`;
      sub.style.opacity = String(Math.min(1, Math.max(0, (t - 0.25) / 0.6)));
    };
    return this;
  },
};
