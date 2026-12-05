// Every source Section 3 cites, checked on December 5, 2026. Handbook citations name the chapter and the heading the
// fact sits under (page numbers in the FAA's chapter PDFs were not re-checked, so they are not given).
const F = 'https://www.faa.gov/sites/faa.gov/files/';
const AFH = F + 'regulations_policies/handbooks_manuals/aviation/airplane_handbook/';
export const SRC = {
  PHAK4: ['Pilot’s Handbook of Aeronautical Knowledge (FAA-H-8083-25C), Ch. 4, Principles of Flight', F + '06_phak_ch4_0.pdf'],
  PHAK5: ['Pilot’s Handbook of Aeronautical Knowledge (FAA-H-8083-25C), Ch. 5, Aerodynamics of Flight', F + '07_phak_ch5_0.pdf'],
  PHAK6: ['Pilot’s Handbook of Aeronautical Knowledge (FAA-H-8083-25C), Ch. 6, Flight Controls', F + '08_phak_ch6.pdf'],
  AFH5: ['Airplane Flying Handbook (FAA-H-8083-3C), Ch. 5, Maintaining Aircraft Control', AFH + '06_afh_ch5.pdf'],
  AFH6: ['Airplane Flying Handbook (FAA-H-8083-3C), Ch. 6, Takeoffs and Departure Climbs', AFH + '07_afh_ch6.pdf'],
  AFH9: ['Airplane Flying Handbook (FAA-H-8083-3C), Ch. 9, Approaches and Landings', AFH + '10_afh_ch9.pdf'],
  AIM74: ['Aeronautical Information Manual, Section 7-4, Wake Turbulence', 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_4.html'],
  POH: ['Cessna Model 172S Information Manual (POH), Revision 5, 2004', null],
  ACS: ['Private Pilot Airplane ACS (FAA-S-ACS-6C)', 'https://www.faa.gov/training_testing/testing/acs/private_airplane_acs_6.pdf'],
};
// s('PHAK5', 'Ground Effect') -> one citation
export const s = (key, where) => ({ key, where });
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function srcHTML(list) {
  return list.map(({ key, where }) => { const [t, u] = SRC[key]; const label = `${t}${where ? `, “${where}”` : ''}`; return u ? `<a href="${u}" target="_blank" rel="noopener">${esc(label)}</a>` : esc(label) + ' (not linked: the manufacturer’s document)'; }).join('; ');
}
