---
id: AERO-03
title: Load factor and turning flight
module: Aerodynamics
phase: 1
order: 8
minutes: 13
prerequisites: [AERO-02]
concepts: [load-factor, accelerated-stall, maneuvering-speed]
acs: [PA.V.A.K2c, PA.V.A.K2d, PA.VII.B.R5]
checked: 2026-12-01
decision: "Circling a friend's house at 65 knots, you steepen to 60° of bank. Your airplane stalls at 48 knots in level flight. Are you safe?"
---

# Load factor and turning flight

## The decision

> [!decision] Circling the house
> You're showing a friend their house from the air, circling low at **65 knots**. To stay over it, you steepen the bank to **60°** and pull back to hold altitude. Your airplane's handbook says it stalls at **48 knots** in level flight. Are you safe?

## What you'll be able to do

- **Explain** load factor, why it rises in a turn, and what that does to stall speed.
- **Decide** whether a bank angle and airspeed combination leaves you a safe margin above the stall.
- **Practice with your instructor:** steep turns, feeling the extra G and the back pressure needed, and recognizing an accelerated stall's warning signs.

## Predict

```quiz
id: AERO-03-P
kind: predict
concept: load-factor
prompt: "In a level 60° banked turn, the wings carry about:"
choices:
  a: "2 times the airplane's weight"
  b: "1.5 times the airplane's weight"
  c: "6 times the airplane's weight"
answer: a
why:
  a: "Correct. At 60° of bank in a coordinated level turn, the load factor is 2 G (PHAK 5-34)."
  b: "1.5 G is about 48° of bank. At 60° it's 2 G."
  c: "Nearly 6 G happens around 80° of bank, far beyond what you'll fly."
```

## 1. Why turning loads the wing

To turn, you bank, and the lift tilts with the wings. Part of the lift now pulls you sideways into the turn, which is what turns you. Only the vertical part still holds the airplane up.

To stay level, the vertical part still has to equal the weight. So the **total** lift has to increase. The ratio of lift to weight is the **load factor**, measured in G:

**Load factor = 1 ÷ cos(bank angle)** (coordinated, level turn)

| Bank | Load factor |
|---|---|
| 0° | 1.0 G |
| 30° | 1.15 G |
| 45° | 1.41 G |
| 60° | 2.0 G |
| 70° | 2.9 G |

![[load-factor.svg]]

Notice the curve. Load factor barely changes in gentle banks, then climbs steeply beyond about **45°–50°** (PHAK 5-34).

```quiz
id: AERO-03-Q1
kind: check
concept: load-factor
prompt: "The load factor in a coordinated level turn at 45° of bank is about:"
choices:
  a: "1.4 G"
  b: "1.0 G"
  c: "4.5 G"
answer: a
why:
  a: "Correct. 1 ÷ cos 45° ≈ 1 ÷ 0.707 ≈ 1.41."
  b: "1.0 G is straight-and-level. Any level turn needs more than 1 G."
  c: "This reads the bank angle as if it were G. The relationship is 1 ÷ cos(bank), not proportional to bank."
```

## 2. Stall speed rises with the square root of load factor

Higher load factor means more lift is needed. At a given airspeed, more lift means a higher angle of attack, so you reach the critical angle at a **higher airspeed**. The PHAK puts it as: stall speed increases **in proportion to the square root of the load factor** (PHAK 5-34 to 5-35).

**Stall speed in a turn = level stall speed × √(load factor)**

At 60° of bank, the load factor is 2, and √2 ≈ 1.41. So the stall speed is about **41% higher** (AFH 5-9).

A stall at more than 1 G is called an **accelerated stall** (AFH 5-19). It can happen at an airspeed that looks perfectly safe on the dial, and it's often more abrupt than the gentle stalls you practice.

```quiz
id: AERO-03-Q2
kind: check
concept: accelerated-stall
prompt: "Your airplane stalls at 50 knots in level flight. In a level 60° banked turn, it stalls at about:"
choices:
  a: "71 knots"
  b: "100 knots"
  c: "50 knots"
answer: a
why:
  a: "Correct. Load factor is 2 at 60°. √2 ≈ 1.41. 50 × 1.41 ≈ 71 knots."
  b: "This multiplies by the load factor itself (×2). Stall speed goes up with the **square root** of load factor."
  c: "Stall speed isn't fixed. It rises with load factor."
```

## 3. Structural limits and maneuvering speed

Airplanes are designed for a maximum load factor. Under the certification categories, a **normal** category airplane is designed for **+3.8 G and −1.52 G**, and a **utility** category airplane for **+4.4 G and −1.76 G** (PHAK 5-34). Your handbook tells you which applies.

This is where maneuvering speed (V<sub>A</sub>, from [[INS-02 Airspeed markings and V-speeds]]) comes in. At or below V<sub>A</sub> **for your current weight**, a single full pitch-up input will normally **stall the wing before the load reaches the design limit**. The stall acts like a fuse. Above V<sub>A</sub>, the wing can make enough lift to overstress the structure before it stalls.

The fuse has limits. It covers one full input on one axis, in smooth air (PHAK 5-35). It doesn't protect against repeated or combined full inputs, and the PHAK warns that strong gusts can exceed load limits at any speed (PHAK 5-37). Slowing down still reduces the loads, which is why you slow to V<sub>A</sub> or your handbook's turbulence speed in rough air.

```quiz
id: AERO-03-Q3
kind: check
concept: maneuvering-speed
prompt: "Why does slowing to VA help in severe turbulence?"
choices:
  a: "It reduces gust loads, and the wing will normally stall before a sharp gust or single full pitch input can push it past the design limit load"
  b: "VA is the speed with the smoothest ride"
  c: "Below VA the airplane can't stall"
answer: a
why:
  a: "Correct. At or below VA for your weight, the wing usually runs out of lift (stalls) before the load gets high enough to damage the structure. It isn't absolute: the PHAK warns that strong gusts can exceed limits at any speed, and VA doesn't cover combined or repeated full inputs."
  b: "Ride comfort isn't what defines VA. It's about protecting the structure."
  c: "It's the opposite. Below VA, the wing can still stall, and that stall is what normally protects the structure."
```

## Worked example

> [!example] Stall speeds in turns for the fictional trainer
> **Given:** level-flight stall speed (clean) = 48 knots.
>
> **45° of bank.** Load factor = 1 ÷ cos 45° ≈ 1.41. √1.41 ≈ 1.19. Stall speed ≈ 48 × 1.19 ≈ **57 knots**.
>
> **60° of bank.** Load factor = 2.0. √2 ≈ 1.41. Stall speed ≈ 48 × 1.41 ≈ **68 knots**.
>
> **Interpretation.** At 45°, you've lost about 9 knots of margin compared with level flight. At 60°, you've lost about 20.

## Your turn

Same airplane: 48-knot level stall speed. This time, a **30°** bank.

**Already done:** load factor = 1 ÷ cos 30° ≈ **1.15**.

```quiz
id: AERO-03-T1
kind: practice
concept: accelerated-stall
prompt: "What is the stall speed in a level 30° banked turn?"
choices:
  a: "About 52 knots"
  b: "About 55 knots"
  c: "About 48 knots"
answer: a
why:
  a: "Correct. √1.15 ≈ 1.07. 48 × 1.07 ≈ 52 knots. A normal 30° bank costs you only about 4 knots of margin."
  b: "This multiplies by 1.15 directly. Take the square root first: √1.15 ≈ 1.07."
  c: "Any level turn raises the stall speed, even a gentle one."
```

## Scenario

Back to circling the house: **65 knots**, **60° of bank**, pulling to hold altitude, **48-knot** level stall speed, and you're low.

```quiz
id: AERO-03-S1
kind: scenario
concept: accelerated-stall
prompt: "What's going on, and what should you do?"
choices:
  a: "At 60°, the stall speed is about 68 knots, which is above your 65 knots. Shallow the bank and release back pressure right away."
  b: "You're fine. 65 knots is well above the 48-knot stall speed."
  c: "Add more back pressure to tighten the turn and get it over with"
answer: a
why:
  a: "Correct. 48 × √2 ≈ 68 knots. At 65 knots you're below the accelerated stall speed, so a stall is imminent if it hasn't already started. Reducing bank lowers the load factor, and easing the back pressure lowers the angle of attack. Low altitude leaves no room to recover from a stall or spin."
  b: "48 knots is the stall speed at 1 G. At 2 G it's about 68 knots."
  c: "More back pressure means more load factor and a higher angle of attack. This is how accelerated stalls and spins start close to the ground."
```

## Legal, guidance, or rule of thumb?

> [!legal] Legal requirements in this lesson
> Your airplane's load-factor limits and maneuvering speed are operating limitations in its approved flight manual or handbook, and you must comply with them (14 CFR 91.9(a)).

> [!guidance] FAA guidance in this lesson
> Load factor vs. bank, the square-root rule for stall speed, the category load limits, and VA come from PHAK chapter 5. Accelerated stalls and the +41% at 60° come from AFH chapter 5.

> [!thumb] Rules of thumb in this lesson
> **"60° doubles the G and adds about 40% to the stall speed."** It's an easy number to remember, and it comes straight from the math above.

## Before you go

- **Load factor = 1 ÷ cos(bank).** 30° ≈ 1.15 G, 45° ≈ 1.41 G, 60° = 2 G.
- **Stall speed × √(load factor).** At 60°, stall speed rises about 41%.
- An **accelerated stall** can happen at an airspeed that looks safe.
- **Normal category:** +3.8 / −1.52 G. **At or below VA for your weight**, a single full pitch input normally stalls the wing before it's overstressed. It's not a guarantee against gusts or combined inputs.
- **Steep and slow near the ground is the dangerous combination.**

Next: [[PERF-01 Reading takeoff performance data]]

## Sources

- [[02 Source Index#PHAK-5|PHAK ch. 5]], pp. 5-33 to 5-37 — load factor definition; 2 G at 60°; square-root rule; category limits; VA and its limits; rough air. Checked 2026-12-01.
- [[02 Source Index#AFH-5|AFH ch. 5]], pp. 5-9, 5-19 — stall speed about 41% higher at 60°; accelerated stalls; VA. Checked 2026-12-01.
- [[02 Source Index#CFR-91.9|14 CFR 91.9(a)]] — operating limitations. Checked 2026-12-01.
