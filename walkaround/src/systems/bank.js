// Section 4's Test: new situations on the ideas the lessons teach, never the lesson's own example. Every question has,
// privately, what it measures, the information a student needs, and the evidence that decides it (measure, info,
// evidence; checked by check-systems.mjs and listed in docs/aircraft-systems.md). The stem names the deciding
// conditions; they also sit beside the picture as a list. While a question is open, the schematic card hides values,
// flows and pressure shading, nothing on the airplane names the answer, and the handbook marks nothing as right or
// wrong; all of that is shown after the answer, with the reason for each choice.
//
// kinds: choice (one answer; written: true means exam style, no animation), multi (all that apply), pick (find it on the
// airplane), trace (choose the parts of a path in order on the card), book (find the line in the handbook, or, with
// choices, answer with the handbook open), oral (say it, then compare with a good answer).
// bench: 'pitot-bench' (a specified pitot blockage) and 'diag-bench' (observable evidence only): one of each is in
// every test.
import { ROUTES as R, COLORS as K, pressurePaths } from './lessons.js';

const OK = '#1E7A46', BAD = '#B3261E', HL = '#00A6D6';
const lab = (A, key, text, at, o = {}) => A.label(key, { text, at, color: o.color || '#18232B', side: o.side || 'up', sub: o.sub, pin: o.pin !== false, quiet: o.quiet });
// after the answer: the evidence on the airplane, highlighted and named
const mark = (A, key, parts, text, o = {}) => { A.hl(key, parts, { xray: !!o.xray, color: o.color || OK, pulse: o.pulse ?? true, opacity: o.opacity ?? 0.5 }); if (text) lab(A, key, text, o.at || parts[0], { color: o.color || OK, sub: o.sub, side: o.side }); };
const run = (S, n = 40) => { for (let i = 0; i < n; i++) S.step(0.1); };
const path = (A, key, pts, color, o = {}) => A.path(key, { pts, color, w: o.w || 0.011, flow: o.flow, style: o.style, pressure: o.pressure, on: o.on, dir: o.dir });
// a climb or descent after the question, shown three times faster (labelled on the picture)
function move(A, S, ft) { S.freeze(false); S.air.climbScale = 3; S.air.vs = ft > 0 ? 500 : -500; S.air.levelAt = S.air.altTrue + ft; lab(A, 'spd', `${ft > 0 ? 'Climb' : 'Descent'} of ${Math.abs(ft)} ft, shown 3× faster`, [3.2, 2.9, 0], { quiet: true, pin: false }); }

const Q = [];
const add = (o) => Q.push(o);

// =====================================================================================================================
// Electrical
add({ id: 'bus-avn', concept: 'bus-power', kind: 'choice',
  measure: 'Knows the radios need the avionics master as well as the master switch.', info: 'Which switches are on; what the radios draw from.', evidence: 'Master ON and gauges working prove the bus has power; the avionics master is OFF.',
  q: 'Before starting, you switch the master on to listen to the weather on the radio. The fuel gauges and warning lights work, but the radios stay dark. What is the most likely reason?',
  given: ['Parked, engine stopped', 'Master switch ON (both halves)', 'Fuel gauges reading, warning lights on', 'Radios dark'],
  choices: ['The avionics master switch is off', 'The radios only work once the alternator is charging', 'The battery is too weak to run radios', 'The radios are powered by the magnetos'], answer: 0,
  why: ['Right: the radios are on the avionics bus, which also needs the avionics master switch.', 'The radios work on the battery too; the handbook’s cabin check turns the avionics on before the engine is started (p. 4-7).', 'A battery that runs the gauges and warning lights is not flat; nothing here points to it.', 'The magnetos only make the spark for the engine; they power nothing in the cabin.'],
  setup(A, S) { S.setup('cold', { bat: 1, alt: 1 }); }, view: 'switches',
  reveal(A) { mark(A, 'a', ['Avionics_Master_BUS1', 'Avionics_Master_BUS2'], 'Avionics master: OFF', { sub: 'the radios’ own switch' }); },
  explain: 'Two switches stand between the battery and a radio: the master switch puts the battery on the bus, and the avionics master connects the avionics bus.', src: ['n-cabin', 'phak-elec'] });

add({ id: 'bus-multi', concept: 'bus-power', kind: 'multi',
  measure: 'Separates electrical loads from engine-driven and air-pressure equipment with the engine stopped.', info: 'Switch positions; what drives each item.', evidence: 'Master and BCN on, avionics off, engine stopped.',
  q: 'The engine is stopped. The master switch and the beacon switch are on; the avionics master is off. Which of these have electrical power, or would run if you worked them?',
  given: ['Engine stopped', 'Master ON (both halves)', 'BCN ON', 'Avionics master OFF'],
  choices: ['The beacon', 'The fuel quantity gauges', 'The flap motor, if you move the flap lever', 'The radios', 'The attitude indicator', 'The vacuum pumps'], answer: [0, 1, 2],
  why: ['Yes: it is on the bus through its own switch, which is on.', 'Yes: they are electric and need only the master switch.', 'Yes: the flaps are driven by an electric motor on the bus.', 'No: the avionics master is off.', 'No: its gyro is spun by suction, and the engine is stopped.', 'No: they are driven by the engine, not by electricity.'],
  setup(A, S) { S.setup('cold', { bat: 1, alt: 1, beacon: 1 }); }, view: 'panel',
  reveal(A) { A.pip({ view: 'beaconPip', label: 'The beacon, flashing' }); mark(A, 'f', ['Fuel_Quantity_Gauge'], 'Fuel gauges: reading'); },
  src: ['n-cabin', 'phak-elec', 's-vac', 'n3-ctl'] });

add({ id: 'path-bcn', concept: 'elec-path', kind: 'trace', diagram: 'elec',
  measure: 'Can follow the current from its source to one device, and knows the BAT switch is not in that path.', info: 'The electrical card.', evidence: 'Engine stopped: the battery is the only source.',
  q: 'The engine is stopped and the beacon is flashing. On the card, choose the parts the beacon’s current passes through, in order, starting at its source.',
  given: ['Engine stopped', 'Master ON', 'BCN ON'],
  order: ['battery', 'contactor', 'bus', 'bcnsw', 'bcn'], pool: ['bus', 'alternator', 'bcn', 'batsw', 'battery', 'bcnsw', 'altsw', 'contactor'],
  names: { battery: 'Battery', contactor: 'Battery contactor', bus: 'Bus', bcnsw: 'BCN switch', bcn: 'Beacon', alternator: 'Alternator', batsw: 'BAT switch', altsw: 'ALT switch' },
  setup(A, S) { S.setup('cold', { bat: 1, alt: 1, beacon: 1 }); }, view: 'hero',
  reveal(A) { A.pip({ view: 'beaconPip', label: 'The beacon' }); mark(A, 'b', ['Battery'], 'Battery: the only source now', { xray: true }); },
  explain: 'The BAT switch is not in the path: it only closes the battery contactor, which carries the current. With the engine stopped the alternator supplies nothing.', src: ['phak-elec'] });

add({ id: 'path-oral', concept: 'elec-path', kind: 'oral',
  measure: 'Can explain source, bus and device, and the switch that closes the contactor.', info: 'Recall.', evidence: 'None needed.',
  q: 'Out loud: with the engine stopped and the master on, how does electricity get from the battery to the fuel quantity gauges, and what does the BAT switch do along the way?',
  model: 'From the battery, through the battery contactor, to the bus, and from the bus to the fuel gauges. The BAT half of the master switch closes the contactor; it does not carry the current itself. With the engine stopped the battery is the only source, so the ammeter shows a discharge.',
  src: ['phak-elec'] });

add({ id: 'diag-volts', concept: 'volts-discharge', kind: 'choice', bench: 'diag-bench', revealDiagram: 'elec',
  measure: 'Draws only the conclusion the evidence supports: the battery is carrying the load; rules out the low-RPM note.', info: 'RPM, the VOLTS light, the ammeter.', evidence: 'Cruise RPM, VOLTS on, ammeter on discharge; nothing about the cause.',
  q: 'In cruise you notice this on the panel. From what you can observe, which conclusion does the evidence support?',
  given: ['Cruise, 4,500 ft, about 2,250 RPM', 'VOLTS light on', 'Ammeter needle on the discharge side', 'Oil, fuel and suction readings in the green'],
  choices: ['The alternator is not supplying the electrical load; the battery is', 'It is the low-RPM indication in the handbook’s NOTE and will go out by itself', 'The battery has failed', 'The alternator is overcharging the battery'], answer: 0,
  why: ['Right: that is everything these two indications establish.', 'That NOTE is about low RPM with a load, such as a slow taxi. At cruise RPM the alternator should carry the load.', 'A discharge means current is flowing out of the battery: the battery is the part still working.', 'Overcharging shows as a high charge on the ammeter, not as a discharge with VOLTS.'],
  setup(A, S) { S.setup('cruise', { altFail: true }); run(S); S.freeze(true); }, view: 'leftpanel',
  reveal(A) { mark(A, 'v', ['Annunciator_Lamp_3_Label'], 'VOLTS', { color: BAD }); mark(A, 'm', ['Vacuum_Ammeter_Gauge'], 'Ammeter: discharge', { color: BAD, side: 'left' }); },
  explain: 'Several faults look exactly like this: the ALT half switched off, the ALT FLD breaker out, a failed alternator or belt, or the alternator shut down by its overvoltage protection. The panel shows only that the battery is carrying the load. Here the alternator had failed: the card now shows no current from it. The checklist on p. 3-11 starts with the avionics master OFF and checking the ALT FLD breaker.',
  src: ['e-volts', 'a-elec', 'phak-elec'] });

add({ id: 'amm-read', concept: 'volts-discharge', kind: 'choice', written: true,
  measure: 'Knows what the ammeter measures.', info: 'Recall.', evidence: 'None.',
  q: 'In cruise the ammeter needle sits on the discharge side. What does that mean?',
  choices: ['Current is flowing out of the battery: it is supplying some or all of the load', 'The battery is being charged', 'The alternator is producing more than the airplane needs', 'The engine is losing power'], answer: 0,
  why: ['Right: the ammeter shows current into the battery (charge) or out of it (discharge).', 'Charging shows on the other side of zero.', 'Then the extra would charge the battery, a charge reading.', 'The ammeter is about electrical current, not engine power.'],
  src: ['phak-elec'] });

add({ id: 'lowrpm-taxi', concept: 'volts-lowrpm', kind: 'choice',
  measure: 'Applies the p. 3-11 NOTE: no recycling when VOLTS goes out at higher RPM.', info: 'RPM, the loads switched on, what happened with more RPM.', evidence: 'Low RPM with heavy loads; VOLTS out at 1,800 RPM.',
  q: 'You taxi slowly with these lights on. VOLTS comes on and the ammeter shows a discharge. At the run-up, at 1,800 RPM, VOLTS goes out and the ammeter shows a charge. What does the handbook say about the master switch?',
  given: ['Taxiing at about 700 RPM', 'Landing light, taxi light and pitot heat on', 'VOLTS on at low RPM; out at 1,800 RPM'],
  choices: ['It need not be recycled: no overvoltage has occurred', 'Turn both halves off and on again to reset the alternator', 'Turn the ALT half off for the rest of the flight', 'Pull the ALT FLD circuit breaker'], answer: 0,
  why: ['Right: the NOTE on p. 3-11 describes exactly this and says the master switch need not be recycled.', 'The NOTE says recycling is not needed here: the alternator was never shut down.', 'That would put the whole load on the battery although the alternator is working.', 'Nothing here calls for that; the light went out at higher RPM, as the NOTE describes.'],
  setup(A, S) { S.setup('idle', { thr: 0.03, land: 1, taxi: 1, pitotHeat: 1 }); run(S, 20); }, view: 'annunc',
  reveal(A, S) { S.set('thr', 0.68); lab(A, 'r', 'Throttle up: VOLTS goes out', 'Annunciator_Lamp_3_Label', { color: OK }); },
  src: ['e-volts'] });

add({ id: 'lowrpm-book', concept: 'volts-lowrpm', kind: 'book', target: ['e-volts:note'],
  measure: 'Can find the handbook’s explanation of VOLTS at low RPM.', info: 'Section 3, electrical malfunctions.', evidence: 'The NOTE under the VOLTS checklist.',
  q: 'VOLTS came on during a slow taxi with the lights on and went out at higher RPM. Find the handbook passage that explains this.',
  src: ['e-volts'] });

add({ id: 'cl-again', concept: 'elec-checklist', kind: 'book', target: ['e-volts:s7'],
  measure: 'Can navigate the checklist past the reset to the second branch.', info: 'Section 3, p. 3-11.', evidence: 'Step 7 under “If low voltage annunciator illuminates again”.',
  q: 'VOLTS came on in flight. You worked the checklist through the master switch reset, and VOLTS comes on again. Find the step that says what to do with the alternator now.',
  src: ['e-volts'] });

add({ id: 'cl-order', concept: 'elec-checklist', kind: 'book', keepOrder: false,
  measure: 'Follows the exact order of the VOLTS checklist.', info: 'Section 3, p. 3-11 (open book).', evidence: 'Step 2 is followed by step 3.',
  q: 'Following the low-voltage checklist exactly, which step comes right after “Alternator Circuit Breaker (ALT FLD) -- CHECK IN”? You may use the handbook.',
  choices: ['Master Switch -- OFF (both sides)', 'Avionics Master Switch -- OFF', 'Alternator -- OFF', 'Low Voltage Annunciator (VOLTS) -- CHECK OFF'], answer: 0,
  why: ['Right: step 3.', 'That is step 1, before the breaker.', 'That is step 7, only if VOLTS comes on again.', 'That is step 5, after the master switch is back on.'],
  src: ['e-volts'] });

add({ id: 'cl-charge', concept: 'elec-checklist', kind: 'book',
  measure: 'Uses the right checklist for the opposite ammeter indication.', info: 'Section 3, p. 3-11 (open book).', evidence: 'Full-scale charge, not discharge.',
  q: 'In cruise the ammeter needle swings to full-scale charge. What is the handbook’s first step? You may use the handbook.',
  choices: ['Alternator -- OFF', 'Avionics Master Switch -- OFF', 'Master Switch -- OFF (both sides)', 'Nonessential Electrical Equipment -- OFF'], answer: 0,
  why: ['Right: step 1 of “Ammeter shows excessive rate of charge”. The caution warns of compass deviation of up to 25° with the alternator off.', 'That is the first step of the VOLTS checklist, a different indication.', 'That is in the VOLTS checklist, not this one.', 'That is step 2 here, after the alternator is off.'],
  src: ['e-charge'] });

add({ id: 'cl-oral', concept: 'elec-checklist', kind: 'oral',
  measure: 'Recalls the second branch of the VOLTS checklist.', info: 'Recall.', evidence: 'None.',
  q: 'Out loud: VOLTS came on in flight, you worked the checklist, and after the reset VOLTS comes on again. What are the remaining steps?',
  model: 'Alternator OFF; nonessential radio and electrical equipment OFF; terminate the flight as soon as practical (p. 3-11). The battery now carries everything, so save it, for the flaps and, at night, the landing light.',
  src: ['e-volts', 'a-elec'] });

// =====================================================================================================================
// Engine
add({ id: 'stroke-comp', concept: 'four-stroke', kind: 'choice', written: true,
  measure: 'Knows what happens in each stroke.', info: 'Recall.', evidence: 'None.',
  q: 'In which stroke are both valves closed while the piston moves up, squeezing the fuel-air mixture?',
  choices: ['Compression', 'Intake', 'Power', 'Exhaust'], answer: 0, keepOrder: true,
  why: ['Right.', 'In the intake stroke the piston moves down with the intake valve open.', 'In the power stroke the piston is pushed down by the burning gas.', 'In the exhaust stroke the exhaust valve is open.'],
  src: ['phak-eng'] });

add({ id: 'stroke-turns', concept: 'four-stroke', kind: 'choice', written: true,
  measure: 'Knows the four strokes take two turns and only one pushes.', info: 'Recall.', evidence: 'None.',
  q: 'How many turns of the crankshaft does one cylinder need to complete its four strokes, and how many of those strokes push the piston?',
  choices: ['Two turns; one stroke pushes', 'One turn; all four push', 'Two turns; two strokes push', 'Four turns; one stroke pushes'], answer: 0,
  why: ['Right: intake, compression, power, exhaust over two turns; only the power stroke pushes.', 'Each stroke is half a turn, so four strokes take two turns.', 'Only the power stroke is driven by burning gas.', 'Each stroke is half a turn.'],
  src: ['phak-eng'] });

add({ id: 'thr-pick', concept: 'throttle', kind: 'pick',
  measure: 'Finds the control that sets RPM.', info: 'The lower panel from the seat.', evidence: 'The throttle opens the air valve; RPM follows.',
  q: 'The engine is idling. Point to the control you push in to bring the RPM up to 1,800 for the run-up.',
  given: ['Engine idling, parking brake set', 'Mixture full rich'],
  cands: [{ parts: ['Throttle'], name: 'Throttle' }, { parts: ['Mixture'], name: 'Mixture', why: 'The mixture sets how much fuel goes with the air the throttle lets in; it is already full rich.' }, { parts: ['Flap_Selector_Lever'], name: 'Flap lever', why: 'That moves the flaps.' }, { parts: ['Added_Cabin_Heat_Knob'], name: 'CABIN HT knob (added to the model)', why: 'That lets heated air into the cabin.' }], answer: 0,
  setup(A, S) { S.setup('idle'); }, view: 'lowcenter',
  reveal(A) { A.pip({ view: 'tachPip', label: 'Tachometer' }); },
  src: ['n3-eng', 'n-runup'] });

add({ id: 'thr-what', concept: 'throttle', kind: 'choice', written: true,
  measure: 'Knows what the throttle changes with a fixed-pitch propeller.', info: 'Recall.', evidence: 'None.',
  q: 'In this airplane, with its fixed-pitch propeller, what does pushing the throttle in change?',
  choices: ['More fuel-air mixture goes into the cylinders, so the RPM rises', 'The propeller blades take a bigger bite', 'The spark plugs fire earlier', 'Only the fuel increases, so the mixture gets richer'], answer: 0,
  why: ['Right: with a fixed-pitch propeller the RPM, read on the tachometer, is the measure of power (PHAK p. 7-5).', 'The blades of a fixed-pitch propeller never change angle.', 'Spark timing does not change with the throttle.', 'Fuel is metered in proportion to the air, so the ratio stays about the same.'],
  src: ['phak-eng', 'n3-eng'] });

add({ id: 'rpm-static', concept: 'rpm-limits', kind: 'choice',
  measure: 'Checks a reading against the handbook’s static RPM.', info: 'The tachometer reading; Section 2 limits.', evidence: 'About 2,350 RPM at full throttle standing still.',
  q: 'Standing still with the brakes set, you open the throttle fully. The tachometer settles at about 2,350 RPM. Against the handbook, what is this?',
  given: ['Parked, parking brake set', 'Full throttle, mixture full rich', 'Tachometer about 2,350 RPM'],
  choices: ['Normal: static RPM at full throttle is 2,300 to 2,400', 'Too low: full throttle should give 2,700 RPM', 'Too high: it is over the green arc', 'It can only be judged in flight'], answer: 0,
  why: ['Right (p. 2-5).', '2,700 is the red line, the maximum. Standing still, a fixed-pitch propeller cannot reach it.', 'At sea level the green arc runs to 2,500 RPM.', 'The handbook gives a static figure for exactly this check.'],
  setup(A, S) { S.setup('idle', { thr: 1 }); }, view: 'leftpanel',
  reveal(A) { A.pip({ view: 'tachPip', label: 'Tachometer: about 2,350' }); },
  src: ['l-power', 'l-mark'] });

add({ id: 'rpm-book', concept: 'rpm-limits', kind: 'book', target: ['l-mark:tach'],
  measure: 'Reads the tachometer markings, which change with altitude.', info: 'Section 2, p. 2-6.', evidence: 'The tachometer row.',
  q: 'Find where the tachometer’s green arc ends at 5,000 feet.',
  explain: 'At 5,000 ft the green arc ends at 2,600 RPM; the red line is 2,700.', src: ['l-mark'] });

add({ id: 'mix-what', concept: 'mixture', kind: 'choice', written: true,
  measure: 'Knows the mixture works on the fuel, at the fuel/air control unit.', info: 'Recall.', evidence: 'None.',
  q: 'The mixture knob works on which part of the 172S fuel system?',
  choices: ['The fuel/air control unit, which meters the fuel to the air', 'The fuel selector valve', 'The magnetos', 'The induction air filter'], answer: 0,
  why: ['Right: it sets the fuel for the air coming in; at idle cutoff it stops the fuel there.', 'The selector chooses the tank.', 'The magnetos are worked by the ignition switch.', 'The filter cleans the incoming air; the mixture does not touch it.'],
  src: ['n3-eng', 'n3-fuel'] });

add({ id: 'mix-start', concept: 'mixture', kind: 'choice', written: true,
  measure: 'Predicts the effect of idle cutoff after a primed start.', info: 'The start sequence.', evidence: 'Fuel reaches the nozzles only with the mixture open.',
  q: 'During a start the engine fires on the priming fuel, but you leave the mixture at idle cutoff. What happens?',
  choices: ['It runs for a few seconds on the priming fuel, then stops', 'It keeps running normally: the mixture only matters in flight', 'It runs faster, because the mixture is lean', 'The starter keeps it running'], answer: 0,
  why: ['Right: idle cutoff stops the fuel at the control unit. That is why the handbook’s sequence ends with the mixture advanced to rich (p. 4-12).', 'Without fuel through the control unit the engine cannot keep running.', 'Idle cutoff is not lean: it is no fuel at all.', 'The starter only turns the engine while you hold START.'],
  src: ['n-start', 'n3-eng'] });

// =====================================================================================================================
// Fuel
add({ id: 'fuel-trace', concept: 'fuel-path', kind: 'trace', diagram: 'fuel',
  measure: 'Follows the fuel forward of the firewall in order.', info: 'The fuel card.', evidence: 'The order in Section 7, p. 7-38.',
  q: 'The engine is idling. Starting at the fuel strainer, choose each part the fuel passes through, in order, until it reaches the cylinders.',
  given: ['Engine idling', 'Selector BOTH, shutoff ON (in)'],
  order: ['strainer', 'edp', 'fcu', 'divider', 'nozzles'], pool: ['fcu', 'auxpump', 'nozzles', 'strainer', 'reservoir', 'divider', 'mix', 'edp'],
  names: { strainer: 'Strainer', edp: 'Engine-driven pump', fcu: 'Fuel/air control unit', divider: 'Flow divider', nozzles: 'Nozzles', auxpump: 'Auxiliary pump', reservoir: 'Reservoir tank', mix: 'Mixture knob' },
  setup(A, S) { S.setup('idle'); }, view: 'fuelside',
  reveal(A) { A.hide(['Cowl_Lower']); path(A, 'f1', R.fuelEng, K.fuel, { flow: 0.4 }); path(A, 'f2', R.fuelTop, K.fuel, { flow: 0.4 }); },
  explain: 'The auxiliary pump and the reservoir come before the strainer; the mixture knob works the control unit from the cockpit, it is not in the fuel line.', src: ['n3-fuel'] });

add({ id: 'fuel-pump', concept: 'fuel-path', kind: 'choice',
  measure: 'Knows which pump delivers fuel in normal running.', info: 'Engine running, auxiliary pump off.', evidence: 'The aux pump switch is OFF; the engine is turning.',
  q: 'In cruise, with the auxiliary fuel pump switched off, what is pushing the fuel to the fuel/air control unit?',
  given: ['Cruise, engine running about 2,250 RPM', 'Auxiliary fuel pump switch OFF'],
  choices: ['The engine-driven fuel pump', 'The electric auxiliary fuel pump', 'Gravity alone, from the high wing', 'The vacuum pumps'], answer: 0,
  why: ['Right: the auxiliary pump is for starting and for a failure of the engine-driven pump (p. 7-43).', 'It is switched off.', 'This fuel-injected engine needs the pressure of a pump.', 'The vacuum pumps work the gyro instruments, not the fuel.'],
  setup(A, S) { S.setup('cruise'); }, view: 'switches',
  reveal(A) { mark(A, 'p', ['Engine_Driven_Fuel_Pump'], 'Engine-driven fuel pump', { xray: true }); A.pip({ view: 'engine', label: 'Behind the engine' }); },
  src: ['n3-fuel'] });

add({ id: 'fuel-edp', concept: 'fuel-path', kind: 'book',
  measure: 'Recognises the sign of an engine-driven pump failure and finds the action.', info: 'Section 3, p. 3-20 (open book).', evidence: 'Fuel flow drops, then power, with fuel in both tanks.',
  q: 'In cruise the fuel flow suddenly drops and the engine loses power, though both tanks are more than half full. What is the first thing the handbook says to do? You may use the handbook.',
  choices: ['Auxiliary fuel pump ON', 'Mixture to idle cutoff', 'Fuel selector OFF', 'Master switch OFF'], answer: 0,
  why: ['Right: the handbook describes this as a failed engine-driven pump; the auxiliary pump takes over (p. 3-20).', 'That would stop the engine altogether.', 'The 172S selector has no OFF, and stopping the fuel would stop the engine.', 'The auxiliary pump needs electrical power.'],
  src: ['a-edp', 'n3-fuel'] });

add({ id: 'sel-takeoff', concept: 'fuel-selector', kind: 'choice',
  measure: 'Applies the BOTH limitation for takeoff.', info: 'The selector position.', evidence: 'Selector on LEFT before takeoff.',
  q: 'You are holding short, ready for takeoff, and you see the fuel selector is on LEFT. What does the handbook require?',
  given: ['Holding short, before takeoff', 'Fuel selector LEFT', 'Both tanks about 3/4'],
  choices: ['Turn it to BOTH: takeoff and landing are on BOTH', 'Leave it: either tank may be used for takeoff', 'Turn it to RIGHT to balance the tanks', 'Turn it OFF and use the auxiliary pump'], answer: 0,
  why: ['Right (p. 2-11).', 'Single-tank use is limited to level flight.', 'RIGHT is still a single tank.', 'The 172S selector has no OFF.'],
  setup(A, S) { S.setup('idle', { sel: 1 }); }, view: 'floor',
  reveal(A) { mark(A, 's', ['Fuel_Selector_Handle'], 'Selector: to BOTH'); },
  src: ['l-fuel'] });

add({ id: 'sel-level', concept: 'fuel-selector', kind: 'choice', written: true,
  measure: 'Knows the single-tank limitation.', info: 'Recall.', evidence: 'None.',
  q: 'With LEFT or RIGHT selected, the 172S handbook limits you to:',
  choices: ['Level flight only', 'Climbs only', 'Any flight, provided the tank is more than half full', 'Ground operation only'], answer: 0,
  why: ['Right (p. 2-11).', 'Takeoff and climb are on BOTH.', 'The limit does not depend on the quantity.', 'Single tanks may be used in level flight.'],
  src: ['l-fuel'] });

add({ id: 'sel-pick', concept: 'fuel-selector', kind: 'pick',
  measure: 'Knows the selector has no OFF and finds the separate shutoff.', info: 'The floor between the seats.', evidence: 'The red knob ahead of the selector.',
  q: 'Point to the control that stops all fuel to the engine, whichever tank is selected.',
  cands: [{ parts: ['Fuel_Shutoff_Valve_Knob'], name: 'Fuel shutoff valve (red knob)' }, { parts: ['Fuel_Selector_Handle'], name: 'Fuel selector', why: 'BOTH, LEFT, RIGHT: the 172S selector has no OFF (this model’s placard wrongly shows one).' }, { parts: ['Elevator_Trim_Wheel'], name: 'Trim wheel', why: 'That trims the elevator.' }], answer: 0,
  setup(A, S) { S.setup('idle'); }, view: 'floor',
  src: ['l-plac', 'n3-fuel'] });

add({ id: 'usable-gauges', concept: 'fuel-usable', kind: 'choice',
  measure: 'Reads the gauges and applies “0 is not usable”.', info: 'Both gauge readings; tank size.', evidence: 'Left about 1/4 of 26.5; right on its red line.',
  q: 'In cruise on BOTH, the left fuel gauge reads about 1/4 and the right reads 0, on its red line. About how much usable fuel do you have?',
  given: ['Cruise, selector BOTH', 'Left gauge about 1/4', 'Right gauge 0, on its red line'],
  choices: ['About 6.5 gallons, all of it in the left tank', 'About 8 gallons: 6.5 left plus 1.5 right', 'About 13 gallons', 'None: one empty tank makes the other unusable'], answer: 0,
  why: ['Right: 1/4 of 26.5 usable gallons, and fuel remaining after a gauge reads 0 cannot be safely used (p. 2-11).', 'The 1.5 gallons under the red line are unusable (p. 2-6).', 'That would be 1/4 of both tanks.', 'The left tank still feeds the engine.'],
  setup(A, S) { S.setup('cruise', { fuelL: 6.6, fuelR: 0 }); }, view: 'engcol',
  reveal(A) { mark(A, 'g', ['Fuel_Quantity_Gauge'], 'Left about 1/4, right 0'); },
  src: ['l-fuel', 'l-mark', 'g-fuel'] });

add({ id: 'usable-book', concept: 'fuel-usable', kind: 'book', target: ['g-fuel:each', 'l-plac:filler'],
  measure: 'Can find usable fuel per tank.', info: 'Section 1 or the placards in Section 2.', evidence: '26.5 gallons usable per tank.',
  q: 'Find how much usable fuel one tank holds.', src: ['g-fuel', 'l-plac'] });

add({ id: 'grades', concept: 'fuel-usable', kind: 'choice', written: true,
  measure: 'Knows the approved grades.', info: 'Recall.', evidence: 'None.',
  q: 'Which fuel does the 172S handbook approve?',
  choices: ['100LL (blue) or 100 (green)', 'Jet A', 'Automotive gasoline', '80 (red) only'], answer: 0,
  why: ['Right (p. 1-4; also on the placard by each filler cap).', 'Jet A is fuel for turbine and diesel engines; it does not belong in this engine.', 'It is not an approved grade in the handbook.', 'It is not an approved grade in the handbook.'],
  src: ['g-fuel', 'l-plac'] });

// =====================================================================================================================
// Starting and ignition
add({ id: 'ign-master', concept: 'ignition', kind: 'choice',
  measure: 'Knows the magnetos do not need the electrical system.', info: 'What makes the spark.', evidence: 'Engine running; master switched off.',
  q: 'In cruise you switch both halves of the master switch OFF. What happens to the engine?',
  given: ['Cruise, engine running', 'Ignition key on BOTH', 'Master switch: both halves to OFF'],
  choices: ['It keeps running: the magnetos make their own spark', 'It stops: the spark plugs need the battery', 'It runs on one magneto only', 'It stops when the battery’s charge runs out'], answer: 0,
  why: ['Right (PHAK p. 7-15).', 'The magnetos are driven by the engine and make their own high voltage.', 'Both magnetos keep firing; the key is still on BOTH.', 'The engine never used the battery for its spark.'],
  setup(A, S) { S.setup('cruise'); }, view: 'switches',
  reveal(A, S) { S.set('bat', 0); A.pip({ view: 'tachPip', label: 'Tachometer: still running' }); },
  src: ['phak-eng'] });

add({ id: 'ign-trace', concept: 'ignition', kind: 'trace', diagram: 'start',
  measure: 'Separates the starter circuit from the ignition.', info: 'The starter and ignition card.', evidence: 'START closes the starter contactor.',
  q: 'You hold the key at START. On the card, trace the current from its source to the part that turns the crankshaft.',
  given: ['Engine stopped', 'Master ON', 'Key held at START'],
  order: ['battery', 'bus', 'stcon', 'starter', 'ring'], pool: ['stcon', 'magL', 'battery', 'ring', 'key', 'plugs', 'starter', 'bus'],
  names: { battery: 'Battery', bus: 'Bus', stcon: 'Starter contactor', starter: 'Starter motor', ring: 'Ring gear (crankshaft)', key: 'Ignition switch', magL: 'Left magneto', plugs: 'Spark plugs' },
  setup(A, S) { S.setup('cold', { bat: 1, alt: 1 }); }, view: 'engineLow',
  reveal(A) { A.hide(['Cowl_Lower']); mark(A, 's', ['Starter'], 'Starter motor', { xray: true }); },
  explain: 'The key only closes the starter contactor; the magnetos and plugs are not in the starter’s circuit. They are turned by the engine and make their own spark.', src: ['phak-eng', 'n-start'] });

add({ id: 'ign-oral', concept: 'ignition', kind: 'oral',
  measure: 'Explains why a propeller is always treated as live.', info: 'Recall.', evidence: 'None.',
  q: 'Out loud: a friend says “the key is off and the master is off, so the propeller is safe to touch.” What do you tell them?',
  model: 'Treat it as live anyway. The magnetos make their own spark whenever the engine turns; they do not need the battery or the master switch. OFF works only by grounding them, so a magneto that is not grounded, for example through a broken wire, can still fire a cylinder if the propeller is moved (PHAK pp. 7-15 to 7-16).',
  src: ['phak-eng'] });

add({ id: 'mag-numbers', concept: 'mag-check', kind: 'choice', written: true,
  measure: 'Applies both magneto limits.', info: 'The two drops.', evidence: 'Drops 75 and 140: both under 150, difference 65.',
  q: 'Run-up at 1,800 RPM: on R the RPM drops 75; on L it drops 140. Is this within the handbook’s limits?',
  choices: ['No: the difference between the magnetos is more than 50 RPM', 'Yes: both drops are under 150 RPM', 'No: any drop over 100 RPM fails', 'Yes: only the larger drop matters'], answer: 0,
  why: ['Right: 140 minus 75 is 65, more than the 50 allowed between magnetos (p. 4-15).', 'That is only one of the two limits.', 'The limit on one magneto is 150 RPM.', 'Both the drop and the difference count.'],
  src: ['n-runup'] });

add({ id: 'mag-nodrop', concept: 'mag-check', kind: 'choice',
  measure: 'Recognises “no drop” as a fault sign.', info: 'The tachometer during the check.', evidence: 'No RPM change on R.',
  q: 'During the magneto check you turn the key from BOTH to R, and the RPM does not drop at all. What may this mean?',
  given: ['Run-up, 1,800 RPM', 'Key turned from BOTH to R', 'No RPM drop at all'],
  choices: ['A magneto may not be grounded, or the timing is set too far advanced', 'A perfect result: the best possible magneto check', 'The left magneto has failed', 'The mixture is too rich'], answer: 0,
  why: ['Right (p. 4-23): an ungrounded magneto would also fire with the key OFF.', 'A small drop is normal; none at all is the warning sign.', 'A failed left magneto would show on L, not on R.', 'The mixture is not what this check tests.'],
  setup(A, S) { S.setup('runup', { key: 1, magNoDrop: true }); }, view: 'leftpanel',
  reveal(A) { A.pip({ view: 'tachPip', label: 'Tachometer: no drop on R' }); },
  src: ['n-runup'] });

add({ id: 'mag-book', concept: 'mag-check', kind: 'book', target: ['n-runup:mags'],
  measure: 'Can find the magneto limits.', info: 'Section 4.', evidence: 'The run-up passage.',
  q: 'Find the largest RPM difference the handbook allows between the two magnetos.', src: ['n-runup'] });

add({ id: 'pwr-off', concept: 'power-sources', kind: 'multi', written: true,
  measure: 'Sorts equipment by power source.', info: 'Recall.', evidence: 'None.',
  q: 'In flight with the engine running, the master switch is turned off. Which of these still work?',
  choices: ['The engine’s spark', 'The attitude indicator', 'The altimeter', 'The flaps', 'The fuel quantity gauges', 'The radios'], answer: [0, 1, 2],
  why: ['Yes: the magnetos make their own.', 'Yes: it runs on suction from engine-driven pumps.', 'Yes: it needs only static pressure.', 'No: they have an electric motor.', 'No: they are electric.', 'No: they need the bus and the avionics master.'],
  src: ['phak-eng', 's-vac', 'phak-ps', 'n3-ctl'] });

add({ id: 'pwr-start', concept: 'power-sources', kind: 'multi', written: true,
  measure: 'Knows which parts of a start depend on the battery.', info: 'Recall of the start.', evidence: 'None.',
  q: 'During a normal cold start, which of these depend on the battery?',
  choices: ['The starter motor', 'The auxiliary fuel pump, used to prime', 'The magneto spark', 'The engine-driven fuel pump', 'The vacuum pumps'], answer: [0, 1],
  why: ['Yes: it is an electric motor.', 'Yes: it is electric.', 'No: the magnetos make their own spark as the engine turns.', 'No: it is driven by the engine.', 'No: they are driven by the engine.'],
  src: ['n-start', 'phak-eng', 'n3-fuel'] });

// =====================================================================================================================
// Oil and cooling
add({ id: 'oil-diag', concept: 'oil-readings', kind: 'choice', bench: 'diag-bench', revealDiagram: 'oil',
  measure: 'Reads the two oil gauges together and draws the handbook’s conclusion.', info: 'Pressure and temperature, together.', evidence: 'Pressure low and temperature high at the same time.',
  q: 'In cruise you see these two readings together. What does this combination point to, according to the handbook?',
  given: ['Cruise', 'Oil pressure needle low, near its red line', 'Oil temperature high and rising toward its red line', 'Other gauges normal'],
  choices: ['A real loss of oil: the handbook calls this good reason to suspect an engine failure is imminent', 'Probably a faulty pressure gauge: land at the nearest airport to check it', 'Normal after a long climb', 'An electrical fault in the gauges'], answer: 0,
  why: ['Right: low pressure with rising temperature (p. 3-21). Reduce power and pick a field for a forced landing.', 'That is the reading when pressure drops but temperature stays normal.', 'A climb can raise oil temperature, but it does not drop oil pressure to its red line.', 'The two needles agree with each other: both point to the oil itself.'],
  setup(A, S) { S.setup('cruise', { oilQt: 1.6 }); S.e.oilP = 24; S.e.oilT = 232; run(S, 12); S.e.oilP = 24; S.e.oilT = 232; S.freeze(true); }, view: 'engcol',
  reveal(A) { mark(A, 'o', ['Oil_Temp_Pressure_Gauge'], 'Pressure low, temperature high', { color: BAD, side: 'left' }); },
  explain: 'One reading alone could be the gauge. Two independent readings agreeing make a real problem far more likely. Here the card now shows the cause: only 1.6 quarts left.', src: ['a-oil', 'l-mark'] });

add({ id: 'oil-partial', concept: 'oil-readings', kind: 'choice',
  measure: 'Distinguishes the low-pressure, normal-temperature case.', info: 'Both oil readings.', evidence: 'Pressure low, temperature steady and normal.',
  q: 'In cruise the oil pressure needle has dropped low in its arc, but the oil temperature is steady and normal. What does the handbook say this may be?',
  given: ['Cruise, engine smooth', 'Oil pressure low', 'Oil temperature steady, in the green'],
  choices: ['A fault in the gauge or the relief valve: land at the nearest airport to find the cause', 'An imminent engine failure: reduce power at once and pick a field', 'Normal in cruise', 'Too much oil'], answer: 0,
  why: ['Right (p. 3-21).', 'That is the handbook’s reading when the temperature rises as well.', 'Pressure should stay in its green arc.', 'Nothing here suggests overfilling.'],
  setup(A, S) { S.setup('cruise'); S.e.oilP = 33; run(S, 4); S.e.oilP = 33; S.freeze(true); }, view: 'engcol',
  src: ['a-oil'] });

add({ id: 'oil-slow', concept: 'oil-readings', kind: 'choice', written: true,
  measure: 'Knows temperature lags pressure.', info: 'Recall.', evidence: 'None.',
  q: 'If the engine starts losing oil, which reading usually shows it first?',
  choices: ['Oil pressure', 'Oil temperature', 'Both at the same moment', 'The tachometer'], answer: 0,
  why: ['Right: oil temperature changes more slowly (PHAK p. 7-17).', 'Temperature lags behind.', 'Pressure reacts first.', 'RPM need not change at first.'],
  src: ['phak-eng'] });

add({ id: 'oil-book', concept: 'oil-readings', kind: 'book', target: ['l-mark:oilt'],
  measure: 'Finds an instrument limit.', info: 'Section 2, p. 2-6.', evidence: 'The oil temperature row.',
  q: 'Find the oil temperature red line.', explain: '245 °F; the green arc is 100 to 245 °F.', src: ['l-mark'] });

add({ id: 'oilqt-six', concept: 'oil-quantity', kind: 'choice',
  measure: 'Applies the minimum oil quantity.', info: 'The dipstick reading and the flight planned.', evidence: '6 quarts, local flight.',
  q: 'Preflight: the dipstick shows 6 quarts, and you plan a one-hour local flight. According to the handbook, may you go?',
  given: ['Preflight', 'Dipstick: 6 quarts', 'Planned: one hour, local'],
  choices: ['Yes: the minimum is 5 quarts', 'No: it must be full, 8 quarts, for every flight', 'No: the minimum is 7 quarts', 'Yes: oil quantity does not matter on short flights'], answer: 0,
  why: ['Right: “Do not operate with less than five quarts”; fill to eight for extended flight (p. 4-10).', 'Eight quarts is for extended flight.', 'The minimum is 5.', 'It always matters: there is a minimum.'],
  setup(A, S) { S.setup('cold', { oilDoor: 1, dipstick: 1, oilQt: 6 }); }, view: 'dipstick',
  src: ['n-sample', 'g-oil'] });

add({ id: 'oilqt-book', concept: 'oil-quantity', kind: 'book', target: ['n-sample:oil'],
  measure: 'Finds the oil minimum.', info: 'Section 4, preflight.', evidence: 'The engine oil line.',
  q: 'Find the least oil the handbook allows you to fly with.', src: ['n-sample'] });

// =====================================================================================================================
// Pitot-static: the benchmark items name the start, which opening, the drain, and what the airplane does next
const pitotQ = (o) => add({ concept: 'pitot-block', kind: 'choice', bench: 'pitot-bench', diagram: 'pitot', keepOrder: false, view: 'sixpack', src: ['phak-ps'], ...o });
pitotQ({ id: 'pb-drain',
  measure: 'Predicts the airspeed with the pitot inlet blocked and the drain open.', info: 'Which opening, the drain, the later motion.', evidence: 'Inlet blocked, drain open: the line bleeds to static pressure.',
  q: 'In level cruise, ice closes the pitot tube’s inlet; its drain hole stays open. You keep flying level at the same speed. What does the airspeed indicator show over the next minute?',
  given: ['Start: level, 4,500 ft, 105 KIAS', 'Pitot inlet: blocked', 'Pitot drain hole: open', 'Static port: clear', 'Then: level, same speed'],
  choices: ['It falls to zero', 'It stays at 105 knots', 'It reads higher and higher', 'It moves with altitude, like an altimeter'], answer: 0,
  why: ['Right: the pressure in the line leaks out through the drain until it equals static pressure, so the indicator falls to zero (PHAK p. 8-9).', 'Trapped pressure would hold it, but the open drain lets the pressure out.', 'Nothing raises the pressure in the line.', 'That is what happens when the drain hole is blocked too.'],
  setup(A, S) { S.setup('cruise'); S.k.pitotIn = true; S.freeze(true); },
  reveal(A, S) { S.freeze(false); A.view('cruiseOut'); pressurePaths(A, S); A.pip({ view: 'asiPip', label: 'Airspeed indicator' }); A.ghost('Airspeed_Indicator_Needle'); lab(A, 'd', 'Drain open: the pitot line empties to static pressure', [2.3, 1.75, -1.6], { color: K.pitot }); } });
pitotQ({ id: 'pb-descend',
  measure: 'Predicts the airspeed with inlet and drain blocked during a descent.', info: 'Which opening, the drain, the later motion.', evidence: 'Trapped pitot pressure; static pressure rises in a descent.',
  q: 'In level cruise, ice closes both the pitot tube’s inlet and its drain hole. You then descend 500 feet at the same true airspeed. What does the airspeed indicator show during the descent?',
  given: ['Start: level, 4,500 ft, 105 KIAS', 'Pitot inlet: blocked', 'Pitot drain hole: blocked', 'Static port: clear', 'Then: descend 500 ft, same true airspeed'],
  choices: ['A lower airspeed than before', 'A higher airspeed than before', 'No change', 'Zero'], answer: 0,
  why: ['Right: the pitot pressure is trapped while static pressure rises as you descend, so the difference shrinks (PHAK p. 8-10).', 'That is what it shows in a climb.', 'It would stay the same only if static pressure did not change; it rises in a descent.', 'Zero needs the drain hole open.'],
  setup(A, S) { S.setup('cruise'); S.k.pitotIn = true; S.k.pitotDrain = true; S.freeze(true); },
  reveal(A, S) { A.view('cruiseOut'); pressurePaths(A, S); A.pip({ view: 'asiPip', label: 'Airspeed indicator' }); A.ghost('Airspeed_Indicator_Needle'); move(A, S, -500); } });
pitotQ({ id: 'pb-alt',
  measure: 'Knows a pitot blockage does not affect the static instruments.', info: 'Which opening, the drain, the later motion, which instrument.', evidence: 'The altimeter uses static pressure only; the static port is clear.',
  q: 'In level cruise, ice closes both the pitot tube’s inlet and its drain hole. You then climb 500 feet. What does the altimeter show?',
  given: ['Start: level, 4,500 ft', 'Pitot inlet: blocked', 'Pitot drain hole: blocked', 'Static port: clear', 'Then: climb 500 ft'],
  choices: ['The climb, normally', 'The old altitude, frozen', 'A descent', 'It drops to zero'], answer: 0,
  why: ['Right: the altimeter uses only static pressure, and the static port is clear. Only the airspeed indicator is wrong.', 'That happens when the static port is blocked.', 'Nothing here reverses the static pressure.', 'An altimeter does not drop to zero from a pitot blockage.'],
  setup(A, S) { S.setup('cruise'); S.k.pitotIn = true; S.k.pitotDrain = true; S.freeze(true); },
  reveal(A, S) { A.view('cruiseOut'); pressurePaths(A, S); A.pip({ view: 'sixPip', label: 'Airspeed, altimeter, vertical speed' }); A.ghost('Altimeter_Needle_100ft'); move(A, S, 500); } });

add({ id: 'pb-oral', concept: 'pitot-block', kind: 'oral',
  measure: 'Explains both pitot blockages by the pressures in the lines.', info: 'Recall.', evidence: 'None.',
  q: 'Out loud: why does a pitot tube blocked with its drain hole open make the airspeed fall to zero, but one blocked with the drain hole also blocked make it act like an altimeter?',
  model: 'The airspeed indicator shows the difference between pitot and static pressure. With the drain open, the trapped pressure leaks out until it equals static pressure: no difference, zero airspeed. With the drain blocked too, the pitot pressure is trapped; as you climb, static pressure falls, so the difference and the indicated airspeed grow, and in a descent they shrink (PHAK pp. 8-9 to 8-10).',
  src: ['phak-ps'] });

add({ id: 'sb-climb', concept: 'static-block', kind: 'choice', diagram: 'pitot',
  measure: 'Predicts the airspeed indicator with a blocked static port in a climb.', info: 'Which opening, the later motion.', evidence: 'Static pressure trapped at the old, higher value.',
  q: 'In level cruise the static port ices over (the alternate static valve is off). You then climb 500 feet at the same airspeed. What does the airspeed indicator show?',
  given: ['Start: level, 4,500 ft, 105 KIAS', 'Static port: blocked', 'Alternate static: OFF', 'Pitot tube: clear', 'Then: climb 500 ft'],
  choices: ['Less than the real airspeed', 'More than the real airspeed', 'The real airspeed', 'Zero'], answer: 0,
  why: ['Right: the trapped static pressure is higher than the real outside pressure as you climb, so the difference from pitot pressure is too small (PHAK pp. 8-10 to 8-11).', 'That is the descent case.', 'The static side is wrong, so the airspeed is wrong.', 'Pitot pressure still arrives.'],
  setup(A, S) { S.setup('cruise'); S.k.staticPort = true; S.freeze(true); }, view: 'sixpack',
  reveal(A, S) { A.view('cruiseOut'); pressurePaths(A, S); A.pip({ view: 'sixPip', label: 'Airspeed, altimeter, vertical speed' }); A.ghost('Airspeed_Indicator_Needle'); move(A, S, 500); },
  explain: 'The altimeter stays at 4,500 ft and the vertical speed shows zero, because both use the trapped static pressure.', src: ['phak-ps'] });

add({ id: 'sb-book', concept: 'static-block', kind: 'book',
  measure: 'Finds the 172S action for a blocked static source.', info: 'Section 3 (open book).', evidence: 'The static source blockage passage.',
  q: 'You suspect the static port is blocked. What does the 172S handbook say to do? You may use the handbook.',
  choices: ['Pull the static pressure alternate source valve ON', 'Turn the pitot heat on', 'Descend until the altimeter starts working again', 'Turn the master switch off and on'], answer: 0,
  why: ['Right (p. 3-10); expect small differences in airspeed and altitude (up to 4 knots and 30 feet, pp. 3-18 to 3-19).', 'Pitot heat heats the pitot tube, a different opening.', 'A blocked port stays blocked; the handbook gives an alternate source.', 'The static system is not electrical.'],
  src: ['e-static'] });

add({ id: 'sb-pick', concept: 'static-block', kind: 'pick',
  measure: 'Finds the alternate static air valve.', info: 'The lower panel.', evidence: 'Beside the throttle (Figure 7-2, item 29).',
  q: 'Point to the alternate static air valve. (In this model it is one of three knobs that were added at their handbook positions.)',
  cands: [{ parts: ['Added_Alt_Static_Knob'], name: 'Alternate static air valve' }, { parts: ['Throttle'], name: 'Throttle', why: 'The throttle sets the power.' }, { parts: ['Mixture'], name: 'Mixture', why: 'The mixture sets the fuel.' }, { parts: ['Added_Cabin_Heat_Knob'], name: 'CABIN HT knob', why: 'That one lets heated air into the cabin.' }], answer: 0,
  setup(A, S) { S.setup('cruise'); }, view: 'lowcenter',
  src: ['s-panel', 'e-static'] });

add({ id: 'psi-multi', concept: 'ps-instruments', kind: 'multi', written: true,
  measure: 'Knows which instruments use static pressure.', info: 'Recall.', evidence: 'None.',
  q: 'Which of these instruments use static pressure?',
  choices: ['Airspeed indicator', 'Altimeter', 'Vertical speed indicator', 'Attitude indicator', 'Turn coordinator', 'Heading indicator'], answer: [0, 1, 2],
  why: ['Yes: it compares pitot with static pressure.', 'Yes: static pressure only.', 'Yes: static pressure only.', 'No: a gyro, driven by suction.', 'No: an electric gyro.', 'No: a gyro, driven by suction.'],
  src: ['phak-ps', 'phak-gyro'] });

add({ id: 'psi-pick', concept: 'ps-instruments', kind: 'pick',
  measure: 'Finds the only instrument connected to the pitot tube.', info: 'The flight instruments.', evidence: 'Only the airspeed indicator needs ram pressure.',
  q: 'Point to the only instrument connected to the pitot tube.',
  cands: [{ parts: ['Airspeed_Indicator'], name: 'Airspeed indicator' }, { parts: ['Altimeter'], name: 'Altimeter', why: 'Static pressure only.' }, { parts: ['Vertical_Speed_Indicator'], name: 'Vertical speed indicator', why: 'Static pressure only.' }, { parts: ['Attitude_Indicator'], name: 'Attitude indicator', why: 'A gyro; no pressure lines.' }], answer: 0,
  setup(A, S) { S.setup('cruise'); }, view: 'sixpack',
  src: ['phak-ps'] });

// =====================================================================================================================
// Instruments and avionics
add({ id: 'vac-diag', concept: 'vacuum', kind: 'choice', bench: 'diag-bench', revealDiagram: 'vac',
  measure: 'Uses the suction gauge and the light to tell a vacuum failure from a failed instrument, and the turn coordinator as the cross-check.', info: 'The attitude indicator, the suction gauge, the warning light, the turn coordinator, the view outside.', evidence: 'Suction near zero and the vacuum light on, while the turn coordinator and the horizon show wings level.',
  q: 'In cruise you see this. What does the evidence establish?',
  given: ['Cruise; outside, the wings are level with the horizon', 'Attitude indicator showing a bank', 'Suction gauge near zero', 'Vacuum warning light on', 'Turn coordinator: wings level'],
  choices: ['The vacuum system has failed; the attitude and heading indicators can no longer be trusted', 'Only the attitude indicator has failed; the vacuum system is fine', 'The electrical system has failed', 'The airplane really is banking; follow the attitude indicator'], answer: 0,
  why: ['Right: suction at zero and the light both point to the vacuum system, which drives both gyros (pp. 3-16, 7-43).', 'The suction gauge and the warning light show the vacuum system itself has failed.', 'The warning light is lit and the electric turn coordinator works, so there is power.', 'The horizon and the turn coordinator both show wings level.'],
  setup(A, S) { S.setup('cruise', { pumpL: false, pumpR: false }); run(S, 200); S.freeze(true); }, view: 'leftpanel',
  reveal(A) { mark(A, 'g', ['Vacuum_Ammeter_Gauge'], 'Suction near zero', { color: BAD, side: 'left' }); mark(A, 'l', ['Annunciator_Lamp_2_Label'], 'L VAC R', { color: BAD }); mark(A, 't', ['Turn_Coordinator'], 'Still right', { side: 'down' }); },
  src: ['e-vac', 's-vac', 'phak-gyro'] });

add({ id: 'vac-one', concept: 'vacuum', kind: 'choice',
  measure: 'Reads a warning light against the gauge it refers to.', info: 'The vacuum light and the suction gauge.', evidence: 'Light on, suction still in the green.',
  q: 'In cruise the vacuum warning light comes on, but the suction gauge still reads about 4.9 in. Hg. What does this establish?',
  given: ['Cruise', 'Vacuum warning light on', 'Suction gauge about 4.9 in. Hg', 'Attitude and heading indicators steady'],
  choices: ['One pump has lost suction, but the suction reaching the gyros is still in the green', 'Both pumps have failed: the attitude indicator is unreliable', 'The light must be wrong, because the gauge is in the green', 'The electrical system has failed'], answer: 0,
  why: ['Right: the 172S has two pumps, each with its own switch for the light (p. 7-43), and the gauge shows the suction the instruments actually get. The handbook says to check the vacuum gauge when the light comes on (p. 3-12).', 'Then the suction gauge would fall toward zero.', 'Each pump has its own switch; one pump failing lights the light while the other keeps the suction up.', 'The light is lit, so there is power.'],
  setup(A, S) { S.setup('cruise', { pumpR: false }); run(S, 40); }, view: 'leftpanel',
  reveal(A) { mark(A, 'g', ['Vacuum_Ammeter_Gauge'], 'Suction 4.9: green', { side: 'left' }); mark(A, 'l', ['Annunciator_Lamp_2_Label'], 'VAC R', { color: BAD }); },
  src: ['s-vac', 'e-vac'] });

add({ id: 'vac-book', concept: 'vacuum', kind: 'book', target: ['s-vac:gauge', 'l-mark:vac'],
  measure: 'Finds the suction range.', info: 'Section 2 or Section 7.', evidence: 'The vacuum gauge marking.',
  q: 'Find the suction range the handbook calls normal.', src: ['s-vac', 'l-mark'] });

add({ id: 'ip-pick', concept: 'inst-power', kind: 'pick',
  measure: 'Finds the electric flight instrument.', info: 'The flight instruments.', evidence: 'D.C. ELEC. on the turn coordinator’s face.',
  q: 'Point to the flight instrument that runs on electricity.',
  cands: [{ parts: ['Turn_Coordinator'], name: 'Turn coordinator' }, { parts: ['Attitude_Indicator'], name: 'Attitude indicator', why: 'Driven by suction from the vacuum pumps.' }, { parts: ['Heading_Indicator'], name: 'Heading indicator', why: 'Driven by suction from the vacuum pumps.' }, { parts: ['Airspeed_Indicator'], name: 'Airspeed indicator', why: 'Pitot and static pressure; no power.' }], answer: 0,
  setup(A, S) { S.setup('cruise'); }, view: 'sixpack',
  src: ['phak-gyro', 'e-vac'] });

add({ id: 'ip-avn', concept: 'inst-power', kind: 'choice',
  measure: 'Separates the main bus from the avionics bus.', info: 'Switch positions.', evidence: 'Master ON, avionics master OFF.',
  q: 'Engine running, master switch ON, avionics master OFF. Which of these is true?',
  given: ['Engine running', 'Master ON', 'Avionics master OFF'],
  choices: ['The turn coordinator works; the radios do not', 'The radios work; the turn coordinator does not', 'Both work', 'Neither works'], answer: 0,
  why: ['Right: the turn coordinator needs only the master switch; the radios also need the avionics master.', 'It is the other way round.', 'The radios need the avionics master.', 'The turn coordinator needs only the master switch.'],
  setup(A, S) { S.setup('idle', { avn: 0 }); }, view: 'panel',
  src: ['phak-gyro', 'n-cabin'] });

add({ id: 'ip-oral', concept: 'inst-power', kind: 'oral',
  measure: 'Names the power source of each kind of instrument.', info: 'Recall.', evidence: 'None.',
  q: 'Out loud: what keeps each of these working: the attitude indicator, the turn coordinator, and the altimeter?',
  model: 'The attitude indicator: suction from the two engine-driven vacuum pumps. The turn coordinator: electricity (its face says D.C. ELEC.). The altimeter: nothing but static pressure. So a vacuum failure takes out the attitude and heading indicators, and an electrical failure takes out the turn coordinator.',
  src: ['s-vac', 'phak-gyro', 'e-vac'] });

// =====================================================================================================================
// Flaps, trim, gear and brakes
add({ id: 'flap-cb', concept: 'flaps', kind: 'choice', diagram: 'controls',
  measure: 'Rules causes in and out from evidence.', info: 'Master on and working gauges; lever and pointer.', evidence: 'Power on the bus, lever moved, flaps did not.',
  q: 'Parked, master on: you set the flap lever to 20°, but the flap pointer stays at 0° and the flaps do not move. Which explanation fits all of this?',
  given: ['Parked, master ON', 'Fuel gauges and warning lights working', 'Flap lever 20°', 'Flap pointer 0° (flaps up)'],
  choices: ['A popped FLAP circuit breaker or a failed flap motor', 'The master switch is off', 'The flaps need the engine running, because they are hydraulic', 'The pointer shows the lever, not the flaps'], answer: 0,
  why: ['Right: the bus has power, so something between the bus and the flaps has failed.', 'The working fuel gauges and lights show the master is on.', 'They are electric, not hydraulic.', 'The pointer follows the flaps; the lever is at 20°.'],
  setup(A, S) { S.setup('cold', { bat: 1, alt: 1, flapLever: 20 }); S.k.breakers.FLAP = false; S.ind.flaps = 0; }, view: 'flapClose',
  reveal(A) { mark(A, 'p', ['Flap_Position_Pointer'], 'Pointer: 0°', { color: BAD, side: 'left' }); },
  src: ['n3-ctl'] });

add({ id: 'flap-book', concept: 'flaps', kind: 'book', target: ['n3-ctl:flaps'],
  measure: 'Finds the flap circuit protection.', info: 'Section 7.', evidence: 'The flaps line.',
  q: 'Find what protects the flap motor’s circuit.', explain: 'A 10-amp FLAP circuit breaker (this line is from the G1000 172S Section 7; the round-gauge panel also has a FLAP breaker).', src: ['n3-ctl'] });

add({ id: 'brk-elec', concept: 'brakes', kind: 'choice', written: true,
  measure: 'Knows the brakes need no electricity.', info: 'Recall.', evidence: 'None.',
  q: 'After landing, all electrical power is lost. Do the brakes still work?',
  choices: ['Yes: they are hydraulic, worked by a master cylinder on each of the pilot’s pedals', 'No: the brakes are electric', 'Only the parking brake works', 'Only with the engine running'], answer: 0,
  why: ['Right (p. 7-46).', 'They need no electricity.', 'The pedals work the brakes directly.', 'The engine plays no part.'],
  src: ['n3-ctl'] });

add({ id: 'brk-trace', concept: 'brakes', kind: 'trace', diagram: 'controls',
  measure: 'Follows the brake path from pedal to wheel.', info: 'The controls card.', evidence: 'Each pedal has its own master cylinder and line.',
  q: 'You press the right toe brake. On the card, choose the parts that brake the right wheel, in order.',
  given: ['Taxiing', 'Parking brake off'],
  order: ['toeR', 'mcR', 'brkR'], pool: ['mcL', 'brkR', 'park', 'toeR', 'brkL', 'mcR', 'trimw'],
  names: { toeR: 'Right toe brake', mcR: 'Right master cylinder', brkR: 'Right wheel brake', mcL: 'Left master cylinder', brkL: 'Left wheel brake', park: 'Parking brake valve', trimw: 'Trim wheel' },
  setup(A, S) { S.setup('cold', { park: 0 }); }, view: 'brakes',
  src: ['n3-ctl'] });

add({ id: 'trim-way', concept: 'brakes', kind: 'choice', written: true,
  measure: 'Knows the trim wheel’s direction.', info: 'Recall.', evidence: 'None.',
  q: 'You want nose-down trim. Which way do you roll the trim wheel?',
  choices: ['Forward', 'Back', 'To the left', 'It depends on the airspeed'], answer: 0, keepOrder: true,
  why: ['Right: forward is nose down (p. 7-7).', 'Back is nose up.', 'The wheel rolls forward and back.', 'The direction never changes.'],
  src: ['n3-ctl'] });

// =====================================================================================================================
// Cabin heat, ventilation and carbon monoxide
add({ id: 'co-pax', concept: 'co', kind: 'choice',
  measure: 'Acts on CO symptoms as the AIM says.', info: 'Heater on; the symptoms.', evidence: 'Headache and dizziness with the heater on.',
  q: 'A winter flight with the cabin heat on: your passenger has a headache and feels dizzy. What should you do first?',
  given: ['Cruise', 'Cabin heat on', 'Passenger: headache, dizziness'],
  choices: ['Shut off the heater and open the air vents', 'Turn the heat up so the passenger stays warm', 'Wait to see whether it passes', 'Close all vents to keep exhaust out'], answer: 0,
  why: ['Right (AIM 8-1-4).', 'The heater is the likely source.', 'Carbon monoxide keeps building up.', 'Fresh air is what dilutes it.'],
  setup(A, S) { S.setup('cruise', { cabinHt: 1 }); }, view: 'knobs',
  reveal(A) { mark(A, 'h', ['Added_Cabin_Heat_Knob'], 'CABIN HT: push in (off)'); mark(A, 'a', ['Added_Cabin_Air_Knob'], 'CABIN AIR: pull (open)', { side: 'down' }); },
  src: ['aim-co'] });

add({ id: 'co-oral', concept: 'co', kind: 'oral',
  measure: 'Explains how CO gets in and how it is noticed.', info: 'Recall.', evidence: 'None.',
  q: 'Out loud: how can carbon monoxide get into the cabin of this airplane, and how would you notice it?',
  model: 'Cabin heat is outside air warmed in a shroud round the muffler. A crack in the muffler lets exhaust, with its carbon monoxide, into that air and so into the cabin. CO has no color or smell, so you notice it by symptoms: headache, drowsiness or dizziness while using the heater. Then: heater off, vents open (AIM 8-1-4).',
  src: ['aim-co', 'phak-eng'] });

add({ id: 'heat-trace', concept: 'co', kind: 'trace', diagram: 'heat',
  measure: 'Follows the heated air, and knows it passes round the muffler, not through it.', info: 'The heat card.', evidence: 'Outside air, shroud, valve, cabin.',
  q: 'With CABIN HT pulled, choose the parts the heated air passes through, in order, from where it enters the airplane to the cabin.',
  given: ['Engine running', 'CABIN HT pulled'],
  order: ['inlet', 'shroud', 'htvalve', 'cabin'], pool: ['muffler', 'htvalve', 'fresh', 'inlet', 'tail', 'cabin', 'shroud'],
  names: { inlet: 'Outside air in', shroud: 'Heater shroud', htvalve: 'Cabin heat valve', cabin: 'Cabin outlets', muffler: 'Muffler', fresh: 'Fresh air inlet', tail: 'Tailpipe' },
  setup(A, S) { S.setup('idle', { cabinHt: 1, cowl: 1 }); }, view: 'heater',
  reveal(A) { A.hide(['Cowl_Lower']); path(A, 'i', R.heatIn, K.air, { flow: 0.4 }); path(A, 'h', R.heatOut, K.hot, { flow: 0.4 }); path(A, 'x', R.exhaust, K.exh, { flow: 0.6, w: 0.016 }); },
  explain: 'The heated air flows round the outside of the muffler inside the shroud; it never passes through the muffler. That is why a crack in the muffler matters.', src: ['n3-eng', 'aim-co'] });

add({ id: 'fire-book', concept: 'co', kind: 'book', target: ['e-fire:s5'],
  measure: 'Finds the cabin heat step in an emergency checklist.', info: 'Section 3, p. 3-8.', evidence: 'Step 5.',
  q: 'Engine fire in flight: find the step that tells you what to do with the cabin heat and air.', src: ['e-fire'] });

// =====================================================================================================================
// Using the manuals
add({ id: 'man-sec', concept: 'manuals', kind: 'choice', written: true,
  measure: 'Knows the standard sections.', info: 'Recall.', evidence: 'None.',
  q: 'In which section of a POH/AFM are the emergency checklists?',
  choices: ['Section 3', 'Section 2', 'Section 4', 'Section 7'], answer: 0, keepOrder: true,
  why: ['Right: Emergency Procedures.', 'Section 2 holds the limitations.', 'Section 4 holds the normal procedures.', 'Section 7 describes the airplane and its systems.'],
  src: ['phak-poh'] });

add({ id: 'man-title', concept: 'manuals', kind: 'book', target: ['phak-poh:title'],
  measure: 'Knows how to tell a handbook belongs to the airplane.', info: 'PHAK chapter 9 in the FAA references.', evidence: 'The title page line.',
  q: 'Find what the FAA says a POH/AFM’s title page carries that ties it to one airplane.', src: ['phak-poh'] });

add({ id: 'man-plac', concept: 'manuals', kind: 'choice', written: true,
  measure: 'Knows where else limitations appear.', info: 'Recall.', evidence: 'None.',
  q: 'Besides Section 2 of the POH/AFM, where else are an airplane’s limitations shown?',
  choices: ['On the instrument markings and placards in the airplane', 'Only in the maintenance records', 'On the airplane’s registration', 'Nowhere else'], answer: 0,
  why: ['Right (PHAK p. 9-4).', 'Those record maintenance, not operating limits.', 'The registration names the owner.', 'Markings and placards repeat them in front of the pilot.'],
  src: ['phak-poh'] });

add({ id: 'man-oral', concept: 'manuals', kind: 'oral',
  measure: 'Explains why the information manual is not the airplane’s handbook.', info: 'Recall.', evidence: 'None.',
  q: 'Out loud: why should you not fly a particular 172S using only this information manual?',
  model: 'An information manual is for general study. The POH/AFM for the airplane you fly is kept current for that airplane: its title page carries its serial number and registration, and it has supplements for the equipment installed in it, with their own limitations and procedures (PHAK pp. 9-2 and 9-5).',
  src: ['phak-poh'] });

// =====================================================================================================================
// The glass cockpit (glass.js): not named in the ACS
add({ id: 'gl-ahrs', concept: 'glass', kind: 'choice', diagram: 'glass',
  measure: 'Finds the failed box from the readings that are gone together.', info: 'Which readings have an X and which do not.', evidence: 'Attitude and heading are gone; speed, altitude and climb are there.',
  q: 'In cruise the left screen suddenly looks like this. Which part has stopped?',
  given: ['Cruise in clear air', 'Red X over the attitude and the heading', 'Speed, altitude and climb look normal'],
  choices: ['The AHRS, the box that measures attitude and heading', 'The air data computer', 'The left screen itself', 'The pitot tube'], answer: 0,
  why: ['Right: attitude and heading are the two readings that come from the AHRS.', 'It makes speed, altitude and climb, and those are fine.', 'A broken screen would be dark. This one still shows speed and altitude.', 'A closed pitot tube makes the speed wrong. It does not touch the attitude.'],
  setup(A, S) { S.setup('cruise', { gl: { ahrs: false, mark: false } }); }, view: 'hero',
  reveal(A, S) { S.gl.mark = true; },
  explain: 'Look at which readings are gone together. Then you know which box it is, and which readings you can still trust.', src: ['phak-efd', 'afh-glass'] });

add({ id: 'gl-trend', concept: 'glass', kind: 'choice', diagram: 'glass',
  measure: 'Reads the altitude trend line.', info: 'The altitude in the box and the magenta line beside the tape.', evidence: 'The line ends at 4,300 ft; it looks 6 seconds ahead.',
  q: 'You wanted to stay at 4,500 feet. What does the magenta line beside the altitude tell you?',
  given: ['Altitude in the box: 4,500 ft', 'The magenta line goes down to 4,300 ft'],
  choices: ['You are going down: in 6 seconds you will be at 4,300 feet', 'You were at 4,300 feet 6 seconds ago', 'The ground is at 4,300 feet', 'The altimeter is set wrong by 200 feet'], answer: 0,
  why: ['Right: the line shows where the altitude will be in 6 seconds, if nothing changes.', 'The line looks ahead, not back.', 'The ground is not on this tape.', 'The line says nothing about the setting of the altimeter.'],
  setup(A, S) { S.setup('cruise', { gl: { tvA: -200, show: { ias: 118, alt: 4500, vs: -2000, hdg: 340, pitch: -6, bank: 0 } } }); }, view: 'hero',
  src: ['phak-efd'] });

add({ id: 'gl-trace', concept: 'glass', kind: 'trace', diagram: 'glass',
  measure: 'Knows where the heading on the screen comes from.', info: 'The boxes and sensors on the picture.', evidence: 'Magnetometer, AHRS, screen.',
  q: 'Follow the heading: from the thing that finds north to the number on the screen.', given: ['A glass cockpit, everything works'],
  order: ['mag', 'ahrs', 'hdg'], pool: ['mag', 'ahrs', 'hdg', 'adc', 'pitot', 'static'], names: { mag: 'Magnetometer', ahrs: 'AHRS', hdg: 'Heading', adc: 'Air data computer', pitot: 'Pitot tube', static: 'Static port' },
  setup(A, S) { S.setup('cruise', { gl: { still: true } }); }, view: 'hero',
  explain: 'The magnetometer feels the magnetic field of the earth. The AHRS turns it into a heading and sends it to the screen.', src: ['phak-efd'] });

add({ id: 'gl-trust', concept: 'glass', kind: 'choice', written: true,
  measure: 'Knows the human risk of a very good display.', info: 'What the FAA says about watching machines.', evidence: 'The more reliable a system, the less people notice its failure.',
  q: 'The screens of an airplane have worked without a fault for 200 hours. Why is this a risk for its pilot?', given: ['The pilot flies by day, in clear air'],
  choices: ['A pilot who trusts a machine that never fails stops checking it, and stops looking outside', 'The screens wear out after 200 hours', 'The boxes behind the screens slowly drift, a little every hour', 'It is no risk: such a system cannot fail any more'], answer: 0,
  why: ['Right: people are poor at watching a machine that almost never fails.', 'The FAA text names no such limit. The risk is in the pilot.', 'That is not the risk that the FAA describes. It is the pilot who drifts away.', 'Every system can fail. The question is if the pilot notices it.'],
  explain: 'Compare the screen with the view outside and with the backup instruments, again and again. The screens do not replace what you can do yourself.', src: ['phak-auto'] });

export const BANK = Q;
