"""Generates the research brain inside vault/Ground School/ (Research/ and Reference/).
Every wikilink it writes is checked against the files that exist in the vault and in the user's PPL notes."""
import os, re, sys, collections
sys.path.insert(0, os.path.dirname(__file__))
from sources import SOURCES
from pains import PAINS
from solutions import SOLS
from fun import FUN
from reference import GLOSSARY

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'vault', 'Ground School')
R = os.path.join(ROOT, 'Research'); REF = os.path.join(ROOT, 'Reference')
for d in [R, os.path.join(R, 'Pain Points'), os.path.join(R, 'Solutions'), os.path.join(R, 'Fun Design'), REF]:
    os.makedirs(d, exist_ok=True)
CHECKED = '2026-12-01'
written = {}

def name(item): return f"{item['id']} {item['title']}"
P = {p['id']: p for p in PAINS}; S = {s['id']: s for s in SOLS}; F = {f['id']: f for f in FUN}
def lp(i, alias=None): return f"[[{name(P[i])}|{alias or P[i]['title']}]]"
def ls(i, alias=None): return f"[[{name(S[i])}|{alias or S[i]['title']}]]"
def src(i): return f"[[R03 Source Log#{i}|{i}]]"
def fm(d):
    out = ['---']
    for k, v in d.items():
        if isinstance(v, list): out.append(f"{k}: [{', '.join(str(x) if not str(x).startswith('[[') else repr(x).replace(chr(39), chr(34)) for x in v)}]")
        else: out.append(f'{k}: {v}')
    out.append('---\n'); return '\n'.join(out)
def write(path, text): written[path] = text

# which solutions fix which pains (reverse index)
fixes = collections.defaultdict(list)
for p in PAINS:
    for s in p['fix']: fixes[s].append(p['id'])

# ---------------- pain points ----------------
for p in PAINS:
    body = fm(dict(id=p['id'], type='pain-point', area=p['area'], impact=p['impact'], evidence=p['evidence'],
                   site_status='partial' if any(l in ['GS-01','ATM-01','ATM-02','INS-01','INS-02','AERO-01','AERO-02','AERO-03','PERF-01','PERF-02'] for l in p['lessons']) else 'planned',
                   lessons=p['lessons'], acs=p['acs'], checked=CHECKED, tags=['pain-point', p['area']]))
    body += f"# {p['title']}\n\n> [!summary] In one line\n> {p['summary']}\n\n"
    body += f"**Area:** {p['area'].replace('-', ' ')} · **Impact:** {p['impact']}/5 · **Evidence:** {p['evidence']}\n\n"
    body += "## What students and instructors report\n\n" + '\n'.join(f"- {t} ({', '.join(src(s) for s in ss)})" for t, ss in p['ev']) + '\n\n'
    body += f"## Why it's hard\n\n{p['root']}\n\n"
    body += "## What helps\n\n" + '\n'.join(f"- {ls(s)}" for s in p['fix']) + '\n\n'
    body += f"## What the site will do\n\n{p['site']}\n\n"
    if p['lessons']:
        body += "## Related lessons\n\n" + ', '.join(f"`{l}`" for l in p['lessons']) + " (see [[00 Curriculum Map]])\n\n"
    if p['acs']:
        body += "## ACS codes\n\n" + ', '.join(f"`{a}`" for a in p['acs']) + "\n\n"
    body += "Back to [[R00 Research Map]] · [[R01 Research Brief]]\n"
    write(os.path.join(R, 'Pain Points', name(p) + '.md'), body)

# ---------------- solutions ----------------
for s in SOLS:
    body = fm(dict(id=s['id'], type='solution', strength=s['strength'], fixes=fixes.get(s['id'], []), checked=CHECKED, tags=['solution']))
    body += f"# {s['title']}\n\n> [!summary] What it is\n> {s['what']}\n\n**Evidence strength:** {s['strength']}\n\n"
    body += f"## Why it works\n\n{s['why']}" + (f" Sources: {', '.join(src(x) for x in s['src'])}." if s['src'] else '') + "\n\n"
    body += "## How to use it as a student\n\n" + '\n'.join(f"- {x}" for x in s['student']) + '\n\n'
    body += f"## How the site uses it\n\n{s['site']}\n\n"
    if fixes.get(s['id']):
        body += "## Fixes these pain points\n\n" + '\n'.join(f"- {lp(i)}" for i in fixes[s['id']]) + '\n\n'
    body += "Back to [[R00 Research Map]]\n"
    write(os.path.join(R, 'Solutions', name(s) + '.md'), body)

# ---------------- fun design ----------------
for f in FUN:
    body = fm(dict(id=f['id'], type='design', checked=CHECKED, tags=['fun-design']))
    body += f"# {f['title']}\n\n{f['body']}\n\nBack to [[R00 Research Map]]\n"
    write(os.path.join(R, 'Fun Design', name(f) + '.md'), body)

# ---------------- source log ----------------
body = fm(dict(id='R03', type='source-log', checked=CHECKED))
body += "# R03 Source Log\n\nEvery source read for the research brain, with what it contributed. FAA and research sources used in lessons live in [[02 Source Index]].\n\n"
body += "**Read with care:** forum threads are a handful of voices each, not surveys. Practice-app data (RS-11) comes from a small sample. Magazine summaries can contain errors (RS-10 states one density altitude fact backwards).\n\nBack to [[R00 Research Map]]\n\n"
for sid, title, url, kind, note in SOURCES:
    body += f"### {sid}\n- **Title:** {title}\n- **Type:** {kind}\n- **URL:** {url}\n- **What it contributed:** {note}\n- **Read:** {CHECKED}\n\n"
write(os.path.join(R, 'R03 Source Log.md'), body)

# ---------------- method ----------------
counts = collections.Counter(k for _, _, _, k, _ in SOURCES)
body = fm(dict(id='R02', type='method', checked=CHECKED))
body += f"""# R02 How this research was done

## What was read
**{len(SOURCES)} sources**, all logged in [[R03 Source Log]]:

""" + '\n'.join(f"- {k}: {v}" for k, v in sorted(counts.items(), key=lambda x: -x[1])) + """

## What couldn't be read, honestly
- **Reddit (r/flying, r/studentpilot) blocks automated reading**, so this research did not read Reddit threads directly. Pilot forums with the same kind of discussion (Pilots of America, Airline Pilot Central, Infinite Flight community) were read instead.
- Quora and a few forums also blocked access.
- Several magazine articles are partly paywalled; only the visible parts were used, and that's noted in the source log.

## How pain points were scored
- **Impact (1–5)** is a judgment: how much the problem blocks progress or causes quitting, times how often it comes up across sources.
- **Evidence** is *strong* when FAA data or a structured study supports it, or several independent sources agree; *moderate* when two or more sources agree; *anecdotal* for single accounts.
- The **FAA's frequently-missed ACS code reports** are the strongest evidence about the knowledge test. The FAA doesn't define a threshold for inclusion, and it lists only a few codes per report.

## Limits
Forum posters aren't a random sample of students: people who struggle, or who love to help, post more. Treat counts like "7 posts said X" as signals, not statistics.

Back to [[R00 Research Map]]
"""
write(os.path.join(R, 'R02 How this research was done.md'), body)

# ---------------- brief ----------------
top = sorted(PAINS, key=lambda p: (-p['impact'], p['id']))
body = fm(dict(id='R01', type='brief', checked=CHECKED))
body += f"""# R01 Research Brief: what gives student pilots the most trouble

## The five findings that matter most

1. **Most people who start never finish, and it's rarely because they can't learn.** 70–80% of student pilots never earn a certificate. The top reasons are cost, time and gaps between lessons, losing motivation, and instructor fit. Communication was the biggest difference between those who finished and those who quit ({src('RS-06')}, {src('RS-07')}, {src('RS-08')}, {src('RS-09')}).
2. **The written test is passed by most, but not mastered.** 90.3% pass, with an 82% average ({src('RS-04')}). Students say question-bank memorization gets you through, but "the oral does not translate" ({src('RS-12')}, {src('RS-13')}), and examiners dislike rote acronyms and app-only planning ({src('RS-23')}).
3. **FAA data names the hardest knowledge areas.** Pilotage and dead reckoning (86.8% missed), flight-instrument function and operation (77–81%), and emergency-descent airspeed limits (73%) ({src('RS-01')}, {src('RS-02')}, {src('RS-03')}).
4. **Students name the same hard topics, over and over.** Weather reports, airspace in 3D, VFR minimums, weight and balance, performance charts, VOR, radio calls, and landings ({src('RS-10')}, {src('RS-11')}, {src('RS-12')}, {src('RS-27')}).
5. **The fixes are known, but rarely packaged together:** spaced retrieval, worked examples that fade, simulations you can play with, interleaved "tell them apart" drills, scenario chains like the oral, and community. Most of them are cheap on a website.

## All pain points, ranked by impact

| # | Pain point | Area | Impact | Evidence |
|---|---|---|---|---|
""" + '\n'.join(f"| {p['id']} | {lp(p['id'])} | {p['area']} | {p['impact']} | {p['evidence']} |" for p in top) + f"""

## What "fun" should mean for this site

Games help learning a little and retention a bit more, but **they don't reliably raise motivation** ({src('RS-38')}). The fun that works comes from real decisions, simulations you can play with, curiosity, honest progress, and short repeated sessions. Not from points, streaks, story, or decoration. Full reasoning: [[F-01 Fun that helps vs fun that hurts]].

## What to build next

See [[R10 Website Feature Backlog]] for the next 5% steps, ordered by what the research says matters most.

Back to [[R00 Research Map]]
"""
write(os.path.join(R, 'R01 Research Brief.md'), body)

# ---------------- backlog ----------------
body = fm(dict(id='R10', type='backlog', checked=CHECKED))
body += f"""# R10 Website Feature Backlog

Each **5% step** adds **2 lessons** (40 lessons = 100%, so 2 lessons = 5%) plus **one interactive feature**, chosen by research impact. Every step must meet the definition of done in [[01 Milestones]].

## Proposed 5% steps (25% → 50%)

| Step | Lessons | Interactive feature | Pain points it targets | Why now |
|---|---|---|---|---|
| **→ 30%** | INS-03 Gyroscopic instruments and the magnetic compass; PERF-04 Weight and balance | **Instrument Playground** (break the pitot or static port, turn north, accelerate east) and **Load the Plane** (CG envelope) | {lp('P-12','Instruments')}, {lp('P-13','Charts')} | Instrument function is one of the FAA's most-missed areas; W&B is a top-3 'hardest' topic |
| **→ 35%** | AERO-04 Stability, left-turning tendencies, spins; PERF-03 Landing performance | **Myth or Fact?** misconception rounds; daily 5-minute **Preflight** warm-up | {lp('P-14','Misconceptions')}, {lp('P-18','Fear')} | The most-missed practice items are misconceptions |
| **→ 40%** | SYS-01 Engine, propeller, ignition, carb ice; SYS-02 Fuel, oil, electrical | **Emergency!** branching scenarios (rough engine → carb heat → decision) | {lp('P-12','Instruments')}, {lp('P-21','Limitation airspeeds')} | Systems knowledge is hardest for students before flying |
| **→ 45%** | REG-01 Certificates, medicals, privileges; REG-02 Currency, documents, logbooks | **Ramp Check** oral-exam simulator v1 | {lp('P-19','Oral exam')}, {lp('P-20','Acronyms')}, {lp('P-24','Medical')} | Oral practice is the gap memorization leaves |
| **→ 50%** | REG-03 Airworthiness; ADM-01 Decision-making | **Ground logbook** and endorsements; progress backup; search; ACS coverage page | {lp('P-22','Motivation')}, {lp('P-23','Time')} | Honest progress and data safety before more content |

## Bigger reordering to consider
FAA data says **pilotage and dead reckoning** is the single most-missed private pilot code ({src('RS-02')}). It's currently in Phase 4 (NAV-02). Moving NAV-02 and its **Wind Triangle** feature into Phase 2 would put the biggest knowledge-test risk earlier. It depends on NAV-01 (sectional chart) and INS-02, so NAV-01 would have to move too. This is your call.

## Later phases (from the catalogue in [[F-03 Game modes catalogue]])
- **Phase 3:** METAR of the Day, Airspace Elevator, Tower Lights, Radio Call Builder, weak-areas report by ACS code.
- **Phase 4:** Fly the Needle (VOR), Wind Triangle, Cross-Country Mission, timed practice exam, full oral-exam mode.

## Not doing (and why)
- **Streaks, points, public leaderboards:** see [[F-01 Fun that helps vs fun that hurts]].
- **3D cockpit graphics:** schematic beats realistic for learning ({src('RS-39')}), and it's expensive.
- **Question-bank memorization mode:** it's what students say fails them on the oral ({src('RS-13')}).

Back to [[R00 Research Map]]
"""
write(os.path.join(R, 'R10 Website Feature Backlog.md'), body)

# ---------------- resources ----------------
body = fm(dict(id='R11', type='resources', checked=CHECKED))
body += f"""# R11 Study resources: what students use and what they say

This is a neutral map of what students report using, not an endorsement. Forum opinions are from a handful of posters ({src('RS-12')}, {src('RS-13')}, {src('RS-14')}, {src('RS-15')}, {src('RS-16')}).

## Free, from the FAA (start here)
| Resource | What it's for |
|---|---|
| Pilot's Handbook of Aeronautical Knowledge (PHAK) | The core textbook for the knowledge test → [[02 Source Index#PHAK-FULL]] |
| Airplane Flying Handbook (AFH) | How maneuvers are flown and why |
| Airman Certification Standards (ACS) | Exactly what you're tested on → [[02 Source Index#ACS-6C]] |
| Aeronautical Information Manual (AIM) | Airport, radio, airspace, and weather procedures |
| aviationweather.gov | Real METARs and TAFs to practice decoding |

## Commercial courses students mention
| Course | What forum posters said |
|---|---|
| Sporty's | Most-mentioned; video plus practice tests and lifetime updates; one poster found it too shallow on its own |
| Gleim / ASA | Books and practice tests; used for section-by-section study |
| King Schools | Video course; free practice test |
| Sheppard Air | Effective for passing by memorizing the question pool; criticized for not preparing you for the oral; some pair it with Gleim or the books |
| Rod Machado's handbook | Recommended for hard concepts |

**Consensus:** any reputable course works. Pick one, finish it, and use the FAA books for depth.

## Free tools
- **LiveATC:** listen to real ATC and practice responding ({src('RS-26')}).
- **SkyVector:** online sectional charts for airspace practice ({src('RS-10')}).
- **Desktop flight simulators:** useful for seeing instruments respond, not for learning to fly ({src('RS-37')}).

## Paying for training
Scholarships exist: EAA's Ray Scholarship program reports 80% completion; AOPA awarded over $2.2 million in 2025 ({src('RS-09')}).

Back to [[R00 Research Map]]
"""
write(os.path.join(R, 'R11 Study Resources.md'), body)

# ---------------- glossary ----------------
body = fm(dict(id='GLOSSARY', type='reference', checked=CHECKED))
body += "# Glossary\n\nPlain-language definitions of the terms and acronyms you'll meet in ground school. Where a concept note exists, the term links to it. For official definitions, see 14 CFR 1.1 and the PHAK glossary.\n\nBack to [[R00 Research Map]] · [[Mnemonics and memory aids]]\n\n"
letter = None
for term, d, link in sorted(GLOSSARY, key=lambda x: x[0].lower()):
    L = term[0].upper()
    if L != letter:
        body += f"\n## {L}\n\n"; letter = L
    t = f"[[{link}|{term}]]" if link else term
    body += f"- **{t}**: {d}\n"
write(os.path.join(REF, 'Glossary.md'), body)

# ---------------- mnemonics ----------------
body = fm(dict(id='MNEMONICS', type='reference', checked=CHECKED))
body += """# Mnemonics and memory aids

Memory aids help you **retrieve** a list. They don't help you **apply** it. Examiners specifically dislike rote acronyms without understanding ([[R03 Source Log#RS-23|RS-23]]). So each aid below comes with the rule behind it and a question to apply it.

Back to [[R00 Research Map]] · [[Glossary]]

## Required equipment for VFR day: TOMATO FLAMES
*Source: 14 CFR 91.205(b) → [[02 Source Index#CFR-91.205]]*

| Letter | Item |
|---|---|
| T | Tachometer for each engine |
| O | Oil pressure gauge (for engines with a pressure system) |
| M | Manifold pressure gauge (for each altitude engine) |
| A | Altimeter |
| T | Temperature gauge (for each liquid-cooled engine) |
| O | Oil temperature gauge (for each air-cooled engine) |
| F | Fuel quantity gauge for each tank |
| L | Landing gear position indicator (if retractable) |
| A | Anticollision lights (for small airplanes certificated after March 11, 1996) |
| M | Magnetic direction indicator (compass) |
| E | Emergency locator transmitter (if required by 91.207) |
| S | Safety belts (and shoulder harnesses, per 91.205(b)(13)–(14)) |

Plus the **airspeed indicator**, which the acronym leaves out but 91.205(b)(1) requires. *Apply it:* "The tachometer is broken. Can you fly VFR today?"

## Additional for VFR night: FLAPS
*Source: 14 CFR 91.205(c)*

| Letter | Item |
|---|---|
| F | Fuses: one spare set, or three of each kind, accessible in flight |
| L | Landing light (if operated for hire) |
| A | Anticollision light system |
| P | Position lights |
| S | Source of electrical power adequate for all installed equipment |

## Personal fitness: IMSAFE
*Source: PHAK p. 2-8 → [[02 Source Index#PHAK-2]]*

**I**llness · **M**edication · **S**tress · **A**lcohol · **F**atigue · **E**motion. *Apply it:* "You slept four hours and had a fight with your boss. Go?"

## Risk factors: PAVE
*Source: PHAK p. 2-8*

**P**ilot-in-command · **A**ircraft · en**V**ironment · **E**xternal pressures.

## Risk management process: 3P
*Source: PHAK p. 2-15*

**Perceive** the hazards (using PAVE) → **Process** their impact (CARE) → **Perform** the best action (TEAM).

## Decision process: DECIDE
*Source: PHAK p. 2-18*

**D**etect the problem · **E**stimate the need to react · **C**hoose a course of action · **I**dentify solutions · **D**o the necessary actions · **E**valuate the effect.

## Hazardous attitudes and antidotes
*Source: PHAK p. 2-5*

| Attitude | Sounds like | Antidote |
|---|---|---|
| Anti-authority | "Don't tell me." | "Follow the rules. They are usually right." |
| Impulsivity | "Do it quickly." | "Not so fast. Think first." |
| Invulnerability | "It won't happen to me." | "It could happen to me." |
| Macho | "I can do it." | "Taking chances is foolish." |
| Resignation | "What's the use?" | "I'm not helpless. I can make a difference." |

## Magnetic compass errors: ANDS and UNOS
*Source: PHAK pp. 8-24 to 8-27 → [[02 Source Index#PHAK-8]]*

- **ANDS** (in the PHAK): on an east or west heading, **A**ccelerate → compass shows a turn toward **N**orth; **D**ecelerate → toward **S**outh.
- **UNOS** (common memory aid, not in the PHAK, but it matches PHAK 8-26): when turning by compass, **U**ndershoot **N**orth (roll out before reaching a northerly heading), **O**vershoot **S**outh (let the compass pass a southerly heading).
- PHAK rule of thumb for the undershoot: about 15° plus half your latitude.
- **Variation** (true vs magnetic north) doesn't change with heading; **deviation** (the airplane's own magnetic fields) does. The **agonic line** has zero variation.

## Altimeter: "High to low, look out below"
*Source: PHAK p. 8-4.* Flying from high to low pressure (or hot to cold air) without correcting, you're **lower** than the altimeter shows. → [[Altimeter errors]]

## Tower light gun signals
*Source: AIM 4-3-13 → [[02 Source Index#AIM-4-3-13]]*

| Signal | On the ground | In flight |
|---|---|---|
| Steady green | Cleared for takeoff | Cleared to land |
| Flashing green | Cleared to taxi | Return for landing (steady green to follow) |
| Steady red | Stop | Give way to other aircraft and continue circling |
| Flashing red | Taxi clear of the runway in use | Airport unsafe, do not land |
| Flashing white | Return to starting point on airport | Not applicable |
| Alternating red and green | Exercise extreme caution | Exercise extreme caution |

The most-missed pair in practice data: **steady red = stop; flashing red (on the ground) = taxi clear of the runway** ([[R03 Source Log#RS-11|RS-11]]).

## Preflight information: NWKRAFT
*Source: 14 CFR 91.103 → [[02 Source Index#CFR-91.103]]*

**N**OTAMs (part of "all available information") · **W**eather reports and forecasts · **K**nown traffic delays from ATC · **R**unway lengths · **A**lternatives if the flight can't be completed · **F**uel requirements · **T**akeoff and landing distance data.

Weather, fuel, alternatives, and delays are required for IFR flights and flights not in the vicinity of an airport (91.103(a)); runway lengths and takeoff and landing distances are required for **every** flight (91.103(b)). → [[Preflight action for runways]]
"""
write(os.path.join(REF, 'Mnemonics and memory aids.md'), body)

# ---------------- bases ----------------
write(os.path.join(R, 'Pain Points.base'), """filters:
  and:
    - file.inFolder("Ground School/Research/Pain Points")
views:
  - type: table
    name: By impact
    order:
      - file.name
      - note.impact
      - note.area
      - note.evidence
      - note.site_status
  - type: table
    name: By area
    groupBy:
      property: note.area
      direction: ASC
    order:
      - file.name
      - note.impact
      - note.evidence
""")
write(os.path.join(R, 'Solutions.base'), """filters:
  and:
    - file.inFolder("Ground School/Research/Solutions")
views:
  - type: table
    name: All solutions
    order:
      - file.name
      - note.strength
      - note.fixes
""")

# ---------------- map ----------------
body = fm(dict(id='R00', type='map', checked=CHECKED))
body += f"""# R00 Research Map

The research brain behind the website: what gives student pilots trouble, what fixes it, and how to make learning fun without making it shallow.

**Start with:** [[R01 Research Brief]]

## Notes
- [[R01 Research Brief]]: the findings in one page
- [[R02 How this research was done]]: method, limits, and what couldn't be read
- [[R03 Source Log]]: all {len(SOURCES)} sources
- [[R10 Website Feature Backlog]]: the next 5% steps
- [[R11 Study Resources]]: books, courses, and tools students use

## Pain points ({len(PAINS)})
Open `Pain Points.base` in this folder for a sortable table by impact or area.

""" + '\n'.join(f"- {lp(p['id'])} (impact {p['impact']})" for p in top) + f"""

## Solutions ({len(SOLS)})
""" + '\n'.join(f"- {ls(s['id'])} ({s['strength']})" for s in SOLS) + f"""

## Fun design ({len(FUN)})
""" + '\n'.join(f"- [[{name(f)}]]" for f in FUN) + """

## Reference
- [[Glossary]]: plain-language definitions
- [[Mnemonics and memory aids]]: memory aids paired with the rules behind them

## How it connects to the curriculum
- Curriculum: [[00 Curriculum Map]] · Learning science: [[03 Learning Design]] · FAA sources: [[02 Source Index]]
"""
write(os.path.join(R, 'R00 Research Map.md'), body)

# ---------------- link check & write ----------------
vault_names = set()
for dp, _, fs in os.walk(ROOT):
    for f in fs:
        if f.endswith('.md'): vault_names.add(f[:-3])
vault_names |= {os.path.basename(p)[:-3] for p in written if p.endswith('.md')}
vault_names |= {'Flight Log', '00 Start Here', 'Written Test Study Plan', 'PPL Overview', 'Costs Tracker', 'Questions for CFI', 'Website Plan', 'Content Ideas'}
headings = {}
src_index = open(os.path.join(ROOT, '02 Source Index.md')).read()
headings['02 Source Index'] = set(re.findall(r'^### (.+)$', src_index, re.M))
headings['R03 Source Log'] = {s[0] for s in SOURCES}
bad = []
for path, text in written.items():
    for m in re.finditer(r'\[\[([^\]|#]+)(#[^\]|\\]+)?(?:\\?\|[^\]]+)?\]\]', text):
        target, anchor = m.group(1).strip(), (m.group(2) or '')[1:]
        if target not in vault_names: bad.append(f"{os.path.basename(path)} → [[{target}]]")
        elif anchor and target in headings and anchor not in headings[target]: bad.append(f"{os.path.basename(path)} → [[{target}#{anchor}]]")
for path in written:
    if re.search(r'[:*?"<>|#^\[\]]', os.path.basename(path)): bad.append(f"illegal character in file name: {os.path.basename(path)}")
for path, text in written.items():
    with open(path, 'w') as fh: fh.write(text)
print(f"wrote {len(written)} files")
if bad:
    print('BROKEN LINKS:'); [print(' ', b) for b in sorted(set(bad))]; sys.exit(1)
print('all links resolve')
