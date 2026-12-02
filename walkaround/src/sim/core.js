// Simulation core. One state object, systems that step it every frame, and modes that decide which
// systems run and what the learner can touch. The 3D model only reads the state, so new modes
// (Engine Testing, Aerodynamics) plug in here without touching the airplane or camera code.
export class Sim {
  constructor(state) { this.state = state; this.systems = []; this.modes = new Map(); this.mode = null; this.handlers = {}; }
  add(system) { this.systems.push(system); if (system.init) system.init(this.state, this); return this; }
  system(id) { return this.systems.find((s) => s.id === id); }
  step(dt) {
    const h = Math.min(dt, 0.05); // fixed-ish step keeps the models stable on slow frames
    for (const s of this.systems) if (s.enabled !== false) s.step(h, this.state, this);
    if (this.mode && this.mode.update) this.mode.update(h, this.state, this);
  }
  defineMode(mode) { this.modes.set(mode.id, mode); return this; }
  setMode(id, ctx) {
    const next = this.modes.get(id); if (!next || next === this.mode) return;
    if (this.mode && this.mode.exit) this.mode.exit(this.state, this, ctx);
    this.mode = next;
    for (const s of this.systems) s.enabled = !next.systems || next.systems.includes(s.id) || s.always;
    if (next.enter) next.enter(this.state, this, ctx);
    this.emit('mode', id);
  }
  on(evt, fn) { (this.handlers[evt] ||= []).push(fn); }
  emit(evt, v) { for (const fn of this.handlers[evt] || []) fn(v); }
}
