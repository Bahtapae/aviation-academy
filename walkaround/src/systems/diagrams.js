// Section 4's schematic cards: the logic of each system, drawn beside the airplane. The 3D model shows where things
// are; these show how they connect. Every card is a simplified teaching diagram and says so. Each box can carry the
// names of the model's parts it stands for, so choosing it on the card highlights it on the Cessna and the reverse.
//
// Line styles (the legend on each card): fuel solid amber, oil solid brown, electrical current solid red-orange,
// a switch or lever working something at a distance thin dashed grey, pitot pressure solid green, static pressure
// dashed blue, vacuum (suction) dotted violet, air solid teal, exhaust thick grey. A line that crosses another has a
// gap (a light halo is drawn under every line). Things that flow (fuel, oil, current, air) have moving dashes in the
// direction of flow; pitot and static lines do not: their shade is the pressure in them, and a change sends one pulse
// to the instrument, where it stops.
import { GLASS } from './glass.js';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const f = (n) => Math.round(n * 10) / 10;
export const KIND = {
  fuel: { c: '#C98A00', w: 4, name: 'Fuel' }, oil: { c: '#7A4A21', w: 4, name: 'Oil' }, elec: { c: '#D9480F', w: 3, name: 'Electric current' },
  ctl: { c: '#6A757C', w: 1.6, dash: '4 3', name: 'Switch or control' }, pitot: { c: '#1E8A4C', w: 4, name: 'Pitot (ram) pressure' }, static: { c: '#1D5FA8', w: 4, dash: '7 4', name: 'Static pressure' },
  vac: { c: '#7A4DB3', w: 3.5, dash: '1.5 3.5', cap: 'round', name: 'Vacuum (suction)' }, air: { c: '#0E7C86', w: 4, name: 'Air' }, hot: { c: '#C2410C', w: 4, name: 'Heated air' }, exh: { c: '#5C646B', w: 6, name: 'Exhaust' },
  data: { c: '#22303A', w: 3.4, name: 'Data to the screens' },
  brake: { c: '#B3261E', w: 3, dash: '8 3 2 3', name: 'Brake fluid pressure' }, mech: { c: '#18232B', w: 2, name: 'Cable or rod' },
};
const node = (id, x, y, label, o = {}) => ({ id, x, y, label, w: o.w ?? 70, h: o.h ?? 24, shape: o.shape || 'box', sub: o.sub, part: o.part, tag: o.tag, fs: o.fs });
const wire = (id, kind, pts, o = {}) => ({ id, kind, pts, order: o.order ?? 0, arrow: o.arrow ?? (kind !== 'ctl' && kind !== 'pitot' && kind !== 'static' && kind !== 'mech'), label: o.label, lx: o.lx, ly: o.ly, end: o.end });
const pathD = (pts) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L');

// ---------------------------------------------------------------- the cards ----------------------------------------------
export const DIAGRAMS = {
  // ---- the two screens of a glass cockpit (glass.js) ----
  glass: GLASS,
  // ---- electrical: battery, alternator, one bus, a few things it feeds (the 172S has more buses and breakers) ----
  elec: {
    title: 'Electrical power', w: 380, h: 250, legend: ['elec', 'ctl'],
    note: 'Simplified: the 172S has more buses and circuit breakers than this.',
    nodes: [
      node('battery', 12, 98, 'Battery', { w: 62, h: 34, part: ['Battery'] }),
      node('ammeter', 104, 115, 'A', { shape: 'gauge', w: 26, h: 26, sub: 'Ammeter', part: ['Vacuum_Ammeter_Gauge'] }),
      node('contactor', 140, 99, 'Battery', { w: 58, h: 32, fs: 10, sub: 'contactor', part: ['Master_Contactor'] }),
      node('batsw', 142, 44, 'BAT', { shape: 'switch', w: 54, h: 24, part: ['Master_Switch_BAT'] }),
      node('bus', 212, 26, 'Bus', { shape: 'bar', w: 10, h: 206 }),
      node('alternator', 12, 182, 'Alternator', { shape: 'round', w: 66, h: 34, part: ['Alternator', 'Alternator_Belt'] }),
      node('altcb', 112, 186, 'ALT FLD', { shape: 'cb', w: 44, h: 24, fs: 9 }),
      node('altsw', 142, 146, 'ALT', { shape: 'switch', w: 54, h: 24, part: ['Master_Switch_ALT'] }),
      node('fuelg', 290, 28, 'Fuel gauges', { w: 82, h: 22, part: ['Fuel_Quantity_Gauge'] }),
      node('bcn', 290, 62, 'Beacon', { w: 82, h: 22, part: ['Beacon_Light'] }),
      node('bcnsw', 246, 62, 'BCN', { shape: 'switch', w: 34, h: 22, fs: 9, part: ['Beacon_Switch'] }),
      node('flaps', 290, 96, 'Flap motor', { w: 82, h: 22, part: ['Flap_Motor'] }),
      node('pitot', 290, 130, 'Pitot heat', { w: 82, h: 22, part: ['Pitot_Tube'] }),
      node('pitotsw', 246, 130, 'PITOT', { shape: 'switch', w: 34, h: 22, fs: 8.5, part: ['Pitot_Heat_Switch'] }),
      node('tc', 290, 164, 'Turn coordinator', { w: 82, h: 22, fs: 9.5, part: ['Turn_Coordinator'] }),
      node('avsw', 246, 198, 'AVN', { shape: 'switch', w: 34, h: 22, fs: 9, part: ['Avionics_Master_BUS1', 'Avionics_Master_BUS2'] }),
      node('radios', 290, 198, 'Radios', { w: 82, h: 22, sub: 'avionics bus', part: ['NavCom_1', 'NavCom_2', 'GPS_Receiver', 'Transponder', 'Audio_Panel'] }),
    ],
    wires: [
      wire('w-bat', 'elec', [[74, 115], [104, 115]], { order: 1, arrow: false }), wire('w-amm', 'elec', [[130, 115], [140, 115]], { order: 1, arrow: false }),
      wire('w-con', 'elec', [[198, 115], [212, 115]], { order: 2 }),
      wire('c-bat', 'ctl', [[169, 68], [169, 99]], { order: 1 }),
      wire('w-alt', 'elec', [[78, 199], [112, 199]], { order: 3, arrow: false }), wire('w-altcb', 'elec', [[156, 199], [212, 199]], { order: 3 }),
      wire('c-alt', 'ctl', [[169, 170], [169, 186]], { order: 3 }),
      wire('d-fuel', 'elec', [[222, 39], [290, 39]], { order: 4 }), wire('d-bcn', 'elec', [[222, 73], [246, 73]], { order: 4, arrow: false }), wire('d-bcn2', 'elec', [[280, 73], [290, 73]], { order: 4 }),
      wire('d-flaps', 'elec', [[222, 107], [290, 107]], { order: 4 }), wire('d-pitot', 'elec', [[222, 141], [246, 141]], { order: 4, arrow: false }), wire('d-pitot2', 'elec', [[280, 141], [290, 141]], { order: 4 }),
      wire('d-tc', 'elec', [[222, 175], [290, 175]], { order: 4 }), wire('d-av', 'elec', [[222, 209], [246, 209]], { order: 4, arrow: false }), wire('d-av2', 'elec', [[280, 209], [290, 209]], { order: 4 }),
    ],
    sync(sys, q) {
      const { c, el, e, ind, k } = sys, bus = el.bus;
      q.sw('batsw', c.bat); q.sw('altsw', c.alt); q.sw('bcnsw', c.beacon); q.sw('pitotsw', c.pitotHeat); q.sw('avsw', c.avn);
      q.cb('altcb', k.altCB);
      const dis = el.amps < -0.4, chg = el.amps > 0.4;
      q.live('w-bat', bus, dis ? 1 : chg ? -1 : 0); q.live('w-amm', bus, dis ? 1 : chg ? -1 : 0); q.live('w-con', bus, dis ? 1 : chg ? -1 : 0);
      q.live('c-bat', c.bat > 0.5); q.live('c-alt', c.alt > 0.5);
      q.live('w-alt', el.altOnline, 1); q.live('w-altcb', el.altOnline, 1);
      q.live('d-fuel', bus, 1); q.live('d-bcn', bus, c.beacon ? 1 : 0); q.live('d-bcn2', bus && c.beacon, 1);
      const flapsMoving = bus && Math.abs(ind.flaps - c.flapLever) > 0.3; q.live('d-flaps', bus, flapsMoving ? 1 : 0);
      q.live('d-pitot', bus, c.pitotHeat ? 1 : 0); q.live('d-pitot2', bus && c.pitotHeat, 1); q.live('d-tc', bus, 1); q.live('d-av', bus, c.avn ? 1 : 0); q.live('d-av2', bus && c.avn, 1);
      q.on('bus', bus); q.on('fuelg', bus); q.on('bcn', bus && c.beacon); q.on('flaps', flapsMoving); q.on('pitot', bus && c.pitotHeat); q.on('tc', bus); q.on('radios', el.avBus); q.on('alternator', el.altOnline); q.on('battery', bus);
      q.text('ammeter-st', bus ? (el.amps > 0.4 ? 'charge' : el.amps < -0.4 ? 'discharge' : 'zero') : '');
    },
  },

  // ---- starting and ignition: two separate systems that meet at the key ----
  start: {
    title: 'Starter and ignition', w: 380, h: 250, legend: ['elec', 'ctl', 'mech'],
    note: 'Simplified. The magnetos make their own spark from the engine turning; the starter needs the battery.',
    nodes: [
      node('battery', 10, 30, 'Battery', { w: 62, h: 30, part: ['Battery'] }),
      node('bus', 96, 18, 'Bus', { shape: 'bar', w: 10, h: 70 }),
      node('batsw', 10, 84, 'BAT', { shape: 'switch', w: 46, h: 22, part: ['Master_Switch_BAT'] }),
      node('stcon', 142, 30, 'Starter contactor', { w: 78, h: 30, fs: 9.5, part: ['Starter_Contactor'] }),
      node('starter', 262, 30, 'Starter motor', { shape: 'round', w: 82, h: 30, part: ['Starter', 'Starter_Cable'] }),
      node('ring', 262, 92, 'Ring gear (crankshaft)', { w: 108, h: 24, fs: 9.5, part: ['Starter_Ring_Gear_and_Pulley'] }),
      node('key', 142, 126, 'Ignition switch', { shape: 'key', w: 78, h: 30, fs: 9.5, part: ['Ignition_Switch', 'Ignition_Key'] }),
      node('magL', 18, 168, 'Left magneto', { shape: 'round', w: 86, h: 28, part: ['Magneto_Left'] }),
      node('magR', 18, 210, 'Right magneto', { shape: 'round', w: 86, h: 28, part: ['Magneto_Right'] }),
      node('plugs', 262, 186, 'Spark plugs', { w: 96, h: 30, sub: 'two in each cylinder', part: ['Spark_Plug_1_Top', 'Spark_Plug_1_Bottom', 'Spark_Plug_2_Top', 'Spark_Plug_2_Bottom', 'Spark_Plug_3_Top', 'Spark_Plug_3_Bottom', 'Spark_Plug_4_Top', 'Spark_Plug_4_Bottom'] }),
    ],
    wires: [
      wire('w-bat', 'elec', [[72, 45], [96, 45]], { order: 1 }), wire('c-bat', 'ctl', [[33, 84], [33, 60]], { order: 1 }),
      wire('w-st', 'elec', [[106, 45], [142, 45]], { order: 2 }), wire('w-st2', 'elec', [[220, 45], [262, 45]], { order: 2 }),
      wire('c-start', 'ctl', [[181, 126], [181, 60]], { order: 2, label: 'START', lx: 186, ly: 98 }),
      wire('m-ring', 'mech', [[303, 60], [303, 92]], { order: 3 }),
      wire('m-drive', 'mech', [[262, 104], [118, 104], [118, 182], [104, 182]], { order: 4, label: 'engine turns them', lx: 120, ly: 116 }), wire('m-drive2', 'mech', [[118, 182], [118, 224], [104, 224]], { order: 4 }),
      wire('s-L', 'elec', [[104, 176], [262, 196]], { order: 5 }), wire('s-R', 'elec', [[104, 218], [262, 208]], { order: 5 }),
      wire('p-L', 'ctl', [[61, 168], [61, 150], [142, 150]], { order: 6, label: 'P-leads: OFF grounds them', lx: 8, ly: 146 }), wire('p-R', 'ctl', [[46, 210], [46, 156], [142, 156]], { order: 6 }),
    ],
    sync(sys, q) {
      const { c, el, e, k } = sys, crank = e.cranking;
      q.sw('batsw', c.bat); q.live('w-bat', el.bus, crank ? 1 : 0); q.live('c-bat', c.bat > 0.5);
      q.live('w-st', el.bus && c.key === 4, 1); q.live('w-st2', crank, 1); q.live('c-start', c.key === 4);
      q.live('m-ring', crank, 0); q.live('m-drive', e.rpm > 20, 0); q.live('m-drive2', e.rpm > 20, 0);
      const fireL = e.rpm > 20 && (c.key === 2 || c.key >= 3) && k.magL, fireR = e.rpm > 20 && (c.key === 1 || c.key >= 3) && k.magR;
      q.live('s-L', fireL, fireL ? 1 : 0); q.live('s-R', fireR, fireR ? 1 : 0);
      q.live('p-L', !(c.key === 2 || c.key >= 3)); q.live('p-R', !(c.key === 1 || c.key >= 3));
      q.on('starter', crank); q.on('stcon', c.key === 4 && el.bus); q.on('magL', fireL); q.on('magR', fireR); q.on('plugs', fireL || fireR); q.on('bus', el.bus);
      q.text('key-sub', ['OFF', 'R', 'L', 'BOTH', 'START'][c.key]);
    },
  },

  // ---- fuel: the path from the selected tank to the cylinders (172S Section 7 fuel system, simplified) ----
  fuel: {
    title: 'Fuel delivery', w: 380, h: 262, legend: ['fuel', 'ctl'],
    note: 'Simplified. The reservoir tank, auxiliary pump and shutoff valve are not built in this 3D model.',
    nodes: [
      node('tankL', 8, 8, 'Left tank', { w: 104, h: 30, sub: '26.5 gal usable', part: ['Fuel_Cap_L', 'Wing_L'] }),
      node('tankR', 148, 8, 'Right tank', { w: 104, h: 30, sub: '26.5 gal usable', part: ['Fuel_Cap_R', 'Wing_R'] }),
      node('selector', 112, 64, 'Selector', { shape: 'selector', w: 36, h: 36, part: ['Fuel_Selector_Handle', 'Fuel_Selector_Valve'] }),
      node('reservoir', 92, 118, 'Reservoir tank', { w: 76, h: 22, fs: 9.5, tag: 'not modeled' }),
      node('auxpump', 92, 152, 'Aux pump', { shape: 'pump', w: 76, h: 24, fs: 10, tag: 'electric', part: ['Fuel_Pump_Switch'] }),
      node('shutoff', 88, 188, 'Shutoff valve', { shape: 'valve', w: 84, h: 22, fs: 9.5, part: ['Fuel_Shutoff_Valve_Knob'] }),
      node('firewall', 186, 52, 'Firewall', { shape: 'wall', w: 8, h: 200 }),
      node('strainer', 204, 188, 'Strainer', { w: 60, h: 22, fs: 10, sub: 'drain', part: ['Fuel_Strainer'] }),
      node('edp', 204, 140, 'Engine pump', { shape: 'pump', w: 68, h: 24, fs: 10, part: ['Engine_Driven_Fuel_Pump'] }),
      node('fcu', 284, 128, 'Fuel/air control', { w: 88, h: 30, fs: 9.5, sub: 'throttle, mixture', part: ['Fuel_Injector_Servo'] }),
      node('divider', 292, 66, 'Flow divider', { w: 74, h: 22, fs: 9.5, part: ['Fuel_Flow_Divider'] }),
      node('nozzles', 284, 12, 'Nozzles', { w: 88, h: 26, sub: 'one per cylinder', part: ['Fuel_Injector_Nozzle_1', 'Fuel_Injector_Nozzle_2', 'Fuel_Injector_Nozzle_3', 'Fuel_Injector_Nozzle_4'] }),
      node('thr', 214, 230, 'Throttle', { shape: 'knob', w: 60, h: 20, fs: 9.5, part: ['Throttle'] }),
      node('mix', 300, 230, 'Mixture', { shape: 'knob', w: 60, h: 20, fs: 9.5, part: ['Mixture'] }),
    ],
    wires: [
      wire('f-L', 'fuel', [[60, 38], [60, 82], [112, 82]], { order: 1 }), wire('f-R', 'fuel', [[200, 38], [200, 46], [166, 46], [166, 82], [148, 82]], { order: 1 }),
      wire('f-sel', 'fuel', [[130, 100], [130, 118]], { order: 2 }), wire('f-res', 'fuel', [[130, 140], [130, 152]], { order: 3 }), wire('f-pump', 'fuel', [[130, 176], [130, 188]], { order: 4 }),
      wire('f-shut', 'fuel', [[172, 199], [204, 199]], { order: 5 }), wire('f-str', 'fuel', [[238, 188], [238, 164]], { order: 6 }),
      wire('f-edp', 'fuel', [[272, 152], [284, 152]], { order: 7 }), wire('f-fcu', 'fuel', [[328, 128], [328, 88]], { order: 8 }), wire('f-div', 'fuel', [[328, 66], [328, 38]], { order: 9 }),
      wire('c-thr', 'ctl', [[244, 230], [244, 216], [306, 216], [306, 158]], { order: 8 }), wire('c-mix', 'ctl', [[330, 230], [330, 222], [350, 222], [350, 158]], { order: 8 }),
    ],
    sync(sys, q) {
      const { c, k, e, el } = sys;
      const useL = c.sel !== 2 && k.fuelL > 0.05, useR = c.sel !== 1 && k.fuelR > 0.05, open = c.shutoff < 0.5;
      const pumpRun = c.pump > 0.5 && el.bus, drawing = (e.running || (pumpRun && !e.running && c.mix > 0.5)) && open;
      const up = (useL || useR) && drawing;
      q.live('f-L', c.sel !== 2, useL && up ? 1 : 0); q.live('f-R', c.sel !== 1, useR && up ? 1 : 0);
      q.live('f-sel', useL || useR, up ? 1 : 0); q.live('f-res', useL || useR, up ? 1 : 0); q.live('f-pump', useL || useR, up ? 1 : 0);
      q.live('f-shut', (useL || useR) && open, up ? 1 : 0); q.live('f-str', (useL || useR) && open, up ? 1 : 0);
      q.live('f-edp', (useL || useR) && open, up ? 1 : 0); q.live('f-fcu', up && c.mix > 0.05, up && c.mix > 0.05 ? 1 : 0); q.live('f-div', up && c.mix > 0.05, up && c.mix > 0.05 ? 1 : 0);
      q.live('c-thr', true); q.live('c-mix', true);
      q.text('selector-sub', ['BOTH', 'LEFT', 'RIGHT'][c.sel] || ''); q.selector('selector', c.sel);
      q.text('shutoff-sub', open ? 'ON (in)' : 'OFF (pulled)'); q.on('shutoff', !open, 'warn');
      q.text('auxpump-sub', pumpRun ? 'ON' : 'OFF'); q.on('auxpump', pumpRun); q.on('edp', e.rpm > 150);
      q.text('tankL-sub', `${k.fuelL.toFixed(1)} gal usable`); q.text('tankR-sub', `${k.fuelR.toFixed(1)} gal usable`);
    },
  },

  // ---- lubrication: a wet sump, pumped round and back (172S Section 7, Engine Lubrication System) ----
  oil: {
    title: 'Oil system', w: 380, h: 232, legend: ['oil', 'elec'],
    note: 'Simplified from the 172S handbook’s description of the lubrication system.',
    nodes: [
      node('sump', 128, 196, 'Sump', { w: 120, h: 28, sub: '8 qt (dipstick)', part: ['Oil_Sump', 'Oil_Dipstick'] }),
      node('pump', 22, 150, 'Oil pump', { shape: 'pump', w: 74, h: 26, fs: 10, sub: 'engine-driven' }),
      node('filter', 22, 96, 'Filter', { w: 74, h: 26, part: ['Oil_Filter'] }),
      node('cooler', 22, 40, 'Oil cooler', { w: 74, h: 30, sub: 'thermostatic', part: ['Oil_Cooler', 'Oil_Cooler_Hose_Supply', 'Oil_Cooler_Hose_Return'] }),
      node('engine', 134, 40, 'Bearings, cylinders', { w: 108, h: 70, fs: 10, sub: 'galleries', part: ['Crankcase', 'Cylinder_1', 'Cylinder_2', 'Cylinder_3', 'Cylinder_4'] }),
      node('psens', 272, 50, 'Pressure', { shape: 'gauge', w: 26, h: 26, sub: 'Oil pressure', part: ['Oil_Temp_Pressure_Gauge'] }),
      node('tsens', 272, 104, 'Temp', { shape: 'gauge', w: 26, h: 26, sub: 'Oil temperature', part: ['Oil_Temp_Pressure_Gauge'] }),
      node('ann', 300, 160, 'OIL PRESS', { shape: 'lamp', w: 72, h: 22, fs: 9.5, part: ['Annunciator_Panel'] }),
    ],
    wires: [
      wire('o-pick', 'oil', [[128, 210], [59, 210], [59, 176]], { order: 1 }), wire('o-pump', 'oil', [[59, 150], [59, 122]], { order: 2 }),
      wire('o-filt', 'oil', [[59, 96], [59, 70]], { order: 3 }), wire('o-cool', 'oil', [[96, 55], [134, 55]], { order: 4 }),
      wire('o-back', 'oil', [[188, 110], [188, 196]], { order: 5, label: 'drains back', lx: 194, ly: 160 }),
      wire('s-p', 'elec', [[242, 63], [272, 63]], { order: 6, arrow: false }), wire('s-t', 'elec', [[242, 92], [256, 92], [256, 117], [272, 117]], { order: 6, arrow: false }),
      wire('s-a', 'elec', [[285, 76], [285, 92], [336, 92], [336, 160]], { order: 6, arrow: false }),
    ],
    sync(sys, q) {
      const { e, el, k } = sys, run = e.running && k.oilQt > 0.5;
      for (const id of ['o-pick', 'o-pump', 'o-filt', 'o-cool', 'o-back']) q.live(id, true, run ? 1 : 0);
      q.live('s-p', el.bus); q.live('s-t', el.bus); q.live('s-a', el.bus);
      q.text('psens-sub', el.bus ? `Oil pressure ${Math.round(e.oilP)} psi` : 'Oil pressure (no power)');
      q.text('tsens-sub', el.bus ? `Oil temperature ${Math.round(e.oilT)}°F` : 'Oil temperature (no power)');
      q.on('ann', sys.ann.oil, 'warn'); q.text('sump-sub', `${k.oilQt.toFixed(1)} qt on the dipstick`);
    },
  },

  // ---- pitot-static: two pressures, three instruments; nothing flows through an instrument ----
  pitot: {
    title: 'Pitot-static system', w: 380, h: 252, legend: ['pitot', 'static'],
    note: 'Simplified. Pressure is passed along the lines; air does not flow through the instruments.',
    nodes: [
      node('pitot', 10, 26, 'Pitot tube', { shape: 'pitot', w: 86, h: 26, sub: 'under the left wing', part: ['Pitot_Tube'] }),
      node('static', 10, 182, 'Static port', { shape: 'port', w: 86, h: 26, sub: 'left side of fuselage', part: ['Static_Port'] }),
      node('altstatic', 120, 222, 'Alternate static', { w: 92, h: 24, fs: 9.5, sub: 'cabin air', tag: 'added knob' }),
      node('asi', 196, 22, 'Airspeed', { shape: 'inst', w: 76, h: 76, part: ['Airspeed_Indicator'] }),
      node('alt', 296, 22, 'Altimeter', { shape: 'inst', w: 76, h: 76, part: ['Altimeter'] }),
      node('vsi', 296, 136, 'Vertical speed', { shape: 'inst', w: 76, h: 76, part: ['Vertical_Speed_Indicator'] }),
    ],
    wires: [
      wire('p-line', 'pitot', [[96, 39], [220, 39], [220, 52]], { order: 1, end: 'cap' }),
      wire('s-main', 'static', [[96, 195], [176, 195], [176, 118]], { order: 2 }),
      wire('s-asi', 'static', [[176, 118], [234, 118], [234, 98]], { order: 2, end: 'cap' }),
      wire('s-alt', 'static', [[176, 118], [176, 112], [258, 112], [258, 124], [334, 124], [334, 98]], { order: 3, end: 'cap' }),
      wire('s-vsi', 'static', [[176, 160], [296, 160], [296, 174]], { order: 3, end: 'cap' }),
      wire('s-alts', 'static', [[166, 222], [166, 195]], { order: 4 }),
    ],
    sync(sys, q) {
      const { k, lines, c, ind } = sys, base = 20, span = 11;
      const pP = (lines.pt - base) / span, pS = (lines.ps - base) / span;
      q.pressure('p-line', pP); for (const id of ['s-main', 's-asi', 's-alt', 's-vsi']) q.pressure(id, pS);
      q.pressure('s-alts', c.altStatic > 0.5 ? pS : 0, c.altStatic > 0.5);
      q.block('pitot', k.pitotIn ? (k.pitotDrain ? 'Inlet and drain blocked' : 'Inlet blocked, drain open') : k.pitotDrain ? 'Drain blocked' : '');
      q.block('static', k.staticPort ? 'Port blocked' : ''); q.text('altstatic-sub', c.altStatic > 0.5 ? 'ON (pulled)' : 'OFF');
      q.text('asi-v', `${Math.round(ind.ias)} kt`); q.text('alt-v', `${Math.round(ind.alt / 10) * 10} ft`); q.text('vsi-v', `${ind.vsi >= 0 ? '+' : ''}${Math.round(ind.vsi / 10) * 10}`);
    },
  },

  // ---- vacuum: two engine-driven pumps draw air through the gyro instruments (172S Section 7, p. 7-43) ----
  vac: {
    title: 'Vacuum system', w: 380, h: 236, legend: ['vac', 'air', 'elec'],
    note: 'Simplified from the 172S handbook: two pumps, check valves, filter, relief valve. The 3D model has one pump.',
    nodes: [
      node('filter', 8, 26, 'Air filter', { w: 70, h: 24, fs: 10 }),
      node('ai', 104, 14, 'Attitude', { shape: 'inst', w: 60, h: 60, part: ['Attitude_Indicator'] }),
      node('hi', 190, 14, 'Heading', { shape: 'inst', w: 60, h: 60, part: ['Heading_Indicator'] }),
      node('gauge', 284, 22, 'Suction', { shape: 'gauge', w: 28, h: 28, sub: 'Suction gauge', part: ['Vacuum_Ammeter_Gauge'] }),
      node('relief', 270, 98, 'Relief valve', { shape: 'valve', w: 86, h: 22, fs: 9.5 }),
      node('manifold', 120, 112, 'Manifold, check valves', { w: 132, h: 26, fs: 9.5 }),
      node('pumpL', 70, 176, 'Pump (L)', { shape: 'pump', w: 76, h: 26, fs: 10, part: ['Vacuum_Pump'] }),
      node('pumpR', 222, 176, 'Pump (R)', { shape: 'pump', w: 76, h: 26, fs: 10, tag: 'not modeled' }),
      node('ann', 8, 112, 'L VAC R', { shape: 'lamp', w: 70, h: 22, fs: 9.5, part: ['Annunciator_Panel'] }),
    ],
    wires: [
      wire('a-in', 'air', [[78, 38], [104, 38]], { order: 1 }),
      wire('v-ai', 'vac', [[134, 74], [134, 112]], { order: 2 }), wire('v-hi', 'vac', [[220, 74], [220, 112]], { order: 2 }),
      wire('v-g', 'vac', [[298, 50], [298, 98]], { order: 3, arrow: false }), wire('v-rel', 'vac', [[252, 120], [270, 109]], { order: 3, arrow: false }),
      wire('v-L', 'vac', [[160, 138], [160, 158], [108, 158], [108, 176]], { order: 4 }), wire('v-R', 'vac', [[212, 138], [212, 158], [260, 158], [260, 176]], { order: 4 }),
      wire('e-L', 'elec', [[70, 189], [43, 189], [43, 134]], { order: 5, arrow: false }), wire('e-R', 'elec', [[298, 189], [360, 189], [360, 214], [20, 214], [20, 134]], { order: 5, arrow: false }),
    ],
    sync(sys, q) {
      const { vac, k, e, ann } = sys, run = e.rpm > 300;
      q.live('a-in', run && vac.suction > 1, run ? 1 : 0); q.live('v-ai', run && vac.suction > 1, run ? 1 : 0); q.live('v-hi', run && vac.suction > 1, run ? 1 : 0);
      q.live('v-g', vac.suction > 1); q.live('v-rel', vac.suction > 1);
      q.live('v-L', run && k.pumpL, run && k.pumpL ? 1 : 0); q.live('v-R', run && k.pumpR, run && k.pumpR ? 1 : 0);
      q.live('e-L', sys.el.bus); q.live('e-R', sys.el.bus);
      q.on('pumpL', run && k.pumpL); q.on('pumpR', run && k.pumpR); q.bad('pumpL', !k.pumpL); q.bad('pumpR', !k.pumpR);
      q.text('gauge-sub', `Suction ${vac.suction.toFixed(1)} in Hg`); q.on('ann', ann.vacL || ann.vacR, 'warn');
      q.text('ann', ann.vacL && ann.vacR ? 'L VAC R' : ann.vacL ? 'L VAC' : ann.vacR ? 'VAC R' : 'L VAC R');
    },
  },

  // ---- flaps, brakes and trim ----
  controls: {
    title: 'Flaps, brakes and trim', w: 380, h: 248, legend: ['elec', 'mech', 'brake'],
    note: 'Simplified. Flaps: electric motor. Brakes: hydraulic, one master cylinder on each of the pilot’s pedals. Trim: cables.',
    nodes: [
      node('lever', 8, 14, 'Flap lever', { shape: 'knob', w: 70, h: 22, fs: 10, part: ['Flap_Selector_Lever'] }),
      node('flapcb', 92, 14, 'FLAP', { shape: 'cb', w: 40, h: 22, fs: 9 }),
      node('motor', 150, 10, 'Flap motor', { shape: 'round', w: 76, h: 30, part: ['Flap_Motor'] }),
      node('flaps', 252, 10, 'Flaps', { w: 118, h: 30, sub: 'interconnect cable', part: ['Flap_L', 'Flap_R', 'Flap_Push_Rod_L', 'Flap_Push_Rod_R', 'Flap_Interconnect_Cable'] }),
      node('toeL', 8, 92, 'Left toe brake', { w: 92, h: 24, fs: 9.5, part: ['Rudder_Pedal_Pilot_Left'] }),
      node('toeR', 8, 148, 'Right toe brake', { w: 92, h: 24, fs: 9.5, part: ['Rudder_Pedal_Pilot_Right'] }),
      node('mcL', 124, 92, 'Master cylinder', { w: 84, h: 24, fs: 9, part: ['Brake_Master_Cylinder_L'] }),
      node('mcR', 124, 148, 'Master cylinder', { w: 84, h: 24, fs: 9, part: ['Brake_Master_Cylinder_R'] }),
      node('park', 124, 120, 'Parking brake valve', { w: 84, h: 20, fs: 8.5, part: ['Parking_Brake_Handle', 'Parking_Brake_Valve'] }),
      node('brkL', 258, 92, 'Left brake', { w: 112, h: 24, fs: 9.5, sub: 'disc and caliper', part: ['Brake_Caliper_L', 'Brake_Disc_L'] }),
      node('brkR', 258, 148, 'Right brake', { w: 112, h: 24, fs: 9.5, sub: 'disc and caliper', part: ['Brake_Caliper_R', 'Brake_Disc_R'] }),
      node('trimw', 8, 206, 'Trim wheel', { shape: 'knob', w: 76, h: 22, fs: 10, part: ['Elevator_Trim_Wheel'] }),
      node('trimact', 140, 206, 'Actuator', { w: 70, h: 22, fs: 10, part: ['Elevator_Trim_Actuator'] }),
      node('tab', 258, 206, 'Trim tab', { w: 112, h: 22, part: ['Elevator_Trim_Tab'] }),
    ],
    wires: [
      wire('c-lever', 'ctl', [[78, 25], [92, 25]], { order: 1 }), wire('e-motor', 'elec', [[132, 25], [150, 25]], { order: 1 }), wire('m-rods', 'mech', [[226, 25], [252, 25]], { order: 1 }),
      wire('m-toeL', 'mech', [[100, 104], [124, 104]], { order: 2 }), wire('m-toeR', 'mech', [[100, 160], [124, 160]], { order: 2 }),
      wire('b-L', 'brake', [[208, 104], [258, 104]], { order: 2 }), wire('b-R', 'brake', [[208, 160], [258, 160]], { order: 2 }),
      wire('m-trim', 'mech', [[84, 217], [140, 217]], { order: 3, label: 'cables', lx: 96, ly: 211 }), wire('m-tab', 'mech', [[210, 217], [258, 217]], { order: 3, label: 'push rod', lx: 214, ly: 211 }),
    ],
    sync(sys, q) {
      const { c, el, ind, k } = sys, moving = el.bus && k.breakers.FLAP && Math.abs(ind.flaps - c.flapLever) > 0.3;
      q.live('c-lever', true); q.live('e-motor', el.bus && k.breakers.FLAP, moving ? 1 : 0); q.live('m-rods', true, moving ? 1 : 0);
      q.on('motor', moving); q.text('flaps-sub', `${Math.round(ind.flaps)}° (lever ${c.flapLever === 30 ? 'FULL' : c.flapLever + '°'})`);
      const pL = c.brakeL > 0.5 || c.park > 0.5, pR = c.brakeR > 0.5 || c.park > 0.5;
      q.live('m-toeL', true); q.live('m-toeR', true); q.live('b-L', true, 0); q.live('b-R', true, 0); q.on('brkL', pL); q.on('brkR', pR); q.on('park', c.park > 0.5);
      q.pressure('b-L', pL ? 1 : 0.05, true, '#B3261E'); q.pressure('b-R', pR ? 1 : 0.05, true, '#B3261E');
      q.live('m-trim', true); q.live('m-tab', true);
      q.text('tab-sub', c.trim > 0.05 ? 'nose-up trim' : c.trim < -0.05 ? 'nose-down trim' : 'takeoff');
    },
  },

  // ---- cabin heat and fresh air, and the exhaust they must stay apart from ----
  heat: {
    title: 'Cabin heat, fresh air and exhaust', w: 380, h: 246, legend: ['air', 'hot', 'exh', 'ctl'],
    note: 'Simplified. Heated air is outside air warmed in a shroud around the muffler; exhaust must never reach it.',
    nodes: [
      node('cyl', 8, 172, 'Cylinders', { w: 74, h: 26, part: ['Cylinder_1', 'Cylinder_2', 'Cylinder_3', 'Cylinder_4'] }),
      node('muffler', 112, 168, 'Muffler', { w: 92, h: 34, sub: 'inside the shroud', part: ['Muffler', 'Exhaust_Riser_1', 'Exhaust_Riser_2', 'Exhaust_Riser_3', 'Exhaust_Riser_4'] }),
      node('tail', 236, 214, 'Tailpipe, overboard', { w: 116, h: 22, fs: 9.5, part: ['Exhaust_Tailpipe'] }),
      node('inlet', 8, 102, 'Outside air in', { w: 82, h: 22, fs: 9.5 }),
      node('shroud', 112, 98, 'Heater shroud', { w: 92, h: 30, part: ['Muffler_Heat_Shroud'] }),
      node('htvalve', 228, 98, 'Cabin heat valve', { shape: 'valve', w: 100, h: 30, fs: 9, sub: 'firewall', part: ['Cabin_Heat_Valve', 'Cabin_Heat_Duct'] }),
      node('htknob', 232, 58, 'CABIN HT', { shape: 'knob', w: 72, h: 20, fs: 9, tag: 'added knob' }),
      node('cabin', 286, 10, 'Cabin outlets', { w: 86, h: 30, fs: 10, sub: 'feet, windshield' }),
      node('airknob', 142, 14, 'CABIN AIR', { shape: 'knob', w: 72, h: 20, fs: 9, tag: 'added knob' }),
      node('fresh', 8, 14, 'Fresh air inlet', { w: 92, h: 22, fs: 9.5 }),
    ],
    wires: [
      wire('x-ris', 'exh', [[82, 185], [112, 185]], { order: 1 }), wire('x-out', 'exh', [[204, 192], [220, 192], [220, 225], [236, 225]], { order: 1 }),
      wire('a-in', 'air', [[90, 113], [112, 113]], { order: 2 }), wire('h-out', 'hot', [[204, 113], [228, 113]], { order: 2 }), wire('h-cab', 'hot', [[328, 113], [338, 113], [338, 40]], { order: 3 }),
      wire('c-ht', 'ctl', [[268, 78], [268, 98]], { order: 3 }),
      wire('a-fr', 'air', [[100, 25], [142, 25]], { order: 4, arrow: false }), wire('a-fr2', 'air', [[214, 25], [286, 25]], { order: 4 }),
      wire('co', 'exh', [[158, 168], [158, 128]], { order: 9, label: 'a crack lets exhaust in', lx: 164, ly: 156, arrow: true }),
    ],
    sync(sys, q) {
      const { c, e, k } = sys, run = e.running, ht = c.cabinHt > 0.05, ar = c.cabinAir > 0.05;
      q.live('x-ris', run, run ? 1 : 0); q.live('x-out', run, run ? 1 : 0);
      q.live('a-in', true, run ? 1 : 0); q.live('h-out', true, run && ht ? 1 : 0); q.live('h-cab', ht, run && ht ? 1 : 0); q.live('c-ht', ht);
      q.live('a-fr', true, ar ? 1 : 0); q.live('a-fr2', ar, ar ? 1 : 0);
      q.live('co', !!k.crack, k.crack && run ? 1 : 0); q.show('co', !!k.crack);
      q.text('htknob-sub', ht ? 'pulled' : 'in (off)'); q.text('airknob-sub', ar ? 'pulled' : 'in (closed)'); q.on('htvalve', ht);
    },
  },

  // ---- one cylinder, cut open and drawn upright (in the IO-360 the cylinders lie flat), turned by the crankshaft ----
  stroke: {
    title: 'Inside one cylinder', w: 380, h: 250, legend: [], custom: true,
    note: 'A teaching cut-away, drawn upright. Valve and spark timing are shown as simple fixed points.',
    svg() {
      const st = ['Intake', 'Compression', 'Power', 'Exhaust'];
      return `<svg viewBox="0 0 380 250" class="dg" data-dg="stroke" role="img" aria-label="Cut-away of one cylinder: piston, valves, spark plug and crankshaft">
        <defs><clipPath id="bore"><rect x="76" y="44" width="88" height="140"/></clipPath></defs>
        <g class="nd" data-id="cyl"><rect class="b" x="70" y="34" width="100" height="156" rx="4"/></g>
        <rect x="76" y="44" width="88" height="140" fill="#F6F8F9"/>
        <rect id="gas" x="76" y="44" width="88" height="60" fill="#CFE3F7" clip-path="url(#bore)"/>
        <path id="vin" d="M86 34 L86 50 L104 50 L104 34" fill="none" stroke="#1D5FA8" stroke-width="3"/>
        <path id="vex" d="M136 34 L136 50 L154 50 L154 34" fill="none" stroke="#5C646B" stroke-width="3"/>
        <rect x="80" y="12" width="30" height="22" fill="#E7EEF7" stroke="#7D8990"/><text x="95" y="9" class="t mute" font-size="8.5" text-anchor="middle">intake</text>
        <rect x="130" y="12" width="30" height="22" fill="#ECEEEF" stroke="#7D8990"/><text x="145" y="9" class="t mute" font-size="8.5" text-anchor="middle">exhaust</text>
        <rect x="116" y="18" width="8" height="22" fill="#18232B"/><circle id="spark" cx="120" cy="47" r="0" fill="#FFD43B" stroke="#F08C00" stroke-width="2"/>
        <g id="piston"><rect x="78" y="0" width="84" height="26" rx="3" fill="#9AA5AD" stroke="#5C646B"/><rect x="78" y="5" width="84" height="2.5" fill="#5C646B"/></g>
        <line id="rod" x1="120" y1="0" x2="120" y2="0" stroke="#5C646B" stroke-width="7" stroke-linecap="round"/>
        <g class="nd" data-id="crank"><circle class="b" cx="120" cy="214" r="30"/></g>
        <circle id="cpin" cx="120" cy="184" r="5" fill="#18232B"/>
        <text x="120" y="247" class="t mute" font-size="9" text-anchor="middle">crankshaft (propeller)</text>
        <text id="sname" x="196" y="40" class="t" font-size="19" font-weight="700"></text>
        <text id="sturn" x="196" y="58" class="t mute" font-size="10.5"></text>
        <foreignObject x="192" y="66" width="186" height="110"><div xmlns="http://www.w3.org/1999/xhtml" id="sdesc" style="font:11.5px/1.4 Archivo,system-ui,sans-serif;color:#18232B"></div></foreignObject>
        ${st.map((n, i) => `<g id="sb${i}"><rect x="${196 + i * 46}" y="186" width="42" height="24" rx="5" fill="#fff" stroke="#C5CDD2"/><text x="${217 + i * 46}" y="202" class="t" font-size="${i === 1 ? 8 : 9}" text-anchor="middle">${n}</text></g>`).join('')}
        <text id="sang" x="196" y="230" class="t mute" font-size="10"></text>
      </svg>`;
    },
    sync(S, q, root, st) {
      const a = ((S.e.crank % 720) + 720) % 720, th = (a * Math.PI) / 180, r = 30, l = 104, cx = 120, cy = 214;
      const pin = cy - (r * Math.cos(th) + Math.sqrt(l * l - r * r * Math.sin(th) ** 2));
      const set = (id, k, v) => root.querySelector('#' + id)?.setAttribute(k, v);
      root.querySelector('#piston').setAttribute('transform', `translate(0 ${(pin - 14).toFixed(1)})`);
      set('rod', 'y1', pin.toFixed(1)); set('rod', 'x2', (cx + r * Math.sin(th)).toFixed(1)); set('rod', 'y2', (cy - r * Math.cos(th)).toFixed(1));
      set('cpin', 'cx', (cx + r * Math.sin(th)).toFixed(1)); set('cpin', 'cy', (cy - r * Math.cos(th)).toFixed(1));
      const k = Math.min(3, Math.floor(a / 180));
      set('gas', 'height', Math.max(0, pin - 14 - 44).toFixed(1));
      set('gas', 'fill', ['#CFE3F7', '#9CC3EC', a < 380 ? '#FFC078' : '#F4A16B', '#C9CED2'][k]);
      set('vin', 'transform', k === 0 ? 'translate(0 9)' : ''); set('vex', 'transform', k === 3 ? 'translate(0 9)' : '');
      set('spark', 'r', a > 345 && a < 378 ? 9 : 0);
      const names = ['Intake', 'Compression', 'Power', 'Exhaust'];
      const desc = ['The piston moves down with the intake valve open: fuel-air mixture comes in.', 'Both valves closed: the piston moves up and squeezes the mixture.', 'Both spark plugs fire near the top. Burning gas pushes the piston down: the only stroke that pushes.', 'The exhaust valve opens and the piston pushes the burnt gas out.'];
      q.text('sname', names[k]); q.text('sturn', `Crankshaft turn ${a < 360 ? 1 : 2} of 2`); q.text('sang', `Crankshaft ${Math.round(a)}°`);
      const d = root.querySelector('#sdesc'); if (d && d.textContent !== desc[k]) d.textContent = desc[k];
      for (let i = 0; i < 4; i++) { const b = root.querySelector(`#sb${i} rect`); if (!b) continue; b.setAttribute('fill', i === k ? '#1D5FA8' : st?.seen?.has(i) ? '#EAF6EF' : '#fff'); b.setAttribute('stroke', i === k ? '#1D5FA8' : st?.seen?.has(i) ? '#1E7A46' : '#C5CDD2'); root.querySelector(`#sb${i} text`).setAttribute('fill', i === k ? '#fff' : '#18232B'); }
    },
  },

  // ---- one time line for a start: what the battery, the starter, the magnetos and the fuel did ----
  timeline: {
    title: 'Engine start, on one time line', w: 380, h: 236, legend: [], custom: true,
    note: 'Recorded from this page’s simulation while you start. Battery current and timings are illustrations.',
    svg() {
      const lanes = [['Battery current', 'amps'], ['Starter turning', 'crank'], ['Magneto sparks', 'spark'], ['Fuel flow', 'ff'], ['RPM', 'rpm'], ['Oil pressure', 'oil']];
      return `<svg viewBox="0 0 380 236" class="dg" data-dg="timeline" role="img" aria-label="Time line of the engine start">
        ${lanes.map(([n, id], i) => `<text x="4" y="${28 + i * 34}" class="t" font-size="10">${n}</text><line x1="96" x2="372" y1="${30 + i * 34}" y2="${30 + i * 34}" stroke="#E1E6E9"/><path id="tl-${id}" d="" fill="none" stroke-width="2.4"/>`).join('')}
        <line id="tl-now" x1="96" x2="96" y1="8" y2="214" stroke="#D94A0C" stroke-width="1.5" stroke-dasharray="3 3"/>
        <text x="96" y="230" class="t mute" font-size="9">0 s</text><text id="tl-end" x="372" y="230" class="t mute" font-size="9" text-anchor="end">60 s</text>
      </svg>`;
    },
    sync(S, q, root, st) {
      if (!st) return; const H = st.tl || (st.tl = []);
      // the clock only runs while the simulation does (it stops while the handbook is open or the picture is paused)
      st.tlT = (st.tlT || 0) + (S.frozen ? 0 : Math.min(0.25, (performance.now() - (st.tlLast || performance.now())) / 1000)); st.tlLast = performance.now(); const t = st.tlT;
      if (!H.length || t - H[H.length - 1].t >= 0.25) H.push({ t, amps: S.el.amps, crank: S.e.cranking ? 1 : 0, spark: S.e.rpm > 20 && S.c.key >= 1 ? 1 : 0, ff: S.e.ff, rpm: S.e.rpm, oil: S.e.oilP });
      if (H.length > 480) H.shift();
      const T = Math.max(60, t), x = (tt) => 96 + ((tt - Math.max(0, T - 60)) / 60) * 276;
      const lane = (i, v) => 30 + i * 34 - v * 22;
      const spec = [['amps', (h) => Math.min(1, Math.max(0, -h.amps) / 120), '#D9480F'], ['crank', (h) => h.crank, '#7A4DB3'], ['spark', (h) => h.spark, '#C98A00'], ['ff', (h) => Math.min(1, h.ff / 12), '#C98A00'], ['rpm', (h) => Math.min(1, h.rpm / 2700), '#1D5FA8'], ['oil', (h) => Math.min(1, h.oil / 100), '#7A4A21']];
      spec.forEach(([id, f, c], i) => {
        const e = root.querySelector('#tl-' + id); if (!e) return; e.setAttribute('stroke', c);
        if (id === 'spark') { e.setAttribute('d', H.filter((h) => h.spark).map((h) => `M${x(h.t).toFixed(1)} ${lane(i, 0)} L${x(h.t).toFixed(1)} ${lane(i, 0.9)}`).join(' ')); e.setAttribute('stroke-width', '1.4'); return; }
        e.setAttribute('d', H.map((h, k) => `${k ? 'L' : 'M'}${x(h.t).toFixed(1)} ${lane(i, f(h)).toFixed(1)}`).join(' '));
      });
      root.querySelector('#tl-now')?.setAttribute('x1', x(t).toFixed(1)); root.querySelector('#tl-now')?.setAttribute('x2', x(t).toFixed(1));
      q.text('tl-end', `${Math.round(T)} s`);
    },
  },
};

// ---------------------------------------------------------------- drawing --------------------------------------------------
function shapeSVG(n) {
  const { x, y, w, h } = n, cx = x + w / 2, cy = y + h / 2, fs = n.fs || 10.5;
  let body = '';
  switch (n.shape) {
    case 'bar': body = `<rect class="b" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/><text x="${cx}" y="${y - 4}" class="t" font-size="10" text-anchor="middle">${esc(n.label)}</text>`; return body;
    case 'wall': body = `<rect class="wall" x="${x}" y="${y}" width="${w}" height="${h}"/><text x="${cx}" y="${y - 4}" class="t mute" font-size="9" text-anchor="middle">${esc(n.label)}</text>`; return body;
    case 'round': case 'pump': body = `<rect class="b" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/>`; break;
    case 'gauge': body = `<circle class="b" cx="${cx}" cy="${cy}" r="${w / 2}"/><text x="${cx}" y="${cy + 4}" class="t" font-size="11" text-anchor="middle">${esc(n.label)}</text><text id="${n.id}-sub" x="${cx}" y="${y + h + 11}" class="t mute" font-size="9" text-anchor="middle">${esc(n.sub || '')}</text><text id="${n.id}-st" x="${cx}" y="${y + h + 21}" class="t val" font-size="9" text-anchor="middle"></text>`; return body;
    case 'inst': body = `<circle class="b inst" cx="${cx}" cy="${cy}" r="${w / 2}"/><circle class="cap" cx="${cx}" cy="${cy}" r="${w / 2 - 9}"/><text x="${cx}" y="${cy - 4}" class="t" font-size="10" text-anchor="middle">${esc(n.label)}</text><text id="${n.id}-v" x="${cx}" y="${cy + 11}" class="t val" font-size="11" text-anchor="middle"></text>`; return body;
    case 'switch': if (w < 50) return `<rect class="b sw" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><text x="${cx}" y="${y - 3}" class="t" font-size="${fs}" text-anchor="middle">${esc(n.label)}</text><rect class="lev" x="${cx - 5}" y="${y + 4}" width="10" height="${h - 8}" rx="2"/>`;
      body = `<rect class="b sw" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><text x="${x + 6}" y="${cy + 4}" class="t" font-size="${fs}">${esc(n.label)}</text><rect class="lev" x="${x + w - 15}" y="${y + 4}" width="10" height="${h - 8}" rx="2"/>`; return body;
    case 'cb': body = `<rect class="b" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><circle class="cbk" cx="${x + 9}" cy="${cy}" r="5"/><text x="${x + 17}" y="${cy + 3.5}" class="t" font-size="${fs}">${esc(n.label)}</text>`; return body;
    case 'selector': body = `<circle class="b" cx="${cx}" cy="${cy}" r="${w / 2}"/><path class="ptr" d="M${cx} ${cy} L${cx} ${y + 4}" /><text id="${n.id}-sub" x="${cx + w / 2 + 6}" y="${cy + 4}" class="t" font-size="10">${esc(n.sub || '')}</text><text x="${cx - w / 2 - 6}" y="${cy + 4}" class="t mute" font-size="9" text-anchor="end">${esc(n.label)}</text>`; return body;
    case 'valve': body = `<rect class="b" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><path class="vv" d="M${x + 6} ${y + 5} L${x + 18} ${y + h - 5} L${x + 18} ${y + 5} L${x + 6} ${y + h - 5} Z"/>`; break;
    case 'knob': body = `<rect class="b knob" x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/>`; break;
    case 'lamp': body = `<rect class="b lamp" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><text id="${n.id}" x="${cx}" y="${cy + 3.5}" class="t lt" font-size="${fs}" text-anchor="middle">${esc(n.label)}</text>`; return body;
    case 'pitot': body = `<path class="b" d="M${x} ${cy - 5} L${x + w - 20} ${cy - 5} L${x + w - 20} ${cy - 10} L${x + w} ${cy - 10} L${x + w} ${cy + 10} L${x + w - 20} ${cy + 10} L${x + w - 20} ${cy + 5} L${x} ${cy + 5} Z"/><circle class="drain" cx="${x + w - 30}" cy="${cy + 5}" r="2.4"/><text x="${x}" y="${y - 3}" class="t" font-size="${fs}">${esc(n.label)}</text><text id="${n.id}-sub" x="${x}" y="${y + h + 10}" class="t mute" font-size="9">${esc(n.sub || '')}</text><text id="${n.id}-blk" x="${x}" y="${y + h + 21}" class="t blk" font-size="9.5"></text>`; return body;
    case 'port': body = `<rect class="b" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><circle class="drain" cx="${x + w - 9}" cy="${cy}" r="4"/><text x="${x + 6}" y="${cy + 4}" class="t" font-size="${fs}">${esc(n.label)}</text><text id="${n.id}-sub" x="${x}" y="${y + h + 10}" class="t mute" font-size="9">${esc(n.sub || '')}</text><text id="${n.id}-blk" x="${x}" y="${y - 4}" class="t blk" font-size="9.5"></text>`; return body;
    default: body = `<rect class="b" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  }
  const hasSub = n.sub && h >= 26, tx = n.shape === 'valve' ? cx + 10 : cx; // a valve's text sits right of its symbol
  body += `<text x="${tx}" y="${hasSub ? cy - 2 : cy + 3.8}" class="t" font-size="${fs}" text-anchor="middle">${esc(n.label)}</text>`;
  if (n.sub) body += hasSub ? `<text id="${n.id}-sub" x="${tx}" y="${cy + 10}" class="t mute" font-size="8.5" text-anchor="middle">${esc(n.sub)}</text>` : `<text id="${n.id}-sub" x="${cx}" y="${y + h + 10}" class="t mute" font-size="8.5" text-anchor="middle">${esc(n.sub)}</text>`;
  if (n.tag) body += `<text x="${x + w}" y="${y - 3}" class="t tag" font-size="8" text-anchor="end">${esc(n.tag)}</text>`;
  return body;
}
export function diagramSVG(id) {
  const d = DIAGRAMS[id]; if (!d) return ''; if (d.custom) return d.svg();
  const out = [`<svg viewBox="0 0 ${d.w} ${d.h}" class="dg" data-dg="${id}" role="group" aria-label="${esc(d.title)} diagram">`];
  out.push('<defs>' + Object.entries(KIND).map(([k, v]) => `<marker id="ah-${k}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${v.c}"/></marker>`).join('') + '</defs>');
  for (const w of d.wires) {
    const k = KIND[w.kind], dd = pathD(w.pts);
    out.push(`<g class="wr k-${w.kind}" data-id="${w.id}" data-order="${w.order}"><path class="halo" d="${dd}" stroke-width="${k.w + 5}"/><path class="ln" d="${dd}" stroke="${k.c}" stroke-width="${k.w}" ${k.dash ? `stroke-dasharray="${k.dash}"` : ''} ${k.cap ? `stroke-linecap="${k.cap}"` : ''} ${w.arrow ? `marker-end="url(#ah-${w.kind})"` : ''}/>` +
      (['fuel', 'oil', 'elec', 'air', 'hot', 'exh', 'vac'].includes(w.kind) ? `<path class="fl" d="${dd}" stroke-width="${Math.max(1.6, k.w - 1.6)}"/>` : '') +
      (w.end === 'cap' ? `<circle class="endcap" cx="${w.pts.at(-1)[0]}" cy="${w.pts.at(-1)[1]}" r="${k.w / 2 + 1.6}" fill="${k.c}"/>` : '') +
      (w.label ? `<text x="${w.lx}" y="${w.ly}" class="t wl" font-size="8.5">${esc(w.label)}</text>` : '') + '</g>');
  }
  for (const n of d.nodes) out.push(`<g class="nd s-${n.shape}${n.part ? ' pick' : ''}" data-id="${n.id}" ${n.part ? `tabindex="0" role="button" aria-label="${esc(n.label)}${n.sub ? ', ' + esc(n.sub) : ''}: show it on the airplane"` : ''}>${shapeSVG(n)}</g>`);
  out.push('<circle class="pulse" r="5" cx="-20" cy="-20" style="display:none"/></svg>');
  return out.join('');
}

// a small helper the sync functions use to change one card without rebuilding it
export function makeQ(root) {
  const g = (id) => root.querySelector(`[data-id="${id}"]`), byId = (id) => root.querySelector('#' + CSS.escape(id));
  const pulses = new Map();
  const q = {
    live(id, on, flow = 0) { const e = g(id); if (!e) return; e.classList.toggle('dead', !on); e.classList.toggle('flow', !!on && flow !== 0); e.classList.toggle('rev', flow < 0); },
    on(id, v, cls = 'run') { const e = g(id); if (e) e.classList.toggle(cls, !!v); },
    bad(id, v) { const e = g(id); if (e) e.classList.toggle('bad', !!v); },
    show(id, v) { const e = g(id); if (e) e.style.display = v ? '' : 'none'; },
    sw(id, v) { const e = g(id); if (e) e.classList.toggle('swon', v > 0.5); },
    cb(id, inn) { const e = g(id); if (e) e.classList.toggle('popped', !inn); },
    text(id, s) { const e = byId(id); if (e && e.textContent !== s) e.textContent = s; },
    selector(id, sel) { const e = g(id); if (!e) return; const p = e.querySelector('.ptr'); if (p) p.style.transform = `rotate(${[0, -90, 90][sel] || 0}deg)`; },
    block(id, s) { q.text(id + '-blk', s ? '✕ ' + s : ''); const e = g(id); if (e) e.classList.toggle('blocked', !!s); },
    // pressure in a line: its shade, and one pulse that runs to the dead end when the pressure changes
    pressure(id, p, on = true, color) {
      const e = g(id); if (!e) return; const ln = e.querySelector('.ln'); const v = Math.max(0, Math.min(1, p));
      e.classList.toggle('dead', !on); ln.style.opacity = on ? (0.35 + 0.65 * v).toFixed(2) : '';
      if (color) ln.style.stroke = color;
      const last = pulses.get(id); if (last == null) { pulses.set(id, { v, t: -1 }); return; }
      if (Math.abs(v - last.v) > 0.006) { last.v = v; if (last.t < 0) last.t = performance.now(); }
    },
    // move the pressure pulses (called every frame)
    tick() {
      const c = root.querySelector('.pulse'); if (!c) return; let shown = false;
      for (const [id, s] of pulses) {
        if (s.t < 0) continue; const k = (performance.now() - s.t) / 1100; const ln = g(id)?.querySelector('.ln'); if (!ln) continue;
        if (k > 1.25) { s.t = -1; continue; }
        const L = ln.getTotalLength(), pt = ln.getPointAtLength(Math.min(1, k) * L); c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); c.setAttribute('stroke', ln.getAttribute('stroke')); shown = true; break;
      }
      c.style.display = shown ? '' : 'none';
    },
  };
  return q;
}
