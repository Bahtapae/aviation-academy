// Claude Airport 2.0: Obsidian plugin entry. Read-only: it reads one status file and never writes or sends anything.
import { Plugin, ItemView } from 'obsidian';
import { AirportPanel, STATUS_PATH, ago } from './ui.js';

const VIEW = 'claude-airport-view';
const isNight = () => document.body.classList.contains('theme-dark');

class AirportView extends ItemView {
  constructor(leaf) { super(leaf); this.lastRaw = null; this.panel = null; }
  getViewType() { return VIEW; }
  getDisplayText() { return 'Claude Airport'; }
  getIcon() { return 'plane'; }
  async onOpen() { this.build(); await this.refresh(true); }
  async onClose() { if (this.panel) this.panel.dispose(); this.panel = null; }
  build() {
    if (this.panel) this.panel.dispose();
    this.night = isNight();
    this.panel = new AirportPanel(this.contentEl, { night: this.night, onOpenNote: (n) => this.app.workspace.openLinkText(n, '', false) });
    this.lastRaw = null;
  }
  async rebuildIfThemeChanged() { if (isNight() !== this.night) { const done = this.panel && this.panel.lastDone; this.build(); this.panel.lastDone = done; await this.refresh(true); } }
  async refresh(force) {
    if (!this.panel) return;
    let status = null, raw = null;
    try {
      if (await this.app.vault.adapter.exists(STATUS_PATH)) { raw = await this.app.vault.adapter.read(STATUS_PATH); status = JSON.parse(raw); }
    } catch (e) { status = { state: 'error', current: 'The status file could not be read: ' + e.message, bots: [], log: [] }; }
    if (!force && raw === this.lastRaw) { const s = this.contentEl.querySelector('.ca3-sub'); if (s && status) s.textContent = s.textContent.replace(/updated .*$/, 'updated ' + ago(status.updated)); return; }
    this.lastRaw = raw;
    this.panel.update(status);
  }
}

export default class ClaudeAirport extends Plugin {
  async onload() {
    this.registerView(VIEW, (leaf) => new AirportView(leaf));
    this.addRibbonIcon('plane', 'Open Claude Airport', () => this.activate('tab'));
    this.addCommand({ id: 'open', name: 'Open Claude Airport in a tab', callback: () => this.activate('tab') });
    this.addCommand({ id: 'open-sidebar', name: 'Open Claude Airport in the sidebar', callback: () => this.activate('side') });
    const onChange = (f) => { if (f && f.path === STATUS_PATH) this.views().forEach(v => v.refresh()); };
    this.registerEvent(this.app.vault.on('modify', onChange));
    this.registerEvent(this.app.vault.on('create', onChange));
    this.registerEvent(this.app.workspace.on('css-change', () => this.views().forEach(v => v.rebuildIfThemeChanged())));
    this.registerInterval(window.setInterval(() => this.views().forEach(v => v.refresh()), 15000));
  }
  views() { return this.app.workspace.getLeavesOfType(VIEW).map(l => l.view).filter(v => v instanceof AirportView); }
  async activate(where) {
    let leaf = this.app.workspace.getLeavesOfType(VIEW)[0];
    if (!leaf) {
      leaf = where === 'side' ? (this.app.workspace.getRightLeaf(false) || this.app.workspace.getLeaf(true)) : this.app.workspace.getLeaf('tab');
      await leaf.setViewState({ type: VIEW, active: true });
    }
    this.app.workspace.revealLeaf(leaf);
  }
}
