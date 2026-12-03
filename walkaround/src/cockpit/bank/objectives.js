// Pilot judgment and risk objectives from the Private Pilot Airplane ACS (FAA-S-ACS-6C, effective May 31, 2024).
// Wording is copied from the ACS. Scope: every risk-management element about deciding (go/no-go, continue/divert,
// go-around, declaring an emergency, minimums, fitness, pressure, workload, automation, fuel, weather), plus the
// knowledge elements those decisions rest on (human factors, ADM, weather hazards, emergency knowledge).
// Elements about handling technique (power, configuration) or equipment our Cessna 172S does not have are listed in
// OUT_OF_SCOPE with the reason.

export const SUBTOPICS = [
  { id: 'MIN', name: 'Personal minimums and proficiency' },
  { id: 'ATT', name: 'Hazardous attitudes' },
  { id: 'PRS', name: 'External pressure' },
  { id: 'FIT', name: 'Fitness and impairment' },
  { id: 'WX', name: 'Weather decisions' },
  { id: 'FUEL', name: 'Fuel and diversions' },
  { id: 'WORK', name: 'Workload, distraction and bias' },
  { id: 'AUTO', name: 'Automation and avionics' },
  { id: 'ACFT', name: 'The airplane and its limits' },
  { id: 'LAND', name: 'Landing and go-around decisions' },
  { id: 'EMER', name: 'Emergencies' },
  { id: 'TOOL', name: 'Decision tools and resources' },
  { id: 'CHAIN', name: 'Risks that build on each other' },
  { id: 'NIGHT', name: 'Night flying' },
];

export const AREAS = {
  I: 'Preflight Preparation', II: 'Preflight Procedures', III: 'Airport and Seaplane Base Operations', IV: 'Takeoffs, Landings, and Go-Arounds',
  VI: 'Navigation', IX: 'Emergency Operations', XI: 'Night Operations',
};

export const OBJECTIVES = [
  // I.A Pilot Qualifications
  ['PA.I.A.K1', 'Certification requirements, recent flight experience, and recordkeeping.'],
  ['PA.I.A.K3', 'Medical certificates: class, expiration, privileges, temporary disqualifications.'],
  ['PA.I.A.R1', 'Proficiency versus currency.'],
  ['PA.I.A.R2', 'Flying unfamiliar aircraft or operating with unfamiliar flight display systems and avionics.'],
  // I.B Airworthiness Requirements
  ['PA.I.B.K1c', 'Airworthiness Directives and Special Airworthiness Information Bulletins'],
  ['PA.I.B.K3a', 'Flying with inoperative equipment'],
  ['PA.I.B.R1', 'Inoperative equipment discovered prior to flight.'],
  // I.C Weather Information
  ['PA.I.C.K1', 'Sources of weather data (e.g., National Weather Service, Flight Service) for flight planning purposes.'],
  ['PA.I.C.K3e', 'Weather system formation, including air masses and fronts'],
  ['PA.I.C.K3h', 'Thunderstorms and microbursts'],
  ['PA.I.C.K3i', 'Icing and freezing level information'],
  ['PA.I.C.K3k', 'Frost'],
  ['PA.I.C.R1a', 'Making the go/no-go and continue/divert decisions, including: Circumstances that would make diversion prudent'],
  ['PA.I.C.R1b', 'Making the go/no-go and continue/divert decisions, including: Personal weather minimums'],
  ['PA.I.C.R1c', 'Making the go/no-go and continue/divert decisions, including: Hazardous weather conditions, including known or forecast icing or turbulence aloft'],
  ['PA.I.C.R2a', 'Use and limitations of: Installed onboard weather equipment'],
  ['PA.I.C.R2b', 'Use and limitations of: Aviation weather reports and forecasts'],
  ['PA.I.C.R2c', 'Use and limitations of: Inflight weather resources'],
  // I.D Cross-Country Flight Planning
  ['PA.I.D.R1', 'Pilot.'],
  ['PA.I.D.R2', 'Aircraft.'],
  ['PA.I.D.R3', 'Environment (e.g., weather, airports, airspace, terrain, obstacles).'],
  ['PA.I.D.R4', 'External pressures.'],
  ['PA.I.D.R5', 'Limitations of air traffic control (ATC) services.'],
  ['PA.I.D.R6', 'Fuel planning.'],
  ['PA.I.D.R7', 'Use of an electronic flight bag (EFB), if used.'],
  // I.F Performance and Limitations
  ['PA.I.F.R1', 'Use of performance charts, tables, and data.'],
  ['PA.I.F.R2', 'Airplane limitations.'],
  ['PA.I.F.R3', 'Possible differences between calculated performance and actual performance.'],
  // I.G Operation of Systems
  ['PA.I.G.R1', 'Detection of system malfunctions or failures.'],
  ['PA.I.G.R2', 'Management of a system failure.'],
  ['PA.I.G.R3', 'Monitoring and management of automated systems.'],
  // I.H Human Factors
  ['PA.I.H.K1a', 'Hypoxia'], ['PA.I.H.K1b', 'Hyperventilation'], ['PA.I.H.K1c', 'Middle ear and sinus problems'], ['PA.I.H.K1d', 'Spatial disorientation'],
  ['PA.I.H.K1e', 'Motion sickness'], ['PA.I.H.K1f', 'Carbon monoxide poisoning'], ['PA.I.H.K1g', 'Stress'], ['PA.I.H.K1h', 'Fatigue'],
  ['PA.I.H.K1i', 'Dehydration and nutrition'], ['PA.I.H.K1j', 'Hypothermia'], ['PA.I.H.K1k', 'Optical illusions'], ['PA.I.H.K1l', 'Dissolved nitrogen in the bloodstream after scuba dives'],
  ['PA.I.H.K2', 'Regulations regarding use of alcohol and drugs.'],
  ['PA.I.H.K3', 'Effects of alcohol, drugs, and over-the-counter medications.'],
  ['PA.I.H.K4', 'Aeronautical Decision-Making (ADM) to include using Crew Resource Management (CRM) or Single-Pilot Resource Management (SRM), as appropriate.'],
  ['PA.I.H.R1', 'Aeromedical and physiological issues.'],
  ['PA.I.H.R2', 'Hazardous attitudes.'],
  ['PA.I.H.R3', 'Distractions, task prioritization, loss of situational awareness, or disorientation.'],
  ['PA.I.H.R4', 'Confirmation and expectation bias.'],
  // II.B Flight Deck Management
  ['PA.II.B.K1', 'Passenger briefing requirements, including operation and required use of safety restraint systems.'],
  ['PA.II.B.R1', 'Use of systems or equipment, including automation and portable electronic devices.'],
  ['PA.II.B.R2', 'Inoperative equipment.'],
  ['PA.II.B.R3', 'Passenger distractions.'],
  // III.A Communications / III.B Traffic Patterns
  ['PA.III.A.R1', 'Communication.'],
  ['PA.III.A.R2', 'Deciding if and when to declare an emergency.'],
  ['PA.III.A.R4', 'Use of non-standard phraseology.'],
  ['PA.III.B.R1', 'Collision hazards.'],
  ['PA.III.B.R2', 'Distractions, task prioritization, loss of situational awareness, or disorientation.'],
  ['PA.III.B.R3', 'Windshear and wake turbulence.'],
  // IV.B Normal Approach and Landing / IV.N Go-Around
  ['PA.IV.B.R1', 'Selection of runway/landing surface, approach path, and touchdown area based on pilot capability, aircraft performance and limitations, available distance, and wind.'],
  ['PA.IV.B.R2', 'Effects of: Crosswind; Windshear; Tailwind; Wake turbulence; Landing surface/condition'],
  ['PA.IV.B.R3', 'Planning for: Rejected landing and go-around; Land and hold short operations (LAHSO)'],
  ['PA.IV.N.R1', 'Delayed recognition of the need for a go-around/rejected landing.'],
  ['PA.IV.N.R2', 'Delayed performance of a go-around at low altitude.'],
  ['PA.IV.N.R5', 'Collision hazards.'],
  ['PA.IV.N.R6', 'Low altitude maneuvering, including stall, spin, or controlled flight into terrain (CFIT).'],
  ['PA.IV.N.R7', 'Distractions, task prioritization, loss of situational awareness, or disorientation.'],
  ['PA.IV.N.R8', 'Runway incursion.'],
  ['PA.IV.N.R9', 'Managing a go-around/rejected landing after accepting a LAHSO clearance.'],
  // VI.C Diversion / VI.D Lost Procedures
  ['PA.VI.C.K1', 'Selecting an alternate destination.'],
  ['PA.VI.C.K2', 'Situations that require deviations from flight plan or air traffic control (ATC) instructions.'],
  ['PA.VI.C.R1', 'Collision hazards.'],
  ['PA.VI.C.R2', 'Distractions, task prioritization, loss of situational awareness, or disorientation.'],
  ['PA.VI.C.R3', 'Circumstances that would make diversion prudent.'],
  ['PA.VI.C.R4', 'Selecting an appropriate airport or seaplane base.'],
  ['PA.VI.C.R5', 'Using available resources (e.g., automation, ATC, and flight deck planning aids).'],
  ['PA.VI.D.K1', 'Methods to determine position.'],
  ['PA.VI.D.K2', 'Assistance available if lost (e.g., radar services, communication procedures).'],
  ['PA.VI.D.R1', 'Collision hazards.'],
  ['PA.VI.D.R2', 'Distractions, task prioritization, loss of situational awareness, or disorientation.'],
  ['PA.VI.D.R3', 'Recording times over waypoints.'],
  ['PA.VI.D.R4', 'When to seek assistance or declare an emergency in a deteriorating situation.'],
  // IX Emergency Operations
  ['PA.IX.A.R1', 'Altitude, wind, terrain, obstructions, gliding distance, and available landing distance considerations.'],
  ['PA.IX.A.R2', 'Collision hazards.'],
  ['PA.IX.A.R4', 'Distractions, task prioritization, loss of situational awareness, or disorientation.'],
  ['PA.IX.B.K1', 'Immediate action items and emergency procedures.'],
  ['PA.IX.B.K2a', 'Airspeed, including: Importance of best glide speed and its relationship to distance'],
  ['PA.IX.B.K2b', 'Airspeed, including: Difference between best glide speed and minimum sink speed'],
  ['PA.IX.B.K2c', 'Airspeed, including: Effects of wind on glide distance'],
  ['PA.IX.B.K4', 'A stabilized approach, including energy management concepts.'],
  ['PA.IX.B.K5', 'Emergency Locator Transmitters (ELTs) and other emergency locating devices.'],
  ['PA.IX.B.K6', 'Air traffic control (ATC) services to aircraft in distress.'],
  ['PA.IX.B.R1', 'Altitude, wind, terrain, obstructions, gliding distance, and available landing distance considerations.'],
  ['PA.IX.B.R2', 'Following or changing the planned flightpath to the selected landing area.'],
  ['PA.IX.B.R3', 'Collision hazards.'],
  ['PA.IX.B.R5', 'Low altitude maneuvering, including stall, spin, or controlled flight into terrain (CFIT).'],
  ['PA.IX.B.R6', 'Distractions, task prioritization, loss of situational awareness, or disorientation.'],
  ['PA.IX.C.R1', 'Checklist usage for a system or equipment malfunction.'],
  ['PA.IX.C.R2', 'Distractions, task prioritization, loss of situational awareness, or disorientation.'],
  ['PA.IX.C.R3', 'Undesired aircraft state.'],
  ['PA.IX.C.R4', 'Startle response.'],
  ['PA.IX.D.R1', 'Survival gear (water, clothing, shelter) for 48 to 72 hours.'],
  // XI.A Night Operations
  ['PA.XI.A.R1', 'Collision hazards.'],
  ['PA.XI.A.R2', 'Distractions, task prioritization, loss of situational awareness, or disorientation.'],
  ['PA.XI.A.R3', 'Effect of visual illusions and night adaptation during all phases of night flying.'],
  ['PA.XI.A.R4', 'Runway incursion.'],
  ['PA.XI.A.R5', 'Night currency versus proficiency.'],
  ['PA.XI.A.R6', 'Weather considerations specific to night operations.'],
  ['PA.XI.A.R7', 'Inoperative equipment.'],
].map(([code, text]) => ({ code, text, area: AREAS[code.split('.')[1]] }));

// Elements we looked at and deliberately left out of this bank, with the reason.
export const OUT_OF_SCOPE = [
  { code: 'PA.IV.N.R3', text: 'Power application.', reason: 'Handling technique, taught with the go-around maneuver itself.' },
  { code: 'PA.IV.N.R4', text: 'Configuring the airplane.', reason: 'Handling technique, taught with the go-around maneuver itself.' },
  { code: 'PA.IX.A.R3', text: 'Configuring the airplane.', reason: 'Handling technique for the emergency descent.' },
  { code: 'PA.IX.B.R4', text: 'Configuring the airplane.', reason: 'Handling technique for the emergency approach.' },
  { code: 'PA.IX.B.K3', text: 'Effects of atmospheric conditions on emergency approach and landing.', reason: 'Performance knowledge rather than a decision; density-altitude judgment is covered under PA.I.F.R3.' },
  { code: 'PA.IX.D.R2', text: 'Use of a ballistic parachute system.', reason: 'Our Cessna 172S has no ballistic parachute, so no question is written for it.' },
  { code: 'PA.IX.D.R3', text: 'Use of an emergency auto-land system, if installed.', reason: 'Our Cessna 172S has no auto-land system, so no question is written for it.' },
];
