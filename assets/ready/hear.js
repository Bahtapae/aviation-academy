// The oral exam: which points of a good answer are in what the student said? Words only, no judgment: the student can change
// every tick. Used by the page and by scripts/build-practice.mjs, which checks that every good answer has all its points.
const ONES = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, niner: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
// "twelve thousand five hundred" -> 12500, "one hundred twenty one point five" -> 121.5, "seven seven zero zero" -> 7700
function numbers(words) {
  const out = []; let i = 0;
  while (i < words.length) {
    const w = words[i]; if (!(w in ONES) && !(w in TENS)) { out.push(w); i++; continue; }
    let total = 0, cur = 0, last = null, spell = '', n = 0, plain = true;
    for (; i < words.length; i++) {
      const x = words[i];
      if (x in ONES) { if (last === 'one' && ONES[x] < 10) spell += ONES[x]; else { cur += ONES[x]; spell += ONES[x]; } last = 'one'; n++; }
      else if (x in TENS) { if (last === 'one' && n) break; cur += TENS[x]; last = 'ten'; plain = false; n++; }
      else if (x === 'hundred' && n) { cur = (cur || 1) * 100; last = 'big'; plain = false; }
      else if (x === 'thousand' && n) { total += (cur || 1) * 1000; cur = 0; last = 'big'; plain = false; }
      else if (x === 'and' && last === 'big' && (words[i + 1] in ONES || words[i + 1] in TENS)) continue;
      else break;
    }
    let v = plain && spell.length > 1 && !/^1\d$/.test(String(cur)) ? spell : String(total + cur);
    if (words[i] === 'point' && words[i + 1] in ONES) { v += '.' + ONES[words[i + 1]]; i += 2; }
    out.push(v);
  }
  return out;
}
// other words for the same thing, so that a student does not have to use ours (used for the points too, so both sides agree)
const SAME = [[/\b(aero)?planes?\b/g, 'airplane'], [/\baircraft\b/g, 'airplane'], [/\bthunderstorm/g, 'storm'], [/\bicing\b/g, 'ice'], [/\bsectionals?\b/g, 'chart'], [/\btail number/g, 'call sign'], [/\bi m safe\b/g, 'imsafe'], [/\bgas\b/g, 'fuel'],
  [/\b3 months\b/g, '90 days'], [/\b(keep|keep on|continue|just|first) (flying|fly)( the airplane)?\b/g, 'fly the airplane'], [/\blook (out|down)( of)?( the)? (window|ground)s?\b/g, 'look outside'], [/\b(pills?|meds|drugs|tablets?)\b/g, 'medicine'], [/\bwhatever\b/g, 'any'], [/\bclosest\b/g, 'nearest'], [/\bthe book\b/g, 'the handbook'], [/\b(quits?|dies|died)\b/g, 'stops'], [/\b2 way\b/g, 'contact'],
  [/\ba thousand\b/g, '1000'], [/\ba hundred\b/g, '100'], [/\ban hour\b/g, '1 hour'], [/\bnever (turn|fly|take|cross|go)\b/g, 'not $1']];
export function norm(t) {
  const s = String(t).toLowerCase().replace(/[‘’`´]/g, '\'').replace(/(\d)[, ](?=\d{3}\b)/g, '$1').replace(/half an hour|half hour/g, 'half hour').replace(/per cent/g, 'percent').replace(/([a-z])-([a-z])/g, '$1 $2').replace(/[^a-z0-9.' ]+/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/(^|\D)\./g, '$1 ').replace(/\s+/g, ' ').trim();
  return ` ${SAME.reduce((x, [a, b]) => x.replace(a, b), numbers(s.split(' ')).join(' '))} `;
}
// a point has its words: 'a|b&c' means a, or b together with c; a word counts from its beginning ("land" finds "landing")
export const hit = (said, words) => words.split('|').some((g) => g.split('&').every((w) => said.includes(' ' + norm(w).trim())));
export const hits = (text, points) => { const s = norm(text); return points.map((p) => hit(s, p.k || p[1])); };
