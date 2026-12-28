// Section 5 Study, skill 8: the crosswind chart and the cruise power table of the FAA's test book (Figures 36 and 35 of
// FAA-CT-8080-2H), read the same way as in the videos of part 6, with new numbers. Kinds of steps: see lessons.js.
import { POW, xwParts } from './faacharts.js';
import { deg3, rwyHdg, offRunway } from './faapanes.js';
import { pickInt, fmt } from './data.js';

export const FAA_TERMS = {
  xcomp: { t: 'crosswind component', d: 'The part of the wind that blows straight across the runway, from the side.', src: 'PHAK p. 11-25; AFH pp. 9-18 to 9-19' },
  hcomp: { t: 'headwind component', d: 'The part of the wind that blows straight down the runway, against you.', src: 'PHAK p. 11-25' },
  xmax: { t: 'maximum demonstrated crosswind component', d: 'The strongest crosswind component shown in the airplane’s tests. It is printed in the airplane’s handbook.', src: 'PHAK p. 11-25' },
  mp: { t: 'manifold pressure', d: 'The pressure in the engine’s intake, in inches of mercury. It shows how much power you set with the throttle.', src: 'PHAK p. 7-6' },
};
const DAY = { cold: ['36 °F colder than standard', '20 °C colder than standard'], std: ['standard temperature', 'standard temperature'], hot: ['36 °F warmer than standard', '20 °C warmer than standard'] };
const PART = { cold: 'Cold day: the left part', std: 'Standard day: the middle part', hot: 'Hot day: the right part' };
const cap = (s) => s[0].toUpperCase() + s.slice(1), alt = (i) => (POW.alt[i] ? `${fmt(POW.alt[i])} ft` : 'sea level');

export const faaSkill = (LOADS) => {
  const wind = (xw, more = {}) => ({ S: LOADS.fixed, view: 'exterior', panes: ['rose', 'xw'], xw, ...more }), table = (pow, more = {}) => ({ S: LOADS.fixed, view: 'exterior', panes: ['pow'], pow, ...more });
  return { id: 'faa', n: 8, g: 'WB9', title: 'The FAA’s wind and cruise charts', mins: 12, acs: 'PA.I.F.K1, PA.I.F.K2a, PA.I.F.S2',
    intro: 'These two charts are in the book you get at the FAA’s knowledge test. First the wind, then the cruise.',
    steps: [
      { k: 'see', title: 'The part of the wind from the side', terms: ['xcomp', 'hcomp'],
        setup: wind({ rwys: ['36'], from: 30, kt: 20 }),
        body: 'One picture shows runway 36 and the wind from above. The other shows the same wind on the FAA’s chart. The orange line goes down to the {xcomp}. The blue line goes left to the {hcomp}.',
        task: { ask: 'Turn the wind until all of it comes from the side.', how: 'Move the slider “Wind from”. Watch the chart.', goal: (x) => x.W.XW && offRunway('36', x.W.XW.from) === 90,
          done: 'Now the wind is 90 degrees off the runway. All of it is crosswind, and nothing is left along the runway.' } },
      { k: 'worked', title: 'The FAA’s own example',
        setup: wind({ rwys: ['17'], from: 140, kt: 25 }, { trace: 'steps', hide: { trace: true } }),
        body: 'Runway 17. The wind is from 140 at 25 knots. How much is from the side, and how much is a headwind?',
        calc: [{ t: 'Runway 17 points to 170. From 140 to 170', v: '30 degrees', from: 'xw:ang' }, { t: 'Out on the 30° line, halfway between the curves for 20 and 30', v: '25 knots', from: 'xw:arc' },
          { t: 'From that point, straight down', v: 'crosswind 13 kt', from: 'xw:down' }, { t: 'From the same point, straight left', v: 'headwind 22 kt', from: 'xw:left', res: true }] },
      { k: 'guided', title: 'Your turn: the crosswind',
        setup: wind({ rwys: ['9'], from: 50, kt: 30 }, { hide: { trace: true } }),
        ask: 'Runway 9. The wind is from 050 at 30 knots. How strong is the crosswind, in knots?', unit: 'kt', tol: 2, ans: () => xwParts(30, 40).cross,
        clues: ['Runway 9 points to 090. How far is that from 050?', '40 degrees. Follow the 40° line out to the curve for 30 knots.', 'From that point, go straight down. Read the bottom edge.'],
        sol: () => ['From 050 to 090 is 40 degrees.', 'Follow the 40° line to the curve for 30 knots.', 'Straight down: a crosswind of about 19 knots.'] },
      { k: 'solo', title: 'On your own: a new wind every time',
        gen: (r) => { const rwy = String(pickInt(r, 1, 36)), ang = pickInt(r, 2, 7) * 10, side = r() < 0.5 ? -1 : 1, kt = pickInt(r, 2, 8) * 5, head = r() < 0.4, from = +deg3(rwyHdg(rwy) + side * ang), c = xwParts(kt, ang), v = head ? c.head : c.cross;
          return { setup: wind({ rwys: [rwy], from, kt }, { hide: { trace: true } }), ask: `Runway ${rwy}. The wind is from ${deg3(from)} at ${kt} knots. How strong is the ${head ? 'headwind' : 'crosswind'}, in knots?`, unit: 'kt', tol: 2, ans: v,
            sol: [`Runway ${rwy} points to ${deg3(rwyHdg(rwy))}. From there to ${deg3(from)} is ${ang} degrees.`, `Follow the ${ang}° line to ${kt} knots.`, `${head ? 'Straight left: a headwind' : 'Straight down: a crosswind'} of about ${Math.round(v + 1e-6)} knots.`] }; } },
      { k: 'guided', title: 'How much wind can you take?', terms: ['xmax'],
        setup: wind({ rwys: ['9'], from: 120, kt: 30, unk: 'kt', back: true }, { hide: { trace: true } }),
        ask: 'You want no more than 15 knots from the side. The wind is 30 degrees off the runway. How strong can the whole wind be, in knots?', unit: 'kt', tol: 2, ans: () => 15 / Math.sin(Math.PI / 6),
        clues: ['This time you read the chart backward. Start at 15 on the bottom edge.', 'Go straight up until you meet the 30° line.', 'Which curve goes through that point?'],
        sol: () => ['Start at 15 on the bottom edge.', 'Straight up to the 30° line.', 'That point is on the curve for 30 knots.'] },
      { k: 'judge', title: 'Which runway?',
        setup: wind({ rwys: ['25', '31', '36'], from: 270, kt: 25 }, { hide: { trace: true } }),
        ask: 'The airport has runways 25, 31 and 36. The wind is from 270 at 25 knots. You want no more than 12 knots from the side. Which runway do you take?',
        choices: [{ t: 'Runway 25', ok: true, why: 'It is 20 degrees off the wind: about 9 knots from the side. Runway 31 has about 16 knots from the side, and runway 36 all 25.' },
          { t: 'Runway 31', why: 'It is 40 degrees off the wind. That is about 16 knots from the side, more than your 12.' }, { t: 'Runway 36', why: 'It is 90 degrees off the wind. All 25 knots come from the side.' },
          { t: 'None. 25 knots is more than 12.', why: '25 knots is the whole wind. Only the part from the side counts.' }] },
      { k: 'worked', title: 'The cruise table, step by step', terms: ['mp'],
        setup: table({ b: 'std', rows: [6], cols: [3, 5, 6] }, { trace: 'steps', hide: { trace: true } }),
        body: 'You cruise at 12,000 feet on a standard day. The trip is 326 nautical miles, with no wind.',
        calc: [{ t: 'Which day? The middle part of the table', v: 'standard day', from: 'pow:b,std' }, { t: 'Which altitude? 12,000 on the left, then across', v: '12,000 ft', from: 'pow:r,std,6' },
          { t: 'Engine: 2,450 RPM and a manifold pressure of', v: '18.8 inches', from: 'pow:c,std,6,3', small: 'The row is gray here: full throttle.' }, { t: 'True airspeed', v: '163 knots', from: 'pow:c,std,6,6' }, { t: 'Fuel flow', v: '10.9 gallons per hour', from: 'pow:c,std,6,5' },
          { t: 'Time: 326 ÷ 163', v: '2 hours' }, { t: 'Fuel for the cruise: 2 × 10.9', v: '21.8 gallons', res: true, small: 'Taxi, climb and your reserve come on top.' }] },
      { k: 'guided', title: 'Your turn: between two rows',
        setup: table({ b: 'std', rows: [5, 6], cols: [5] }, { hide: { trace: true } }),
        ask: 'You cruise at 11,000 feet on a standard day. How much fuel does the engine burn, in gallons per hour?', unit: 'gal/h', tol: 0.1, ans: () => (POW.blocks.std.rows[5][5] + POW.blocks.std.rows[6][5]) / 2,
        clues: ['There is no row for 11,000. It is halfway between 10,000 and 12,000.', 'The fuel flow is in the column GPH: 11.5 at 10,000 and 10.9 at 12,000.', 'What is halfway between 11.5 and 10.9?'],
        sol: () => ['10,000 ft: 11.5 gallons per hour. 12,000 ft: 10.9.', 'Halfway: 11.2 gallons per hour.'] },
      { k: 'solo', title: 'On your own: any day, any altitude',
        gen: (r) => { const b = ['cold', 'std', 'hot'][pickInt(r, 0, 2)], kind = pickInt(r, 0, 2), i = pickInt(r, 0, 5), half = kind < 2 && r() < 0.45, R = POW.blocks[b].rows, day = DAY[b][pickInt(r, 0, 1)], h = half ? POW.alt[i] + 1000 : POW.alt[i];
          const where = `You cruise at ${h ? `${fmt(h)} feet` : 'sea level'}, at ${day}`.replace(/at (\d+ °)/, 'and it is $1'), rows = half ? [i, i + 1] : [i], first = `${PART[b]} of the table.`;
          if (kind === 2) { const v = R[i][6], ff = R[i][5], k = v % 2 ? pickInt(r, 2, 3) * 2 : pickInt(r, 3, 6), nm = (v * k) / 2, f = (k / 2) * ff;
            return { setup: table({ b, rows, cols: [5, 6] }, { hide: { trace: true } }), ask: `${where}. The trip is ${nm} nautical miles, with no wind. How much fuel does the cruise take, in gallons?`, unit: 'gal', tol: 0.3, ans: f,
              sol: [first, `${cap(alt(i))}: ${v} knots and ${ff.toFixed(1)} gallons per hour.`, `Time: ${nm} ÷ ${v} = ${fmt(k / 2, k % 2)} hours.`, `Fuel: ${fmt(k / 2, k % 2)} × ${ff.toFixed(1)} = ${fmt(f, 1)} gallons.`] }; }
          const j = kind ? 6 : 3, dp = kind ? 0 : 1, a = R[i][j], z = half ? R[i + 1][j] : a, v = (a + z) / 2;
          return { setup: table({ b, rows, cols: [j] }, { hide: { trace: true } }), ask: kind ? `${where}. What true airspeed do you expect, in knots?` : `${where}. What manifold pressure do you set, in inches?`, unit: kind ? 'kt' : 'in', tol: kind ? 1 : 0.1, ans: v,
            sol: [first, half ? `${cap(alt(i))}: ${a.toFixed(dp)}. ${cap(alt(i + 1))}: ${z.toFixed(dp)}.` : `${cap(alt(i))}, then across: ${a.toFixed(dp)}.`, ...(half ? [`Halfway: about ${+v.toFixed(2)}.`] : [])] }; } },
      { k: 'judge', title: 'And with a wind?',
        setup: table({ b: 'cold', rows: [5], cols: [5, 6] }),
        ask: 'At 10,000 feet on a cold day the table gives 160 knots and 11.5 gallons per hour. You fly 280 nautical miles into a 20 knot headwind. How much fuel does the cruise take?',
        choices: [{ t: 'About 23 gallons. You cover 140 miles in an hour, so it takes 2 hours.', ok: true, why: 'The speed in the table is your speed through the air. The wind takes 20 knots away: 140 knots over the ground. 2 hours at 11.5 gallons is 23 gallons.' },
          { t: 'About 20 gallons. 280 ÷ 160 is 1.75 hours.', why: 'That is the time without wind. Into the wind you cover only 140 miles in an hour.' }, { t: 'You cannot know. There is no wind in the table.', why: 'The table gives your speed through the air. You take the headwind away yourself.' }] },
    ] };
};
