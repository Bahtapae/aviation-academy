// Section 12, Flying exercises: every rule comes from one of these texts, read on December 25 and 26, 2026.
const HB = 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/', AFH = HB + 'airplane_handbook/', POH = 'https://www.befa.org/wp-content/uploads/2019/12/POH-Cessna-172S.pdf';
export const SRC = {
  afh2: ['Airplane Flying Handbook, chapter 2 (ground operations)', AFH + '03_afh_ch2.pdf'],
  afh3: ['Airplane Flying Handbook, chapter 3 (basic flight maneuvers)', AFH + '04_afh_ch3.pdf'], afh5: ['Airplane Flying Handbook, chapter 5 (upsets, stalls and spins)', AFH + '06_afh_ch5.pdf'],
  afh6: ['Airplane Flying Handbook, chapter 6 (takeoffs)', AFH + '07_afh_ch6.pdf'], afh7: ['Airplane Flying Handbook, chapter 7 (ground reference maneuvers)', AFH + '08_afh_ch7.pdf'],
  afh8: ['Airplane Flying Handbook, chapter 8 (airport traffic patterns)', AFH + '09_afh_ch8.pdf'], afh9: ['Airplane Flying Handbook, chapter 9 (approaches and landings)', AFH + '10_afh_ch9.pdf'],
  afh10: ['Airplane Flying Handbook, chapter 10 (steep turns)', AFH + '11_afh_ch10.pdf'], afh18: ['Airplane Flying Handbook, chapter 18 (flight into a cloud by mistake)', AFH + '19_afh_ch18.pdf'],
  ifh3: ['Instrument Flying Handbook, chapter 3 (what your senses tell you)', HB + 'FAA-H-8083-15B.pdf'], ifh6: ['Instrument Flying Handbook, chapter 6 (how to look at the instruments)', HB + 'FAA-H-8083-15B.pdf'],
  ifh7: ['Instrument Flying Handbook, chapter 7 (flying by the instruments, unusual attitudes)', HB + 'FAA-H-8083-15B.pdf'],
  phak5: ['Pilot’s Handbook of Aeronautical Knowledge, chapter 5 (load factor, ground effect)', 'https://www.faa.gov/sites/faa.gov/files/07_phak_ch5_0.pdf'], phak8: ['Pilot’s Handbook of Aeronautical Knowledge, chapter 8 (flight instruments)', 'https://www.faa.gov/sites/faa.gov/files/10_phak_ch8.pdf'],
  phak6: ['Pilot’s Handbook of Aeronautical Knowledge, chapter 6 (flight controls, trim)', 'https://www.faa.gov/sites/faa.gov/files/08_phak_ch6.pdf'],
  aim23: ['AIM 2-3-5, Holding Position Markings', 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap2_section_3.html'], aim43: ['AIM 4-3-3, Traffic Patterns', 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_3.html'],
  c113: ['14 CFR 91.113, Right-of-way rules', 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-91/subpart-B/subject-group-ECFRe4c59b5f5506932/section-91.113'],
  poh2: ['Cessna 172S Information Manual (Revision 5), section 2 (limits)', POH], poh3: ['Cessna 172S Information Manual (Revision 5), section 3 (emergencies)', POH], poh4: ['Cessna 172S Information Manual (Revision 5), section 4 (normal procedures)', POH],
  aim6: ['AIM 6-3-1, Distress and Urgency Communications', 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap6_section_3.html'],
  acs: ['Private Pilot Airplane ACS, FAA-S-ACS-6C', 'https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf'],
};
export const cite = (ids) => ids.map((k) => { const [t, u] = SRC[k]; return `<a href="${u}" target="_blank" rel="noopener">${t}</a>`; }).join('; ');
