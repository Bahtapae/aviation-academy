// Section 1, Becoming a private pilot: the FAA, NTSB and federal texts behind every step and question, read December 2026.
const CFR = (s, title, t = 14) => [`${t} CFR ${s}, ${title}`, `https://www.ecfr.gov/current/title-${t}/section-${s}`];
export const SRC = {
  '61.3': CFR('61.3', 'the papers a pilot must have'), '61.15': CFR('61.15', 'alcohol or drugs and driving'), '61.19': CFR('61.19', 'how long a certificate lasts'),
  '61.23': CFR('61.23', 'medical certificates and BasicMed'), '61.29': CFR('61.29', 'replacing a lost certificate'), '61.31': CFR('61.31', 'ratings and training for an airplane'), '61.35': CFR('61.35', 'before the knowledge test'),
  '61.39': CFR('61.39', 'before the practical test'), '61.45': CFR('61.45', 'the airplane for the practical test'), '61.51': CFR('61.51', 'pilot logbooks'), '61.53': CFR('61.53', 'not flying when you are not well'),
  '61.56': CFR('61.56', 'flight review'), '61.57': CFR('61.57', 'recent flight experience'), '61.60': CFR('61.60', 'change of address'), '61.83': CFR('61.83', 'student pilots'), '61.87': CFR('61.87', 'solo flights of students'),
  '61.89': CFR('61.89', 'limits for student pilots'), '61.93': CFR('61.93', 'solo cross-country flights of students'), '61.103': CFR('61.103', 'who can become a private pilot'), '61.105': CFR('61.105', 'what a private pilot must know'),
  '61.109': CFR('61.109', 'the flight hours'), '61.113': CFR('61.113', 'what a private pilot may do'), '68.3': CFR('68.3', 'BasicMed: course and examination'),
  '91.7': CFR('91.7', 'is the airplane airworthy?'), '91.9': CFR('91.9', 'the airplane’s limits'), '91.203': CFR('91.203', 'certificates in the airplane'), '91.207': CFR('91.207', 'emergency locator transmitters'),
  '91.403': CFR('91.403', 'who takes care of the airplane'), '91.405': CFR('91.405', 'maintenance required'), '91.409': CFR('91.409', 'inspections'), '91.411': CFR('91.411', 'altimeter tests'), '91.413': CFR('91.413', 'transponder tests'), '91.417': CFR('91.417', 'maintenance records'),
  '39': ['14 CFR part 39, airworthiness directives', 'https://www.ecfr.gov/current/title-14/part-39'], '43.3': CFR('43.3', 'who may work on an airplane'), '43.7': CFR('43.7', 'who may return it to service'), '43.9': CFR('43.9', 'what to write in the logbook'),
  '43A': ['14 CFR part 43, Appendix A (c), preventive maintenance', 'https://www.ecfr.gov/current/title-14/part-43/appendix-Appendix%20A%20to%20Part%2043'],
  '21.175': CFR('21.175', 'standard and special certificates'), '91.319': CFR('91.319', 'experimental airplanes'), '91.205': CFR('91.205', 'required instruments and equipment'), '91.213': CFR('91.213', 'things that do not work'), '21.181': CFR('21.181', 'how long an airworthiness certificate lasts'), '21.197': CFR('21.197', 'special flight permits'), '21.199': CFR('21.199', 'how to get a special flight permit'), '47.40': CFR('47.40', 'how long a registration lasts'), '47.41': CFR('47.41', 'when a registration ends'),
  '830.2': CFR('830.2', 'what an accident is', 49), '830.5': CFR('830.5', 'when to call at once', 49), '830.6': CFR('830.6', 'what to say', 49), '830.10': CFR('830.10', 'leave the wreckage', 49), '830.15': CFR('830.15', 'the written report', 49),
  'ac142': ['AC 61-142, Sharing Aircraft Operating Expenses', 'https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_61-142.pdf'],
  'phak1': ['Pilot’s Handbook of Aeronautical Knowledge, chapter 1', 'https://www.faa.gov/sites/faa.gov/files/03_phak_ch1.pdf'], 'phak9': ['Pilot’s Handbook of Aeronautical Knowledge, chapter 9', 'https://www.faa.gov/sites/faa.gov/files/11_phak_ch9.pdf'],
  'matrix': ['FAA Airman Knowledge Testing Matrix', 'https://www.faa.gov/training_testing/testing/testing_matrix'], 'acs': ['Private Pilot Airplane ACS, FAA-S-ACS-6C', 'https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf'],
  'saib': ['Special Airworthiness Information Bulletins (FAA)', 'https://www.faa.gov/aircraft/safety/alerts/SAIB'],
};
export const cite = (ids) => ids.map((k) => { const [t, u] = SRC[k]; return `<a href="${u}" target="_blank" rel="noopener">${t}</a>`; }).join('; ');
