// Section 10, When something goes wrong: every rule comes from one of these texts, read on December 25, 2026.
const AFH = 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/', AIM = 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/';
export const SRC = {
  afh2: ['Airplane Flying Handbook, chapter 2 (ground operations)', AFH + '03_afh_ch2.pdf'], afh5: ['Airplane Flying Handbook, chapter 5 (upsets, stalls and spins)', AFH + '06_afh_ch5.pdf'],
  afh6: ['Airplane Flying Handbook, chapter 6 (rejected takeoff)', AFH + '07_afh_ch6.pdf'], afh18: ['Airplane Flying Handbook, chapter 18 (emergency procedures)', AFH + '19_afh_ch18.pdf'],
  fog: ['AIM 4-3-19, Taxi During Low Visibility', AIM + 'chap4_section_3.html'], lahso: ['AIM 4-3-11, Land and Hold Short Operations', AIM + 'chap4_section_3.html'],
  elt: ['AIM 6-2-4, Emergency Locator Transmitter', AIM + 'chap6_section_2.html'], sar: ['AIM 6-2-6, Search and Rescue', AIM + 'chap6_section_2.html'],
  efb: ['AC 91-78A, Use of Electronic Flight Bags', 'https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_91-78A.pdf'], phak7: ['Pilot’s Handbook of Aeronautical Knowledge, chapter 7 (aircraft systems)', 'https://www.faa.gov/sites/faa.gov/files/09_phak_ch7.pdf'],
  o2: ['14 CFR 91.211, supplemental oxygen', 'https://www.ecfr.gov/current/title-14/section-91.211'], pic: ['14 CFR 91.3, the pilot in command', 'https://www.ecfr.gov/current/title-14/section-91.3'],
  phak6: ['Pilot’s Handbook of Aeronautical Knowledge, chapter 6 (flight controls)', 'https://www.faa.gov/sites/faa.gov/files/08_phak_ch6.pdf'], ifh11: ['Instrument Flying Handbook, chapter 11 (pages 11-3 and 11-4)', 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/FAA-H-8083-15B.pdf'],
  tsa: ['49 CFR 1540.105 (a rule of the TSA, not of the FAA; it counts at airports with a security program, above all those with airlines)', 'https://www.ecfr.gov/current/title-49/section-1540.105'],
  ash: ['AIM 7-6-10, Flight Operations in Volcanic Ash', AIM + 'chap7_section_6.html'],
  acs: ['Private Pilot Airplane ACS, FAA-S-ACS-6C', 'https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf'],
};
export const cite = (ids) => ids.map((k) => { const [t, u] = SRC[k]; return `<a href="${u}" target="_blank" rel="noopener">${t}</a>`; }).join('; ');
