FUN = [
dict(id="F-01", title="Fun that helps vs fun that hurts",
 body="""The honest finding first: **making learning game-like doesn't automatically make people more motivated.** In a meta-analysis of serious games, games beat conventional instruction for learning (d = 0.29) and retention (d = 0.36), but they were **not** significantly more motivating (d = 0.26, not significant) ([[R03 Source Log#RS-38|RS-38]]). Gamification's effect on test performance is small and stable, but its effects on motivation weren't robust in rigorous studies (Sailer & Homner 2020, in [[03 Learning Design]]).

So "fun" has to come from the right places.

## Fun that helps learning
| Source of fun | Why it works | Evidence |
|---|---|---|
| **Real decisions with consequences** | You care about the outcome, and the decision *is* the skill being tested | Scenario-based ACS; [[R03 Source Log#RS-24\\|RS-24]] |
| **Playing with a simulation** | Curiosity plus instant feedback; large learning effects | g = 0.85 ([[R03 Source Log#RS-40\\|RS-40]]) |
| **Curiosity gaps** (a question before the answer) | Curious minds remember the answer better | 45.9% vs 28.1% recall a day later ([[R03 Source Log#RS-41\\|RS-41]]) |
| **Visible, honest mastery** (progress graphs, earned badges) | Raises felt competence | [[R03 Source Log#RS-44\\|RS-44]] |
| **Short sessions, many times** | Multi-session games work; single sessions don't | g = 0.44 vs 0.08 ([[R03 Source Log#RS-39\\|RS-39]]) |
| **Doing it with someone** | Group play boosts game learning; community keeps students in training | [[R03 Source Log#RS-38\\|RS-38]], [[R03 Source Log#RS-06\\|RS-06]] |

## Fun that hurts (or just doesn't help)
| Trap | Why to avoid it |
|---|---|
| Points and streaks for clicking | Rewards activity, not learning; external pressure isn't linked to persistence and goes with lower well-being ([[R03 Source Log#RS-43\\|RS-43]]) |
| Public leaderboards | Can raise felt competence for the top few ([[R03 Source Log#RS-44\\|RS-44]]) but shame everyone else; no robust motivation effect |
| Heavy story, cutscenes, realistic 3D | Schematic games beat realistic ones; little or no story beat medium story depth ([[R03 Source Log#RS-39\\|RS-39]]) |
| Fun facts and decoration | Seductive details reduce learning (Rey 2012, in [[03 Learning Design]]) |
| Making it easy so it feels good | Feeling fluent isn't learning (Soderstrom & Bjork 2015; Deslauriers 2019) |

## The design rule
**The fun is the flying.** Every playful element should be a pilot decision, a system you can poke, or honest evidence that you're getting better. If a feature would be just as fun with the aviation removed, it's decoration."""),
dict(id="F-02", title="The core loop of decide, see, and learn why",
 body="""Every interactive piece of the site follows the same loop:

1. **A situation** a real pilot faces (hot day, short runway, needle frozen, ATC call).
2. **You commit** to a decision or prediction.
3. **The system shows the consequence**: the takeoff roll, the instrument's behavior, the airspace you'd bust.
4. **The explanation**, especially of the tempting wrong choice.
5. **It comes back later**, a little different, until you get it confidently.

This merges prequestions and curiosity ([[R03 Source Log#RS-41|RS-41]], [[S-20 Try it before you're taught]]), simulation ([[S-07 Interactive simulations you can break]]), confronting misconceptions ([[S-15 Confront the misconception]]), and spaced retrieval ([[S-01 Spaced retrieval practice]]).

It's already the structure of every Phase 1 lesson. The next step is making step 3 *visible* with interactive models instead of text."""),
dict(id="F-03", title="Game modes catalogue",
 body="""Ideas for playful modes. Each fixes a researched pain point, and each passes the rule in [[F-01 Fun that helps vs fun that hurts]]: it's a decision, a simulation, or honest mastery, with no decoration.

| Mode | What you do | Fixes | Phase |
|---|---|---|---|
| **Instrument Playground** | Block the pitot or static port, turn toward north, accelerate east, set the wrong altimeter setting; watch every instrument react, predicting first | [[P-12 How flight instruments work]] | Next 5% |
| **Load the Plane** | Drag passengers, bags, and fuel; the CG dot moves on the envelope; take off or get a warning | [[P-13 Performance and weight-and-balance charts]] | Next 5% |
| **Hot Day Planner** | Slide temperature, altitude, and wind; watch density altitude and the takeoff roll change on a runway drawing | [[P-13 Performance and weight-and-balance charts]] | 2 |
| **Myth or Fact?** | Fast rounds on the top misconceptions (what turns the airplane, forward CG, washout) | [[P-14 Aerodynamics misconceptions]] | 2 |
| **Ramp Check** | An examiner walks up; answer a branching chain of questions about you, the airplane, and the flight | [[P-19 The oral exam is about applying rules]] | 2 (v1), 4 (full) |
| **METAR of the Day** | One real weather report each day: decode it, then decide go or no-go | [[P-06 Weather reports read like a foreign language]] | 3 |
| **Airspace Elevator** | Click a chart point, slide altitude, see the airspace and what you need to enter it | [[P-08 Airspace is 3D but charts are 2D]] | 3 |
| **Tower Lights** | The tower flashes a light; you're on the ground or in the air; what do you do? | [[P-16 Light gun signals and airport rules]] | 3 |
| **Radio Call Builder** | Build the call from blocks, then hear a model and repeat it | [[P-15 Radio calls and mic fright]] | 3 |
| **Fly the Needle** | Drag the airplane around a VOR; watch the CDI and TO/FROM flag | [[P-11 VOR orientation is confusing]] | 4 |
| **Wind Triangle** | Drag wind and course; see the heading you need and your groundspeed | [[P-10 Navigation math (pilotage, dead reckoning, E6B)]] | 4 |
| **Cross-Country Mission** | Plan a real trip end to end: route, weather, performance, weight, go/no-go | All | 4 |

Visual style for all of them: **schematic, not realistic** ([[R03 Source Log#RS-39|RS-39]]). Clean diagrams, not 3D cockpits."""),
dict(id="F-04", title="Honest progress with a pilot logbook",
 body="""Pilots already have a beloved progress system: the **logbook**. The site's progress should feel like that, and stay honest.

- **Ground logbook:** each study session logged with date, lessons, and concepts demonstrated, like flight entries.
- **Endorsements:** earned for real milestones only: "Phase 1 demonstrated", "All weather concepts demonstrated", "Practice written passed at 85%+". These are badges, which raise felt competence ([[R03 Source Log#RS-44|RS-44]]), but only for real mastery.
- **Checkride-readiness gauge:** shaped like an instrument, driven by *Demonstrated* concepts mapped to ACS codes, never by time spent.
- **No streaks that punish.** Missing a day costs nothing. Spaced review already tells you what's due.

Why: competence feedback helps; external pressure hurts well-being and doesn't improve persistence ([[R03 Source Log#RS-43|RS-43]]). The motivation we want is "I can see I'm becoming a pilot," the kind of personally valued motivation that predicts persistence."""),
dict(id="F-05", title="Sessions, rhythm, and friction",
 body="""- **5-minute 'preflight' warm-up**: three mixed review questions plus one METAR, to open the app on a busy day. Games work over multiple sessions, not one ([[R03 Source Log#RS-39|RS-39]]).
- **No dead ends**: every screen offers the next useful action (review, next lesson, try again).
- **Fast feedback**: answer → consequence → explanation in under a second.
- **Respect the student's time**: show minutes per lesson, resume exactly, skip what you know ([[03 Learning Design]] decision 4).
- **Celebrate real moments**: the first concept demonstrated, a lesson finished, a review session cleared, with a short, satisfying animation and no confetti spam."""),
]
