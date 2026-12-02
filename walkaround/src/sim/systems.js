// Airplane systems. Each one reads and writes plain numbers on the shared state.
// Values and limits are for a Cessna 172S (Lycoming IO-360-L2A, 180 hp, fixed-pitch propeller, 28-volt electrical system).

// Flight controls: pedals ease in and out instead of snapping.
export const controls = { id: 'controls', always: true,
  step(dt, s) { s.rudder += (s.rudderT - s.rudder) * Math.min(1, dt * 6); },
};

// Electrical: battery bus, avionics bus, and the electric flap motor (about 3.5 degrees per second).
export const electrical = { id: 'electrical', always: true,
  init(s) { Object.assign(s, { busVolts: 0, ampsLoad: 0, avionicsPowered: false, flapsMoving: false }); },
  step(dt, s) {
    const alternator = s.engine && s.engine.rpm > 1100;
    s.busVolts = s.master ? (alternator ? 28.2 : 24.3) : 0;
    s.avionicsPowered = s.master && s.avionics;
    const d = s.flapsSet - s.flaps;
    s.flapsMoving = s.master && Math.abs(d) > 0.01;
    if (s.flapsMoving) s.flaps += Math.sign(d) * Math.min(Math.abs(d), 3.5 * dt);
    s.ampsLoad = s.master ? 4 + (s.avionicsPowered ? 6 : 0) + (s.flapsMoving ? 15 : 0) : 0;
  },
};

// Engine: a first-order model ready for an Engine Testing mode. It stays stopped until a mode starts it.
// rpm follows throttle with a lag; oil pressure, oil temperature, EGT and fuel flow follow rpm.
export const engine = { id: 'engine',
  init(s) { s.engine = { running: false, rpm: 0, oilPress: 0, oilTemp: 60, egt: 60, fuelFlow: 0 }; },
  step(dt, s) {
    const e = s.engine, lean = s.mixture < 0.05;
    if (e.running && (lean || s.fuel === 'OFF' || s.ign === 0)) e.running = false;
    const target = e.running ? 650 + s.throttle * 1750 * (0.6 + 0.4 * s.mixture) : 0; // about 2400 rpm static at full throttle
    e.rpm += (target - e.rpm) * Math.min(1, dt * (e.running ? 1.6 : 0.8));
    e.oilPress += ((e.running ? 25 + e.rpm / 2700 * 55 : 0) - e.oilPress) * Math.min(1, dt * 1.5);
    e.oilTemp += ((e.running ? 120 + e.rpm / 2700 * 70 : 60) - e.oilTemp) * Math.min(1, dt * 0.02);
    e.egt += ((e.running ? 900 + e.rpm / 2700 * 500 * s.mixture : 60) - e.egt) * Math.min(1, dt * 0.4);
    e.fuelFlow = e.running ? 2 + (e.rpm / 2700) * 8 * (0.5 + 0.5 * s.mixture) : 0; // gallons per hour
  },
};

// Aerodynamics: lift from airspeed, angle of attack and flap setting, ready for an Aerodynamics mode.
// With no airspeed (parked on the ramp) everything stays at zero.
export const aero = { id: 'aero',
  init(s) { s.aero = { airspeedKt: 0, pitchDeg: 0, aoaDeg: 0, cl: 0, liftLb: 0, stalled: false }; },
  step(dt, s) {
    const a = s.aero, rho = 0.002377, S = 174, v = a.airspeedKt * 1.6878; // slug/ft^3, ft^2, ft/s
    const clFlaps = (s.flaps / 30) * 0.6, stallAoa = 16 - (s.flaps / 30) * 2;
    a.stalled = a.aoaDeg > stallAoa;
    a.cl = a.stalled ? Math.max(0.6, 1.5 - (a.aoaDeg - stallAoa) * 0.08) : 0.3 + 0.1 * a.aoaDeg + clFlaps;
    a.liftLb = 0.5 * rho * v * v * S * a.cl;
  },
};
