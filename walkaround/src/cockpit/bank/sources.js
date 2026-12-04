// Every document a question may cite. A question names a document by its key and gives an exact location inside it.
// The validator (walkaround/validate-bank.mjs) refuses any reference that is not listed here, and for the AIM,
// the CFR and the handbooks it also refuses any paragraph, section or chapter that is not in the lists below.
// Each list was checked against the FAA or eCFR page on 2 December 2026.

export const DOCS = {
  ACS: { short: 'ACS', title: 'Private Pilot for Airplane Category Airman Certification Standards', id: 'FAA-S-ACS-6C', note: 'dated November 2023, effective May 31, 2024', url: 'https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf' },
  PAR: { short: 'FAA sample test PAR', title: 'Airman Knowledge Test sample questions, Private Pilot Airplane (PAR)', note: 'dated 8/10/2021; published without an answer key', url: 'https://www.faa.gov/sites/faa.gov/files/training_testing/testing/test_questions/par_questions.pdf' },
  SPA: { short: 'FAA sample test SPA', title: 'Airman Knowledge Test sample questions, Sport Pilot Airplane (SPA)', note: 'dated 8/10/2021; published without an answer key', url: 'https://www.faa.gov/sites/faa.gov/files/training_testing/testing/test_questions/spa_questions.pdf' },
  CAX: { short: 'FAA sample test CAX', title: 'Airman Knowledge Test sample questions, Commercial Pilot Airplane (CAX)', note: 'dated 8/10/2021; published without an answer key', url: 'https://www.faa.gov/sites/faa.gov/files/training_testing/testing/test_questions/cax_questions.pdf' },
  IRA: { short: 'FAA sample test IRA', title: 'Airman Knowledge Test sample questions, Instrument Rating Airplane (IRA)', note: 'dated 8/10/2021; published without an answer key', url: 'https://www.faa.gov/sites/faa.gov/files/training_testing/testing/test_questions/ira_questions.pdf' },
  PHAK: { short: 'PHAK', title: "Pilot's Handbook of Aeronautical Knowledge", id: 'FAA-H-8083-25C', url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak' },
  RMH: { short: 'Risk Management Handbook', title: 'Risk Management Handbook', id: 'FAA-H-8083-2A', note: '2022', url: 'https://www.faa.gov/sites/faa.gov/files/2022-06/risk_management_handbook_2A.pdf' },
  AFH: { short: 'Airplane Flying Handbook', title: 'Airplane Flying Handbook', id: 'FAA-H-8083-3C', url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/airplane_handbook' },
  GFH: { short: 'Glider Flying Handbook', title: 'Glider Flying Handbook', id: 'FAA-H-8083-13', url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/glider_handbook/gfh_chapter_5.pdf' },
  AIM: { short: 'AIM', title: 'Aeronautical Information Manual', note: 'online edition as read on December 4, 2026', url: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/' },
  CFR14: { short: '14 CFR', title: 'Title 14 of the Code of Federal Regulations (eCFR)', note: 'eCFR text as read on December 4, 2026 (the eCFR page showed “up to date as of” August 2026)', url: 'https://www.ecfr.gov/current/title-14' },
  CFR49: { short: '49 CFR', title: 'Title 49 of the Code of Federal Regulations, Part 830 (eCFR)', url: 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-VIII/part-830' },
  AC9192: { short: 'AC 91-92', title: "Advisory Circular 91-92, Pilot's Guide to a Preflight Briefing", note: 'March 15, 2021', url: 'https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_91-92.pdf' },
  JO: { short: 'FAA Order JO 7110.10EE', title: 'FAA Order JO 7110.10EE, Flight Services', url: 'https://www.faa.gov/air_traffic/publications/atpubs/fs_html/chap5_section_2.html' },
};

// AIM paragraphs that questions may cite (number → title), as listed on the FAA's AIM pages.
export const AIM_PARAS = {
  '4-1-9': 'Traffic Advisory Practices at Airports Without Operating Control Towers', '4-1-15': 'Radar Traffic Information Service', '4-1-18': 'Terminal Radar Services for VFR Aircraft',
  '4-2-1': 'General (Radio Communications Phraseology and Techniques)', '4-2-2': 'Radio Technique',
  '4-3-11': 'Pilot Responsibilities When Conducting Land and Hold Short Operations (LAHSO)', '4-3-18': 'Taxiing', '4-3-24': 'Use of Aircraft Lights',
  '4-5-8': 'Traffic Information Service-Broadcast (TIS-B)',
  '6-1-1': 'Pilot Responsibility and Authority', '6-1-2': 'Emergency Condition: Request Assistance Immediately',
  '6-2-1': 'Radar Service for VFR Aircraft in Difficulty', '6-2-2': 'Transponder Emergency Operation', '6-2-6': 'Search and Rescue', '6-2-4': 'Emergency Locator Transmitter (ELT)',
  '6-3-1': 'Distress and Urgency Communications', '6-3-2': 'Obtaining Emergency Assistance',
  '7-1-5': 'Preflight Briefing', '7-1-6': 'Inflight Aviation Weather Advisories', '7-1-9': 'Flight Information Services (FIS)',
  '7-1-12': 'ATC Inflight Weather Avoidance Assistance', '7-1-18': 'Pilot Weather Reports (PIREPs)', '7-1-24': 'Microbursts',
  '7-1-26': 'Thunderstorms', '7-1-27': 'Thunderstorm Flying', '7-1-28': 'Key to Aerodrome Forecast (TAF) and Aviation Routine Weather Report (METAR)',
  '7-4-6': 'Vortex Avoidance Procedures', '7-4-8': 'Pilot Responsibility',
  '8-1-1': 'Fitness For Flight', '8-1-2': 'Effects of Altitude', '8-1-3': 'Hyperventilation in Flight', '8-1-4': 'Carbon Monoxide Poisoning in Flight',
  '8-1-5': 'Illusions in Flight', '8-1-6': 'Vision in Flight', '8-1-8': 'Judgment Aspects of Collision Avoidance',
};
export const aimUrl = (p) => { const [c, s] = p.split('-'); return `https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap${c}_section_${s}.html`; };

// CFR sections that questions may cite (section → heading).
export const CFR_SECTIONS = {
  '39.7': 'What is the legal effect of failing to comply with an airworthiness directive?',
  '61.53': 'Prohibition on operations during medical deficiency', '61.56': 'Flight review', '61.57': 'Recent flight experience: Pilot in command',
  '61.113': 'Private pilot privileges and limitations: Pilot in command',
  '91.3': 'Responsibility and authority of the pilot in command', '91.7': 'Civil aircraft airworthiness', '91.9': 'Civil aircraft flight manual, marking, and placard requirements',
  '91.17': 'Alcohol or drugs', '91.103': 'Preflight action', '91.107': 'Use of safety belts, shoulder harnesses, and child restraint systems',
  '91.113': 'Right-of-way rules: Except water operations', '91.123': 'Compliance with ATC clearances and instructions', '91.151': 'Fuel requirements for flight in VFR conditions',
  '91.155': 'Basic VFR weather minimums', '91.205': 'Powered civil aircraft with standard category U.S. airworthiness certificates: Instrument and equipment requirements',
  '91.209': 'Aircraft lights', '91.211': 'Supplemental oxygen', '91.213': 'Inoperative instruments and equipment', '91.403': 'General (maintenance responsibility)',
  '830.2': 'Definitions', '830.5': 'Immediate notification', '830.15': 'Reports and statements to be filed',
};
export const cfrUrl = (s) => `https://www.ecfr.gov/current/title-${s.startsWith('830.') ? 49 : 14}/section-${s}`;

// Handbook chapters (number → title) and the section headings we cite inside them.
export const PHAK_CH = { 2: 'Aeronautical Decision-Making', 5: 'Aerodynamics of Flight', 7: 'Aircraft Systems', 10: 'Weight and Balance', 11: 'Aircraft Performance', 12: 'Weather Theory', 13: 'Aviation Weather Services', 16: 'Navigation', 17: 'Aeromedical Factors' };
export const RMH_CH = { 1: 'Introduction to Risk Management', 2: 'Personal Minimums', 3: 'Identifying Hazards and Associated Risks', 4: 'Assessing Risk', 5: 'Mitigating Risk', 6: 'Threat and Error Management', 7: 'Automation and Flight Path Management', 8: 'Aeronautical Decision-Making in Flight' };
export const AFH_CH = { 2: 'Ground Operations', 9: 'Approaches and Landings', 11: 'Night Operations', 18: 'Emergency Procedures' };
export const GFH_CH = { 5: 'Glider Performance' };

// Study-book titles that would be needed for "Published study-book question" items. None are licensed for this site,
// so the bank holds no published questions. Editions checked 2 December 2026.
export const BOOKS = [
  { title: 'Private Pilot Test Prep 2027–2028 (ASA Test Prep Series)', publisher: 'Aviation Supplies & Academics (ASA)', edition: '2027–2028 edition, released November 2026', permission: 'Written permission from ASA to reproduce question wording, answer choices and explanations on a public website. ASA lists no permissions address on its site; the route is its general contact form (asa2fly.com/contact-us).' },
  { title: 'Private Pilot FAA Knowledge Test Prep (Gleim Aviation)', publisher: 'Gleim Publications, Gainesville, FL', edition: '2026 edition', permission: "Written permission or a content licence from Gleim Publications. Gleim's site gives no permissions process; contact is 800-874-5346 or gleim.com/support/contact." },
];

// Section headings inside those chapters that questions may cite, as they appear in the FAA chapter files.
export const SECTIONS = {
  PHAK: {
    2: ['Hazardous Attitudes and Antidotes', 'Automation', 'Managing Aircraft Automation', 'Use of Resources', 'Situational Awareness', 'Hazard and Risk'],
    12: ['Dew and Frost', 'Thunderstorms', 'Ceiling', 'Fog'],
    17: ['Hypoxia', 'Hyperventilation', 'Middle Ear and Sinus Problems', 'Coping with Spatial Disorientation', 'Optical Illusions', 'Motion Sickness', 'Stress', 'Fatigue', 'Dehydration and Heatstroke', 'Empty-Field Myopia', 'Night Vision'],
  },
  AFH: {
    9: ['Stabilized Approach Concept', 'Go-Arounds (Rejected Landings)', 'Crosswind Approach and Landing', 'Maximum Safe Crosswind Velocities', 'Turbulent Air Approach and Landing', 'Emergency Approaches and Landings (Simulated)', 'Bouncing During Touchdown'],
    18: ['Psychological Hazards', 'Terrain Selection', 'Engine Failure After Takeoff (Single-Engine)', 'Emergency Descents', 'In-Flight Fire', 'Flight Control Malfunction/Failure', 'System Malfunctions', 'Door Opening In-Flight', 'Inadvertent VFR Flight Into IMC'],
  },
};

// Chapter files on faa.gov, where a chapter has its own PDF that we have opened and read. A reference to one of these
// chapters links straight to the chapter instead of the handbook's landing page. Read on December 4, 2026.
export const CHAPTER_URL = {
  PHAK: { 2: 'https://www.faa.gov/sites/faa.gov/files/04_phak_ch2.pdf' },
  AFH: { 9: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/10_afh_ch9.pdf' },
};
