// Section 4's handbook drawer: the passages a student looks up, each tied to the document, version and page it comes
// from. Nothing here is invented. "quote" means the words are the handbook's own (checklists keep their exact steps and
// order); "summary" means a short, faithful restatement of the named page, labelled as such on screen. Where the round-
// gauge 172S page could not be read, a passage from another document is used only if that document describes the same
// part, and it says which document it is.
//
// Documents read for this section (December 2026):
//   im  Cessna Model 172S Information Manual, Revision 5 (19 July 2004), Sections 1 to 4 (a pilot's copy published by a
//       flying club; cited by page, not linked, as in the other sections of this course).
//   s7  Cessna Model 172S Section 7, Airplane and Systems Descriptions, round-gauge pages dated 8 July 1998 and
//       30 May 2000, filed in an NTSB public docket (linked).
//   n3  Cessna 172S NAV III (G1000) Pilot's Information Manual, Section 7 (cited by page for the mechanical systems the two
//       versions share; never for the instrument panel).
//   phak FAA-H-8083-25C, chapters 2, 7, 8 and 9.   afh  FAA-H-8083-3C, chapters 2 and 18.   aim  Aeronautical Information Manual 8-1-4.
export const DOCS = {
  im: { name: 'Cessna Model 172S Information Manual', ver: 'Revision 5, 19 July 2004', applies: 'Cessna Model 172S. An information manual is for study; it is not the handbook of one particular airplane. In a real airplane use that airplane’s own POH/AFM: its title page carries that airplane’s serial number and registration (PHAK p. 9-2).' },
  s7: { name: 'Cessna Model 172S, Section 7: Airplane and Systems Descriptions', ver: 'round-gauge pages dated 8 July 1998 and 30 May 2000 (from an NTSB public docket)', link: 'https://data.ntsb.gov/Docket/Document/docBLOB?ID=40362299&FileExtension=.PDF&FileName=Excerpts+from+Cessna+Model+172S+Manual+%28Section+7%3A+Airplane+and+Systems+Descriptions%29-Master.PDF', applies: 'Cessna Model 172S with the round-gauge panel, the airplane on this page.' },
  n3: { name: 'Cessna 172S NAV III Pilot’s Information Manual, Section 7', ver: 'G1000 version', applies: 'A later 172S with the G1000 glass panel. Used here only for parts built the same way as in the round-gauge 172S; nothing on the instrument panel is taken from it.' },
  phak: { name: 'Pilot’s Handbook of Aeronautical Knowledge', ver: 'FAA-H-8083-25C', applies: 'FAA guidance for all airplanes, not specific to the 172S. The airplane’s own handbook wins where they differ.' },
  afh: { name: 'Airplane Flying Handbook', ver: 'FAA-H-8083-3C', applies: 'FAA guidance for all airplanes, not specific to the 172S.' },
  aim: { name: 'Aeronautical Information Manual', ver: 'FAA, current edition', applies: 'FAA guidance for all pilots.' },
};
export const LINKS = {
  phak2: 'https://www.faa.gov/sites/faa.gov/files/04_phak_ch2.pdf', afh18: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/19_afh_ch18.pdf',
  phak7: 'https://www.faa.gov/sites/faa.gov/files/09_phak_ch7.pdf', phak8: 'https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf', phak9: 'https://www.faa.gov/sites/faa.gov/files/11_phak_ch9.pdf',
  aim8: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap8_section_1.html', s7: DOCS.s7.link,
  acs: 'https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf',
};
// the nine sections every POH/AFM uses (PHAK pp. 9-2 to 9-5); what this drawer holds of each
export const SECTIONS = [
  { n: 1, name: 'General', sub: 'Engine, propeller, fuel and oil specifications' },
  { n: 2, name: 'Limitations', sub: 'Instrument markings, fuel limits, placards' },
  { n: 3, name: 'Emergency Procedures', sub: 'Checklists and amplified procedures' },
  { n: 4, name: 'Normal Procedures', sub: 'Preflight, starting, before takeoff' },
  { n: 5, name: 'Performance', sub: 'Charts: taught in Section 5 of this course', off: true },
  { n: 6, name: 'Weight and Balance / Equipment List', sub: 'Taught in Section 5 of this course', off: true },
  { n: 7, name: 'Airplane and Systems Descriptions', sub: 'How each system works' },
  { n: 8, name: 'Handling, Service and Maintenance', sub: 'Not included here', off: true },
  { n: 9, name: 'Supplements', sub: 'Optional equipment installed in one airplane', off: true },
  { n: 'F', name: 'FAA references', sub: 'PHAK and AIM: general guidance, not this airplane' },
];

// a passage: sec (section above), doc, page, title, kind ('quote' | 'summary' | 'figure'), keys (search words), and lines.
// Each line is [id, text, style] where style is 'h' (heading), 'cl' (checklist step), 'note' or '' (text). A line with
// an id can be selected; lookups name 'passage:line'. parts: model parts the passage is about (highlighted on the Cessna).
const P = [];
const add = (o) => (P.push(o), o);

// ---------------- Section 1 ----------------
add({ id: 'g-engine', sec: 1, doc: 'im', page: '1-4', title: 'Engine and propeller', kind: 'summary', keys: 'engine lycoming io-360 horsepower bhp 180 2700 propeller mccauley fixed pitch fuel injected four cylinder horizontally opposed',
  parts: ['Engine_Assembly', 'Propeller'],
  lines: [['type', 'Engine: Lycoming IO-360-L2A. Normally aspirated, fuel injected, four cylinders, horizontally opposed, air cooled.'],
    ['power', 'Rated 180 brake horsepower at 2,700 RPM.'],
    ['prop', 'Propeller: McCauley 1A170E/JHA7660, fixed pitch, two blades, 76 inches in diameter.']] });
add({ id: 'g-fuel', sec: 1, doc: 'im', page: '1-4 to 1-5', title: 'Fuel', kind: 'summary', keys: 'fuel grade grades 100ll blue 100 green capacity usable unusable gallons tank tanks',
  parts: ['Fuel_Cap_L', 'Fuel_Cap_R'],
  lines: [['grades', 'Approved fuel grades: 100LL grade aviation fuel (blue) and 100 grade aviation fuel (green).'],
    ['total', 'Total capacity 56 U.S. gallons; total usable 53 U.S. gallons.'],
    ['each', 'Each tank: 28 gallons total, 26.5 gallons usable.']] });
add({ id: 'g-oil', sec: 1, doc: 'im', page: '1-5 to 1-6', title: 'Oil', kind: 'summary', keys: 'oil capacity quarts sump grade mil-l-6082 mil-l-22851 ashless dispersant break-in',
  parts: ['Oil_Sump', 'Oil_Filler_Dipstick'],
  lines: [['cap', 'Oil capacity: 8 quarts in the sump, 9 quarts in total.'],
    ['grade', 'Grade: straight mineral oil (MIL-L-6082 / SAE J1966) during break-in, then ashless dispersant oil (MIL-L-22851 / SAE J1899).']] });

// ---------------- Section 2 ----------------
add({ id: 'l-power', sec: 2, doc: 'im', page: '2-5', title: 'Powerplant limitations', kind: 'summary', keys: 'rpm limit maximum engine speed 2700 static full throttle 2300 2400 power',
  parts: ['Tachometer'],
  lines: [['max', 'Maximum power 180 BHP; maximum engine speed 2,700 RPM.'], ['static', 'Static RPM at full throttle (standing still): 2,300 to 2,400 RPM.']] });
add({ id: 'l-mark', sec: 2, doc: 'im', page: '2-6', title: 'Powerplant instrument markings', kind: 'summary', keys: 'markings green arc red line tachometer rpm oil temperature pressure psi fuel quantity flow gph vacuum suction in hg gauge limits units',
  parts: ['Tachometer', 'Oil_Temp_Pressure_Gauge', 'Fuel_Quantity_Gauge', 'EGT_Fuel_Flow_Gauge', 'Vacuum_Ammeter_Gauge'],
  table: { head: ['Instrument', 'Red line (minimum)', 'Green arc (normal)', 'Red line (maximum)'], rows: [
    ['tach', 'Tachometer (RPM)', '', 'Sea level 2100 to 2500; 5,000 ft 2100 to 2600; 10,000 ft 2100 to 2700', '2700'],
    ['oilt', 'Oil temperature (°F)', '', '100 to 245', '245'],
    ['oilp', 'Oil pressure (PSI)', '20', '50 to 90', '115'],
    ['fq', 'Fuel quantity (gallons)', '0 (1.5 gal unusable each tank)', '', ''],
    ['ff', 'Fuel flow (gallons per hour)', '', '0 to 12', ''],
    ['vac', 'Vacuum gauge (in. Hg)', '', '4.5 to 5.5', '']] },
  lines: [['units', 'The units are in each row: RPM, °F, PSI, gallons, gallons per hour, inches of mercury.', 'note']] });
add({ id: 'l-fuel', sec: 2, doc: 'im', page: '2-11', title: 'Fuel limitations', kind: 'summary', keys: 'fuel limitations both takeoff landing left right level flight slip skid 30 seconds quarter tank unusable red line 0 grades',
  parts: ['Fuel_Selector_Handle'],
  lines: [['both', 'Takeoff and landing: fuel selector on BOTH.'], ['single', 'Operation on LEFT or RIGHT tank only: level flight only.'],
    ['dry', 'With one tank dry, no more than 30 seconds of slip or skid.'], ['quarter', 'With 1/4 tank or less, prolonged uncoordinated flight is prohibited.'],
    ['zero', 'Fuel remaining in a tank after the fuel quantity indicator reads 0 (red line) cannot be safely used in flight.'],
    ['grades', 'Approved grades: 100LL (blue) and 100 (green).']] });
add({ id: 'l-plac', sec: 2, doc: 'im', page: '2-13 to 2-15', title: 'Placards', kind: 'summary', keys: 'placard placards filler cap 26.5 usable oil 8 quarts selector external power',
  parts: ['Fuel_Selector_Placard', 'Placard_Fuel_L', 'Placard_Oil'],
  lines: [['sel', 'Fuel selector placard: BOTH, LEFT and RIGHT positions (the 172S selector has no OFF; a separate shutoff valve stops the fuel).'],
    ['filler', 'Near each fuel filler: 100LL/100 minimum grade aviation gasoline, 26.5 U.S. gallons usable.'],
    ['oil', 'On the oil filler cap or door: 8 quarts.']] });

// ---------------- Section 3 ----------------
add({ id: 'e-volts', sec: 3, doc: 'im', page: '3-11', title: 'Electrical power supply system malfunctions', kind: 'quote', keys: 'volts low voltage annunciator ammeter discharge alternator electrical failure checklist master avionics alt fld circuit breaker',
  parts: ['Annunciator_Lamp_3_Label', 'Vacuum_Ammeter_Gauge'],
  lines: [['title', 'LOW VOLTAGE ANNUNCIATOR (VOLTS) ILLUMINATES DURING FLIGHT (Ammeter Indicates Discharge)', 'h'],
    ['note', 'NOTE: Illumination of "VOLTS" on the annunciator panel may occur during low RPM conditions with an electrical load on the system such as during a low RPM taxi. Under these conditions, the annunciator will go out at higher RPM. The master switch need not be recycled since an overvoltage condition has not occurred to deactivate the alternator system.', 'note'],
    ['s1', '1. Avionics Master Switch -- OFF', 'cl'], ['s2', '2. Alternator Circuit Breaker (ALT FLD) -- CHECK IN', 'cl'], ['s3', '3. Master Switch -- OFF (both sides)', 'cl'],
    ['s4', '4. Master Switch -- ON', 'cl'], ['s5', '5. Low Voltage Annunciator (VOLTS) -- CHECK OFF', 'cl'], ['s6', '6. Avionics Master Switch -- ON', 'cl'],
    ['again', 'If low voltage annunciator (VOLTS) illuminates again:', 'h'],
    ['s7', '7. Alternator -- OFF', 'cl'], ['s8', '8. Nonessential Radio and Electrical Equipment -- OFF', 'cl'], ['s9', '9. Flight -- TERMINATE as soon as practical', 'cl']] });
add({ id: 'e-charge', sec: 3, doc: 'im', page: '3-11', title: 'Ammeter shows excessive rate of charge', kind: 'quote', keys: 'ammeter excessive charge full scale deflection alternator off compass deviation 25',
  parts: ['Vacuum_Ammeter_Gauge'],
  lines: [['title', 'AMMETER SHOWS EXCESSIVE RATE OF CHARGE (Full Scale Deflection)', 'h'], ['s1', '1. Alternator -- OFF', 'cl'],
    ['caution', 'CAUTION: WITH THE ALTERNATOR SIDE OF THE MASTER SWITCH OFF, COMPASS DEVIATIONS OF AS MUCH AS 25° MAY OCCUR.', 'note'],
    ['s2', '2. Nonessential Electrical Equipment -- OFF', 'cl'], ['s3', '3. Flight -- TERMINATE as soon as practical', 'cl']] });
add({ id: 'a-elec', sec: 3, doc: 'im', page: '3-22 to 3-23', title: 'Electrical malfunctions (amplified)', kind: 'summary', keys: 'ammeter needle widths charge 30 minutes cruise overvoltage 31.5 volts battery only conserve flaps landing light',
  parts: ['Vacuum_Ammeter_Gauge', 'Battery'],
  lines: [['widths', 'After about 30 minutes of cruise following a start, the ammeter should show less than two needle widths of charge.'],
    ['ov', 'The alternator control unit has an overvoltage sensor that shuts the alternator down at about 31.5 volts.'],
    ['battery', 'With the alternator off, the battery alone powers the system for a limited time (no figure is given); save that power for the flaps and, at night, the landing light.']] });
add({ id: 'e-fire', sec: 3, doc: 'im', page: '3-8', title: 'Engine fire in flight', kind: 'quote', keys: 'engine fire flight mixture idle cutoff fuel shutoff auxiliary pump master cabin heat air vents airspeed 100 forced landing',
  parts: ['Mixture', 'Fuel_Shutoff_Valve_Knob'],
  lines: [['title', 'ENGINE FIRE IN FLIGHT', 'h'], ['s1', '1. Mixture -- IDLE CUT OFF', 'cl'], ['s2', '2. Fuel Shutoff Valve -- Pull Out (OFF)', 'cl'], ['s3', '3. Auxiliary Fuel Pump Switch -- OFF', 'cl'],
    ['s4', '4. Master Switch -- OFF', 'cl'], ['s5', '5. Cabin Heat and Air -- OFF (except overhead vents)', 'cl'], ['s6', '6. Airspeed -- 100 KIAS (the handbook adds what to do if the fire is not out)', 'cl'], ['s7', '7. Forced Landing -- EXECUTE', 'cl']] });
add({ id: 'e-ice', sec: 3, doc: 'im', page: '3-9', title: 'Inadvertent icing encounter', kind: 'summary', keys: 'icing ice pitot heat cabin heat defroster',
  parts: ['Pitot_Heat_Switch', 'Pitot_Tube'],
  lines: [['pitot', 'Turn the pitot heat ON.'], ['heat', 'Pull the cabin heat control full out and use the defroster.']] });
add({ id: 'e-static', sec: 3, doc: 'im', page: '3-10 and 3-18 to 3-19', title: 'Static source blockage', kind: 'summary', keys: 'static source blockage alternate static valve erroneous instrument reading altimeter airspeed 4 knots 30 feet',
  parts: ['Static_Port'],
  lines: [['valve', 'If the static source is suspected of being blocked, pull the static pressure alternate source valve ON; airspeed corrections are in Section 5.'],
    ['diff', 'With the windows closed, using the alternate source changes indicated airspeed by up to 4 knots and indicated altitude by up to 30 feet (amplified, pp. 3-18 to 3-19).']] });
add({ id: 'e-vac', sec: 3, doc: 'im', page: '3-12 and 3-16', title: 'Vacuum system failure', kind: 'summary', keys: 'vacuum failure suction l vac r attitude heading indicator turn coordinator gyro',
  parts: ['Vacuum_Ammeter_Gauge', 'Annunciator_Lamp_2_Label'],
  lines: [['ann', 'L VAC or VAC R on the annunciator: check the vacuum gauge.'],
    ['total', 'After a total vacuum failure the attitude indicator and the directional (heading) indicator are disabled; the electrically powered turn coordinator still works.']] });
add({ id: 'a-oil', sec: 3, doc: 'im', page: '3-21', title: 'Low oil pressure', kind: 'quote', keys: 'low oil pressure temperature rising engine failure imminent relief valve gauge',
  parts: ['Oil_Temp_Pressure_Gauge'],
  lines: [['partial', 'Summary: a partial loss of oil pressure with normal oil temperature may be a fault in the gauge or the relief valve; land at the nearest airport to find the cause.', 'note'],
    ['total', 'Total loss of oil pressure with a rise in oil temperature: "good reason to suspect an engine failure is imminent. Reduce engine power immediately and select a suitable forced landing field. Use only the minimum power required to reach the desired touchdown spot."']] });
add({ id: 'a-edp', sec: 3, doc: 'im', page: '3-20', title: 'Engine-driven fuel pump failure', kind: 'summary', keys: 'engine driven fuel pump failure auxiliary pump fuel flow power loss',
  parts: ['Engine_Driven_Fuel_Pump', 'Fuel_Pump_Switch'],
  lines: [['sign', 'Sign: a sudden loss of power with fuel in the tanks; indicated fuel flow drops just before.'], ['act', 'Turn the auxiliary fuel pump ON immediately; terminate the flight as soon as practical.']] });

// ---------------- Section 4 ----------------
add({ id: 'n-cabin', sec: 4, doc: 'im', page: '4-7 to 4-8', title: 'Preflight inspection: cabin (items used here)', kind: 'summary', keys: 'preflight cabin master switch fuel quantity indicators avionics fan annunciator test tst fuel selector both shutoff flaps pitot heat warm 30 seconds',
  parts: ['Master_Switch_BAT', 'Fuel_Quantity_Gauge', 'Annunciator_Panel'],
  lines: [['intro', 'Not the full checklist: the items this section uses, in the handbook’s order.', 'note'],
    ['master', 'Master switch ON; check the fuel quantity indicators.'], ['avn', 'Avionics master ON: listen for the avionics cooling fan; then OFF.'],
    ['alts', 'Static pressure alternate source valve OFF.'], ['ann', 'Annunciator test switch: hold in TST (all lights on), then release (the lights that should be on stay on).'],
    ['fuel', 'Fuel selector BOTH; fuel shutoff valve ON (pushed full in).'], ['flaps', 'Flaps extend.'], ['pitot', 'Pitot heat ON: the pitot tube should be warm to the touch within 30 seconds; then pitot heat OFF.'],
    ['off', 'Master switch OFF.']] });
add({ id: 'n-sample', sec: 4, doc: 'im', page: '4-8 to 4-10', title: 'Preflight inspection: fuel and oil', kind: 'quote', keys: 'fuel sample sump quick drain strainer cupful water sediment grade oil dipstick quarts five eight',
  parts: ['Fuel_Quick_Drain_L_1', 'Fuel_Strainer', 'Oil_Dipstick'],
  lines: [['drain', 'Summary: drain at least a cupful of fuel from each fuel tank sump quick drain and from the fuel strainer quick drain under the fuselage.', 'note'],
    ['oil', 'Engine oil: "Do not operate with less than five quarts." Fill to eight quarts for extended flight (summary).']] });
add({ id: 'n-start', sec: 4, doc: 'im', page: '4-12 and 4-19 to 4-20', title: 'Starting engine (with battery), summarized', kind: 'summary', keys: 'start starting engine starter ignition key master beacon auxiliary fuel pump mixture rich prime oil pressure 30 seconds flooded starter cooling',
  parts: ['Ignition_Key', 'Fuel_Pump_Switch', 'Mixture'],
  lines: [['seq', 'In order: throttle open 1/4 inch; mixture idle cutoff; propeller area clear; master ON; beacon ON; auxiliary fuel pump ON; mixture full rich until the fuel flow is steady (3 to 5 seconds), then idle cutoff; auxiliary fuel pump OFF; ignition START, released when the engine starts; mixture advanced smoothly to rich.'],
    ['warm', 'With a warm engine the priming steps (auxiliary pump and mixture) are left out.'],
    ['oilp', 'Oil pressure should show within about 30 seconds (about 60 seconds in very cold weather).'],
    ['duty', 'Starter: crank no more than 10 seconds, then let it cool 20 seconds; after three tries, let it cool 10 minutes.']] });
add({ id: 'n-runup', sec: 4, doc: 'im', page: '4-15 and 4-23', title: 'Before takeoff: engine run-up', kind: 'summary', keys: 'run-up runup magneto check rpm drop 150 50 differential 1800 vacuum ammeter alternator check annunciators',
  parts: ['Ignition_Key', 'Tachometer'],
  lines: [['rpm', 'Throttle 1,800 RPM.'], ['mags', 'Magnetos: the RPM drop should not exceed 150 RPM on either magneto, or 50 RPM between the two.'],
    ['nodrop', 'No drop at all may mean one side of the ignition is not grounded, or the timing is set too far in advance (p. 4-23).'],
    ['vac', 'Vacuum gauge, engine instruments and ammeter: check. Annunciators: none lit.'],
    ['alt', 'Alternator check: turn on a load (the landing light, or the flaps) for 3 to 5 seconds; the ammeter should stay within about a needle width (p. 4-23).']] });

// ---------------- Section 7 ----------------
add({ id: 's-panel', sec: 7, doc: 's7', page: '7-9 to 7-11', title: 'Figure 7-2, instrument panel (redrawn, simplified)', kind: 'figure', keys: 'panel figure master ignition avionics circuit breakers throttle mixture flap switch fuel selector shutoff trim cabin heat cabin air alternate static annunciator',
  fig: [[25, 'Cabin Heat', 'Added_Cabin_Heat_Knob', 0.112, 1.105], [26, 'Cabin Air', 'Added_Cabin_Air_Knob', 0.142, 1.105], [27, 'Flap Switch', 'Flap_Selector_Lever', 0.168, 1.182], [28, 'Mixture', 'Mixture', 0.075, 1.11],
    [29, 'Alternate Static Air', 'Added_Alt_Static_Knob', -0.072, 1.105], [30, 'Throttle', 'Throttle', -0.02, 1.11], [33, 'Fuel Shutoff', 'Fuel_Shutoff_Valve_Knob', 0, 0.9], [34, 'Fuel Selector', 'Fuel_Selector_Handle', 0, 0.78],
    [35, 'Trim', 'Elevator_Trim_Wheel', 0.035, 0.96], [36, 'Avionics Master', 'Avionics_Master_BUS1', -0.409, 1.099], [37, 'Circuit Breakers', 'Switch_Bezels_and_Circuit_Breakers', 0.34, 1.03], [38, 'Master', 'Master_Switch_BAT', -0.46, 1.099], [39, 'Ignition', 'Ignition_Key', -0.465, 1.214]],
  lines: [['ann', 'The annunciator panel (fuel, oil pressure, vacuum, voltage) sits above the flight instruments.'],
    ['nums', 'Numbers as in the handbook’s Figure 7-2; only the items this section uses are drawn, and the names are shortened.', 'note']] });
add({ id: 's-vac', sec: 7, doc: 's7', page: '7-43 to 7-45', title: 'Vacuum system and attitude and directional indicators', kind: 'summary', keys: 'vacuum pumps two check valves manifold relief valve filter suction gauge attitude directional indicator 4.5 5.5 3.0 l vac r annunciator',
  parts: ['Vacuum_Pump', 'Attitude_Indicator', 'Heading_Indicator'],
  lines: [['pumps', 'Two engine-driven vacuum pumps, each with a pressure switch, feed a manifold with check valves; a relief valve and a filter complete the system.'],
    ['inst', 'The attitude indicator and the directional (heading) indicator are vacuum-driven.'],
    ['gauge', 'Desired suction: 4.5 to 5.5 in. Hg (as low as 4.0 at 20,000 feet).'],
    ['ann', 'If one pump’s vacuum drops below 3.0 in. Hg, L VAC or VAC R flashes for about 10 seconds and then stays on; if both drop, L VAC R comes on.']] });
add({ id: 'n3-fuel', sec: 7, doc: 'n3', page: '7-38 to 7-46', title: 'Fuel system', kind: 'summary', keys: 'fuel system tanks selector reservoir auxiliary pump shutoff valve strainer engine driven pump fuel air control unit flow divider nozzles vent return drains',
  parts: ['Fuel_Selector_Valve', 'Fuel_Strainer', 'Engine_Driven_Fuel_Pump', 'Fuel_Injector_Servo', 'Fuel_Flow_Divider'],
  lines: [['path', 'Fuel flows from the two wing tanks to the selector valve, then the reservoir tank, the electric auxiliary fuel pump, the fuel shutoff valve and the fuel strainer, then the engine-driven fuel pump, the fuel/air control unit, the flow divider and one injection nozzle per cylinder.'],
    ['ret', 'Fuel not used by the engine is returned to the reservoir tank; each tank is vented.'],
    ['aux', 'The auxiliary fuel pump is used for starting and if the engine-driven pump fails (p. 7-43).'],
    ['sel', 'Selector: BOTH, LEFT or RIGHT (p. 7-45). Drains at the tank sumps, the reservoir, the selector and the strainer (p. 7-46).']] });
add({ id: 'n3-eng', sec: 7, doc: 'n3', page: '7-29 to 7-37', title: 'Engine, controls, oil, ignition, induction, exhaust', kind: 'summary', keys: 'throttle mixture controls oil system pump filter cooler sump magnetos spark plugs ignition induction air filter alternate air door exhaust muffler shroud cabin heat cooling baffles',
  parts: ['Throttle', 'Mixture', 'Magneto_Left', 'Magneto_Right', 'Oil_Filter', 'Induction_Air_Filter'],
  lines: [['ctl', 'The throttle and the mixture are push-pull controls: in for more power and full rich, out for idle and idle cutoff (p. 7-29).'],
    ['oil', 'Oil from the sump is pumped by the engine through the filter and the oil cooler to the engine, then drains back to the sump (p. 7-35).'],
    ['mags', 'Two engine-driven magnetos and two spark plugs in each cylinder: the left magneto fires the upper left and lower right plugs, the right magneto the lower left and upper right (p. 7-36).'],
    ['air', 'Induction air comes in through a filter; if the filter becomes blocked, an alternate air door opens (about 10% less power) (p. 7-36).'],
    ['exh', 'Exhaust leaves through a muffler; a shroud around the muffler heats outside air for the cabin (p. 7-37).']] });
add({ id: 'n3-ctl', sec: 7, doc: 'n3', page: '7-7, 7-22, 7-46', title: 'Trim, flaps and brakes', kind: 'summary', keys: 'trim wheel nose down forward flaps lever 10 20 full motor flap circuit breaker brakes hydraulic disc master cylinder pedals parking brake',
  parts: ['Elevator_Trim_Wheel', 'Flap_Selector_Lever', 'Flap_Motor', 'Brake_Master_Cylinder_L', 'Parking_Brake_Handle'],
  lines: [['trim', 'Elevator trim: a wheel between the seats; forward is nose down (p. 7-7).'],
    ['flaps', 'Flaps: electrically driven; the lever has detents at 10°, 20° and FULL; the flap motor is protected by a 10-amp FLAP circuit breaker (p. 7-22).'],
    ['brakes', 'Brakes: a hydraulic single-disc brake on each main wheel, worked by a master cylinder on each of the pilot’s rudder pedals; a parking brake handle sets them (p. 7-46).']] });
add({ id: 'n3-cabin', sec: 7, doc: 'n3', page: '7-62 to 7-67', title: 'Cabin heat and air, pitot-static, stall warning', kind: 'summary', keys: 'cabin heat cabin air knobs pitot tube heated left wing static port alternate static air valve stall warning',
  parts: ['Cabin_Heat_Valve', 'Pitot_Tube', 'Static_Port'],
  lines: [['heat', 'CABIN HT and CABIN AIR are push-pull knobs; pulled out, they let heated and fresh air into the cabin (pp. 7-62 to 7-63).'],
    ['pitot', 'A heated pitot tube under the left wing; a static port on the left side of the forward fuselage; an alternate static air valve beside the throttle (p. 7-64).'],
    ['stall', 'Stall warning: pneumatic, sounding about 5 to 10 knots above the stall (p. 7-67).']] });

// ---------------- FAA references ----------------
add({ id: 'phak-elec', sec: 'F', doc: 'phak', page: '7-31 to 7-32', link: 'phak7', title: 'Electrical system', kind: 'summary', keys: 'electrical master switch alternator battery bus bar circuit breakers ammeter charge discharge',
  parts: ['Battery', 'Alternator'],
  lines: [['parts', 'An engine-driven alternator, a battery, a master switch (battery side and alternator side), a bus bar that feeds the equipment, circuit breakers or fuses, and an ammeter.'],
    ['amm', 'The ammeter shows whether the alternator is charging the battery (positive) or the battery is supplying current (negative, a discharge).']] });
add({ id: 'phak-eng', sec: 'F', doc: 'phak', page: '7-3 to 7-18', link: 'phak7', title: 'Engine, ignition, oil and cooling', kind: 'summary', keys: 'four stroke intake compression power exhaust fixed pitch tachometer magneto independent electrical hot prop oil temperature slowly cooling baffles exhaust carbon monoxide',
  parts: ['Cylinder_1', 'Magneto_Left', 'Oil_Temp_Pressure_Gauge'],
  lines: [['four', 'Each cylinder works in four strokes (intake, compression, power, exhaust) over two turns of the crankshaft (pp. 7-3 to 7-4).'],
    ['tach', 'With a fixed-pitch propeller, the tachometer is the engine’s power indicator (p. 7-5).'],
    ['mags', 'Magnetos make their own high voltage from the engine’s rotation; they do not need the airplane’s electrical system (p. 7-15). A propeller can start if a magneto is not grounded: treat it as live (p. 7-16).'],
    ['oil', 'Oil lubricates, cools, seals and cleans. Oil temperature changes more slowly than oil pressure (pp. 7-16 to 7-17).'],
    ['cool', 'Air flowing over the cylinders, steered by baffles, cools the engine (pp. 7-17 to 7-18).'],
    ['co', 'Carbon monoxide is "odorless and colorless"; the exhaust system must be free of cracks (p. 7-18).']] });
add({ id: 'phak-ps', sec: 'F', doc: 'phak', page: '8-2 to 8-11', link: 'phak8', title: 'Pitot-static system and blockages', kind: 'summary', keys: 'pitot static airspeed altimeter vertical speed drain hole blocked blockage ice alternate static vsi lag',
  parts: ['Pitot_Tube', 'Static_Port'],
  lines: [['ps', 'The pitot tube takes ram (total) pressure to the airspeed indicator only; the static port supplies outside air pressure to the airspeed indicator, altimeter and vertical speed indicator (pp. 8-2 to 8-3).'],
    ['inlet', 'Pitot inlet blocked, drain hole open: the pressure in the line drains away and the airspeed indicator drops to zero (p. 8-9).'],
    ['both', 'Pitot inlet and drain hole both blocked: the trapped pressure stays; the airspeed indicator then acts like an altimeter, showing more airspeed in a climb and less in a descent (p. 8-10).'],
    ['static', 'Static port blocked: the altimeter freezes at the altitude where it happened, the vertical speed indicator shows zero, and the airspeed indicator reads low in a climb and high in a descent (pp. 8-10 to 8-11).'],
    ['alt', 'Alternate static source (cabin air, slightly lower pressure): the altimeter reads a little high, the airspeed indicator a little fast, and the VSI shows a momentary climb (p. 8-3).'],
    ['vsi', 'The vertical speed indicator lags by about 6 to 9 seconds before it shows a steady rate (p. 8-7).']] });
add({ id: 'phak-gyro', sec: 'F', doc: 'phak', page: '8-15 to 8-17', link: 'phak8', title: 'Gyroscopic instruments and power', kind: 'summary', keys: 'gyro attitude heading turn coordinator vacuum suction electric power source',
  parts: ['Turn_Coordinator', 'Attitude_Indicator'],
  lines: [['src', 'Gyroscopic instruments are driven by vacuum (suction) or by electricity; in many airplanes the attitude and heading indicators are vacuum-driven and the turn coordinator is electric (p. 8-15).'],
    ['vac', 'A vacuum pump draws air through the instruments, spinning their gyros; the suction gauge shows whether the system is working (pp. 8-16 to 8-17).']] });
add({ id: 'phak-efd', sec: 'F', doc: 'phak', page: '8-12 to 8-14, 8-20', link: 'phak8', title: 'Electronic flight display (glass cockpit)', kind: 'summary', keys: 'glass cockpit electronic flight display efd pfd mfd primary flight multi-function screen tape ahrs adc air data computer trend vector magenta slip skid turn rate magnetometer reversion',
  parts: [],
  lines: [['pfd', 'The primary flight display (PFD) puts the flight instruments on one screen. The place of each reading can differ from maker to maker (p. 8-12).'],
    ['tapes', 'Speed is a tape on the left, altitude a tape on the right; the number that counts now stands in the box in the middle (pp. 8-12 to 8-13).'],
    ['adc', 'The air data computer (ADC) takes the pitot and static pressure and works out the airspeed and the altitude for the screen (p. 8-14).'],
    ['ahrs', 'The attitude and heading reference system (AHRS) replaces the spinning gyros: it sends pitch and bank to the screen, and the heading that a magnetometer finds (p. 8-20).'],
    ['slip', 'The bar under the roll pointer works like the ball: one bar width off is the same as one ball width (p. 8-13).'],
    ['trend', 'The magenta trend lines beside the speed and the altitude show where they will be in 6 seconds (p. 8-14).'],
    ['rev', 'The engine speed stands on the multi-function display (MFD). If one screen fails, it is shown on the other screen, together with the flight instruments (p. 8-13).']] });
add({ id: 'phak-auto', sec: 'F', doc: 'phak', page: '2-26, 2-31', link: 'phak2', title: 'Living with automation', kind: 'summary', keys: 'automation glass moving map complacency trust monitor autopilot risk eyes outside backup skills',
  parts: [],
  lines: [['map', 'The moving map is so good that many pilots fall into the trap of using nothing else to find their way (p. 2-26). Flight manuals forbid it as the main source for navigation (p. 2-31).'],
    ['watch', 'People are poor at watching a machine that almost never fails: the more reliable it is, the less they notice (p. 2-31).'],
    ['skill', 'The screens do not replace basic flying knowledge and skill (p. 2-31).']] });
add({ id: 'afh-glass', sec: 'F', doc: 'afh', page: '18-15 (and 2-5)', link: 'afh18', title: 'Failures in a glass cockpit', kind: 'summary', keys: 'glass failure red x backup standby instruments share same pitot static blocked ice efis electronic flight instrument adc ahrs preflight',
  parts: ['Pitot_Tube', 'Static_Port'],
  lines: [['x', 'On the ground, before the engine data arrive, the screens show an X where a reading is missing; the X goes away when its sensor starts to work (Chapter 2, p. 2-5).'],
    ['share', 'In many light airplanes the backup instruments use the same pitot tube and static ports as the screens. A blockage there can make both wrong (p. 18-15).'],
    ['differ', 'How a failure looks is not the same on every system (p. 18-15).'],
    ['learn', 'So every pilot must learn the failures of the equipment in their own airplane, from its own books (pp. 18-15 to 18-16).']] });
add({ id: 'phak-poh', sec: 'F', doc: 'phak', page: '9-2 to 9-5', link: 'phak9', title: 'The POH/AFM', kind: 'summary', keys: 'poh afm pilots operating handbook flight manual sections nine title page serial number registration information manual general study supplements placards',
  parts: ['Placard_Operating_Limitations'],
  lines: [['what', 'The POH/AFM is written for one make and model and kept current for the particular airplane; it has nine standard sections (pp. 9-2 to 9-3).'],
    ['title', 'Its title page carries the airplane’s serial number and registration. A manual without them, such as an information manual, is for general study purposes only (p. 9-2).'],
    ['supp', 'Supplements (Section 9) cover optional equipment installed in that airplane, with their own limitations and procedures (p. 9-5).'],
    ['plac', 'Limitations are also shown by instrument markings and placards in the airplane (p. 9-4).']] });
add({ id: 'aim-co', sec: 'F', doc: 'aim', page: '8-1-4', link: 'aim8', title: 'Carbon monoxide poisoning in flight', kind: 'quote', keys: 'carbon monoxide co heater exhaust leak headache drowsiness dizziness vents',
  parts: ['Cabin_Heat_Valve', 'Muffler_Heat_Shroud'],
  lines: [['cause', 'Summary: most heaters in light aircraft work by air flowing over the exhaust manifold; a leak lets carbon monoxide into the cabin.', 'note'],
    ['signs', 'Summary: a pilot who notices exhaust odor, or has a headache, drowsiness or dizziness while using the heater, should suspect carbon monoxide.', 'note'],
    ['act', 'Then: "immediately shut off the heater and open air vents."']] });

export const PASSAGES = P;
export const passage = (id) => P.find((p) => p.id === id);
// where a passage sits: its document line, version and page, for the source links in lessons and Test
export function cite(id) {
  const p = passage(id); if (!p) return id; const d = DOCS[p.doc];
  return `${d.name}${d.ver ? ` (${d.ver})` : ''}, p. ${p.page}`;
}
// search over titles, words and keys; the best matches first
export function search(text) {
  const words = String(text || '').toLowerCase().split(/[^a-z0-9.°%-]+/).filter((w) => w.length > 1); if (!words.length) return [];
  const score = (p) => { const hay = (p.title + ' ' + p.keys + ' ' + (p.lines || []).map((l) => l[1]).join(' ') + ' ' + (p.table?.rows || []).flat().join(' ')).toLowerCase(); let s = 0; for (const w of words) { if (hay.includes(w)) s += p.title.toLowerCase().includes(w) ? 3 : 1; else return 0; } return s; };
  return P.map((p) => [p, score(p)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}
