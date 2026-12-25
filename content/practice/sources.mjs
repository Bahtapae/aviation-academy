// The FAA texts behind the practice test and the oral exam: a key for each, its name for the student and its address.
const F = 'https://www.faa.gov/', H = `${F}sites/faa.gov/files/`, A = `${H}regulations_policies/handbooks_manuals/aviation/`, AIM = `${F}air_traffic/publications/atpubs/aim_html/`;
const PHAK = { 1: '03_phak_ch1', 2: '04_phak_ch2', 3: '05_phak_ch3_0', 4: '06_phak_ch4_0', 5: '07_phak_ch5_0', 6: '08_phak_ch6', 7: '09_phak_ch7', 8: '10_phak_ch8', 9: '11_phak_ch9', 10: '12_phak_ch10', 11: '13_phak_ch11', 12: '14_phak_ch12', 13: '15_phak_ch13', 14: '16_phak_ch14', 15: '17_phak_ch15', 16: '18_phak_ch16', 17: '19_phak_ch17' };
const ONE = {
  phakg: ['Pilot’s Handbook of Aeronautical Knowledge, glossary', `${H}21_phak_glossary.pdf`],
  awh: ['Aviation Weather Handbook (FAA-H-8083-28B)', `${H}FAA-H-8083-28B.pdf`],
  rmh: ['Risk Management Handbook (FAA-H-8083-2A)', `${H}2022-06/risk_management_handbook_2A.pdf`],
  wbh: ['Weight and Balance Handbook (FAA-H-8083-1)', `${A}FAA-H-8083-1.pdf`],
  ifh: ['Instrument Flying Handbook (FAA-H-8083-15B)', `${A}FAA-H-8083-15B.pdf`],
  cug: ['Aeronautical Chart Users’ Guide', 'https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf'],
  akts: ['Airman Knowledge Testing Supplement (FAA-CT-8080-2H)', `${H}training_testing/testing/supplements/sport_rec_private_akts.pdf`],
  matrix: ['FAA Airman Knowledge Testing Matrix', `${F}training_testing/testing/testing_matrix`],
  cfr_43A: ['14 CFR part 43, appendix A', 'https://www.ecfr.gov/current/title-14/part-43/appendix-Appendix%20A%20to%20Part%2043'],
};
export function cite(k) {
  if (ONE[k]) return { name: ONE[k][0], url: ONE[k][1] };
  let m = /^cfr_(\d+)\.(\w+)$/.exec(k); if (m) return { name: `${m[1] === '830' ? 49 : 14} CFR ${m[1]}.${m[2]}`, url: `https://www.ecfr.gov/current/title-${m[1] === '830' ? 49 : 14}/section-${m[1]}.${m[2]}` };
  m = /^aim(\d+)_(\d+)$/.exec(k); if (m) return { name: `AIM chapter ${m[1]}, section ${m[2]}`, url: `${AIM}chap${m[1]}_section_${m[2]}.html` };
  m = /^phak(\d+)$/.exec(k); if (m && PHAK[m[1]]) return { name: `Pilot’s Handbook of Aeronautical Knowledge, chapter ${m[1]}`, url: `${H}${PHAK[m[1]]}.pdf` };
  m = /^afh(\d+)$/.exec(k); if (m) return { name: `Airplane Flying Handbook, chapter ${m[1]}`, url: `${A}airplane_handbook/${String(+m[1] + 1).padStart(2, '0')}_afh_ch${m[1]}.pdf` };
  m = /^pcg_([a-z])$/.exec(k); if (m) return { name: `Pilot/Controller Glossary, letter ${m[1].toUpperCase()}`, url: `${F}air_traffic/publications/atpubs/pcg_html/glossary-${m[1]}.html` };
  return null;
}
