---
id: ATM-02
title: Pressure altitude and density altitude
module: Atmosphere and instruments
phase: 1
order: 3
minutes: 14
prerequisites: [ATM-01]
concepts: [pressure-altitude, density-altitude]
acs: [PA.I.F.K2a, PA.IV.A.K1, PA.VII.B.R6]
checked: 2026-12-01
decision: "Field elevation 5,000 ft, 30 °C, altimeter 29.82. Your airplane will perform as if it's at what altitude?"
---

# Pressure altitude and density altitude

## The decision

> [!decision] Where does your airplane think it is?
> You're at an airport with a field elevation of **5,000 feet**. It's **30 °C** and the altimeter setting is **29.82**. Your airplane's engine, propeller, and wing won't perform like they're at 5,000 feet. They'll perform as if they're higher. How much higher, and does it matter for today's takeoff?

## What you'll be able to do

- **Explain** pressure altitude and density altitude, and why density altitude is the one your airplane feels.
- **Decide** whether today's density altitude will noticeably reduce takeoff and climb performance, using a weather report and a quick calculation.
- **Practice with your instructor:** your airplane's procedure for leaning the mixture before a high-density-altitude takeoff, as its handbook specifies.

## Predict

```quiz
id: ATM-02-P
kind: predict
concept: density-altitude
prompt: "A sea-level airport on a 35 °C afternoon. As far as your airplane's performance is concerned, it's at about:"
choices:
  a: "Sea level, because field elevation is what counts"
  b: "Around 2,000 feet or more"
  c: "Below sea level, because warm air rises"
answer: b
why:
  a: "Field elevation is where the runway is. Performance depends on how dense the air is, and hot air is thin."
  b: "Correct. At 20 °C above standard, density altitude is roughly 2,300 to 2,400 feet, even though the runway is at sea level."
  c: "Warm air is less dense, which acts like being higher, not lower."
```

## 1. Pressure altitude

**Pressure altitude** is your altitude on the standard pressure scale: the height above the level where the pressure is 29.92 inHg. It's what your altimeter reads if you set **29.92** in the altimeter-setting window.

You can also estimate it from the field elevation and the altimeter setting in a weather report:

**Pressure altitude ≈ field elevation + (29.92 − altimeter setting) × 1,000**

If the altimeter setting is **lower** than 29.92, pressure is lower than standard, which is like being higher, so pressure altitude is **above** field elevation. If the setting is higher than 29.92, pressure altitude is below field elevation.

The "× 1,000" is an approximation. The FAA's correction table in the PHAK gives slightly smaller corrections (for example, +205 feet for a 29.70 setting at sea level, versus +220 with the shortcut). The shortcut is close enough for planning. Use the chart or your E6B flight computer when you need precision.

```quiz
id: ATM-02-Q1
kind: check
concept: pressure-altitude
prompt: "Field elevation is 2,000 feet and the altimeter setting is 29.72. Pressure altitude is about:"
choices:
  a: "1,800 feet"
  b: "2,200 feet"
  c: "2,020 feet"
answer: b
why:
  a: "This subtracts the correction. A setting below 29.92 means lower-than-standard pressure, which puts you higher on the standard scale, so add."
  b: "Correct. 29.92 − 29.72 = 0.20; 0.20 × 1,000 = 200; 2,000 + 200 = 2,200 feet."
  c: "This uses 100 feet per inch. The conversion is about 1,000 feet per inch of mercury."
```

## 2. Density altitude

**Density altitude** is pressure altitude corrected for non-standard temperature. Put another way, it's the altitude in the standard atmosphere where the air would be as dense as it is right now. It's the altitude your airplane *performs* at.

Two steps:

1. Find the **standard temperature** at your pressure altitude: 15 − 2 × (pressure altitude in thousands of feet).
2. **Density altitude ≈ pressure altitude + 120 × (actual temp − standard temp)**, temperatures in °C.

The 120-feet-per-degree figure is a widely used rule of thumb. It isn't in the PHAK. Compared with an exact calculation, it comes out a little high: by about 25 to 230 feet in this course's examples, and more the hotter it is. That errs on the safe side. Your airplane's handbook, a density altitude chart, or an E6B gives the precise number.

```quiz
id: ATM-02-Q2
kind: check
concept: density-altitude
prompt: "Pressure altitude is 4,000 feet and the temperature is 30 °C. Using the rule of thumb, density altitude is about:"
choices:
  a: "4,000 feet"
  b: "6,800 feet"
  c: "5,800 feet"
answer: b
why:
  a: "That's just the pressure altitude. It ignores the fact that 30 °C is much warmer than standard."
  b: "Correct. Standard temperature at 4,000 feet is 15 − 8 = 7 °C. 30 − 7 = 23 °C above standard. 23 × 120 = 2,760. 4,000 + 2,760 ≈ 6,800 feet."
  c: "This compares 30 °C with the sea-level standard of 15 °C. Use the standard temperature at your pressure altitude (7 °C at 4,000 feet)."
```

## 3. What high density altitude does to your airplane

In thin air, three things suffer at once (PHAK 11-2):

- **The engine** makes less power, because it takes in less air. (This applies to normally aspirated engines, which most trainers have.)
- **The propeller** makes less thrust, because it has less air to push.
- **The wing** needs more true airspeed to make the same lift.

Here's a subtle but important point. Your airspeed indicator measures the push of the air, not your speed through it. So you lift off at the **same indicated airspeed** as at sea level, but your **true airspeed is higher**, and so is your speed over the ground (PHAK 11-16). A higher groundspeed at liftoff, with less power to accelerate, means a longer takeoff roll. Once airborne, you climb more slowly.

The effect is big. The FAA's density altitude pamphlet gives an example: at 6,000 feet pressure altitude and 100 °F, a typical light airplane's takeoff distance increases by about **230%** and its climb rate drops by about **76%**.

Humidity adds a bit more. The pamphlet says that on a humid day it's wise to add **10%** to your computed takeoff distance and expect a lower climb rate.

```quiz
id: ATM-02-Q3
kind: check
concept: density-altitude
prompt: "On a high-density-altitude day, how does your liftoff speed compare with a sea-level standard day?"
choices:
  a: "About the same indicated airspeed, but a higher true airspeed and groundspeed"
  b: "A higher indicated airspeed is needed, because the air is thin"
  c: "A lower indicated airspeed, because the airplane is lighter in thin air"
answer: a
why:
  a: "Correct. The airspeed indicator responds to air pressure, the same thing the wing does, so the indicated speed for liftoff stays the same. You're moving faster through the air and over the ground, which is why the roll gets longer."
  b: "You fly the same indicated speeds. The thin air shows up as a higher true airspeed and groundspeed, not a higher number on the dial."
  c: "The airplane's weight doesn't change with altitude, and the indicated liftoff speed stays about the same."
```

## Worked example

> [!example] The decision from the top of the lesson
> **Given:** field elevation 5,000 ft, altimeter setting 29.82, temperature 30 °C.
>
> **Step 1, pressure altitude.** 29.92 − 29.82 = 0.10 inHg. 0.10 × 1,000 = 100 ft. The setting is below 29.92, so add: **5,100 ft**.
>
> **Step 2, standard temperature at 5,100 ft.** 15 − 2 × 5.1 = **4.8 °C**.
>
> **Step 3, how far from standard.** 30 − 4.8 = **25.2 °C** above standard.
>
> **Step 4, density altitude.** 25.2 × 120 ≈ 3,024 ft. 5,100 + 3,024 ≈ **8,100 ft**.
>
> **Interpretation.** The runway is at 5,000 feet, but the airplane will perform as if it's above 8,000 feet. An exact calculation gives about 7,900 feet, so the rule of thumb is about 200 feet high, on the safe side. Either way, expect a much longer takeoff roll and a weak climb. The next step is to look up the actual distance in your airplane's performance chart ([[PERF-01 Reading takeoff performance data]]).

## Your turn

You'll use this exact airport again in [[PERF-02 The takeoff decision]].

**Given:** field elevation 3,500 ft, altimeter setting 30.02, temperature 28 °C.
**Already done:** pressure altitude = 3,500 + (29.92 − 30.02) × 1,000 = **3,400 ft**.

Finish the calculation.

```quiz
id: ATM-02-T1
kind: practice
concept: density-altitude
prompt: "What is the density altitude, using the rule of thumb?"
choices:
  a: "About 5,800 feet"
  b: "About 3,400 feet"
  c: "About 5,000 feet"
answer: a
why:
  a: "Correct. Standard temp at 3,400 ft is 15 − 6.8 = 8.2 °C. 28 − 8.2 = 19.8 °C above standard. 19.8 × 120 ≈ 2,376. 3,400 + 2,376 ≈ 5,800 feet."
  b: "That's the pressure altitude. You still need to correct for the temperature being far above standard."
  c: "This uses 15 °C as the standard temperature (28 − 15 = 13; 13 × 120 = 1,560). At 3,400 feet, standard is 8.2 °C, not 15 °C."
```

## Scenario

You're planning a departure from a 5,000-foot airport. The altimeter setting is 29.92 all day. It's **10 °C at 7 a.m.** and forecast to reach **32 °C by 3 p.m.**

```quiz
id: ATM-02-S1
kind: scenario
concept: density-altitude
prompt: "Which statement is accurate?"
choices:
  a: "Afternoon density altitude is about 8,200 feet versus about 5,600 feet in the morning, so plan to leave in the morning"
  b: "Density altitude is about 5,000 feet at both times, because the altimeter setting is standard"
  c: "The morning is worse, because cold, dense air creates more drag on the takeoff roll"
answer: a
why:
  a: "Correct. Standard temp at 5,000 ft is 5 °C. Morning: 5 °C above standard, about 5,000 + 600 = 5,600 ft. Afternoon: 27 °C above standard, about 5,000 + 3,240 ≈ 8,200 ft. The FAA's density altitude pamphlet recommends flying in the cooler hours."
  b: "A standard altimeter setting makes the pressure altitude 5,000 feet. Temperature still pushes density altitude up or down."
  c: "Dense air does add a little drag, but it gives the engine, propeller, and wing much more to work with. Cool air means better takeoff performance."
```

## Legal, guidance, or rule of thumb?

> [!legal] Legal requirements in this lesson
> None directly. Density altitude feeds the takeoff and landing distance data you're required to review under 14 CFR 91.103(b).

> [!guidance] FAA guidance in this lesson
> The definitions of pressure altitude and density altitude, the effects on engine, propeller, and wing, and "same IAS, higher TAS" come from PHAK chapter 11. The FAA density altitude pamphlet (FAA-P-8740-2) gives the +230% / −76% example, the advice to add 10% on humid days, and the advice to fly in cooler hours.

> [!thumb] Rules of thumb in this lesson
> **120 feet per °C** for density altitude, and **1,000 feet per inch** for pressure altitude. Both are approximations; the second one is printed in the PHAK, but it's still an approximation. The 120-foot rule runs slightly high, which errs on the safe side.

## Before you go

- **Pressure altitude** ≈ field elevation + (29.92 − altimeter setting) × 1,000.
- **Density altitude** ≈ pressure altitude + 120 × (temp − standard temp at that altitude).
- High density altitude means **less power, less thrust, the same indicated liftoff speed but more true airspeed**, so a longer takeoff roll and a weaker climb.
- Hot afternoons at high airports are where this bites. **Morning departures** help.

Next: [[INS-01 The pitot-static instruments]]

## Sources

- [[02 Source Index#PHAK-11|PHAK ch. 11]], p. 11-3 — definitions of pressure and density altitude; ways to find pressure altitude; Figure 11-3 correction table (29.70 → +205 ft). Checked 2026-12-01.
- [[02 Source Index#PHAK-11|PHAK ch. 11]], pp. 11-2, 11-5, 11-16 — effects on power, thrust, and lift; humidity; same IAS, higher TAS. Checked 2026-12-01.
- [[02 Source Index#PHAK-8|PHAK ch. 8]], p. 8-7 — pressure altitude is what the altimeter shows when set to 29.92. Checked 2026-12-01.
- [[02 Source Index#FAA-P-8740-2|FAA-P-8740-2 Density Altitude]] — Koch chart example; add 10% for humidity; fly in cool hours. Checked 2026-12-01.
