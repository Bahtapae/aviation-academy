// The numbers beside the picture of a flying exercise: name and text for a moment of a flight. Used in Study and in the videos.
const deg = (v) => `${Math.round(Math.abs(v))}°`, n0 = (v) => Math.round(v).toLocaleString('en-US');
export const HUD = {
  ias: ['Airspeed', (q) => `${Math.round(q.ias)} kt`], alt: ['Altitude', (q) => `${n0(q.alt / 10) * 1 ? n0(Math.round(q.alt / 10) * 10) : n0(q.alt)} ft`], agl: ['Above the ground', (q) => `${n0(Math.max(0, Math.round(q.up / .3048 / (q.up > 60 ? 10 : 1)) * (q.up > 60 ? 10 : 1)))} ft`],
  bank: ['Bank', (q) => (Math.abs(q.bank) < 1 ? 'level' : `${deg(q.bank)} ${q.bank > 0 ? 'right' : 'left'}`)], g: ['Load', (q) => `${q.nz.toFixed(1)} g`], hdg: ['Heading', (q) => `${String(Math.round(q.hdg) % 360 || 360).padStart(3, '0')}°`], gs: ['Groundspeed', (q) => `${Math.round(q.gs)} kt`],
  vs: ['Climb', (q) => `${q.vs > 0 ? '+' : ''}${n0(Math.round(q.vs / 20) * 20)} ft/min`], thr: ['Power', (q) => `${Math.round(q.thr * 100)}%`], pitch: ['Nose', (q) => (Math.abs(q.pitch) < 1 ? 'level' : `${deg(q.pitch)} ${q.pitch > 0 ? 'up' : 'down'}`)], aoa: ['Angle of attack', (q) => deg(Math.max(0, q.alpha))],
  rpm: ['Engine', (q) => `${n0(Math.round((q.rpm || 0) / 10) * 10)} RPM`],
};
