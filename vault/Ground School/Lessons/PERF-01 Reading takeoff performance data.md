---
id: PERF-01
title: Reading takeoff performance data
module: Performance
phase: 1
order: 9
minutes: 15
prerequisites: [ATM-02, AERO-01]
concepts: [performance-data-assumptions, reading-performance-tables, wind-and-surface-effects]
acs: [PA.I.F.K1, PA.I.F.K2a, PA.I.F.K2d, PA.I.F.R1, PA.I.F.R3, PA.I.F.S2]
checked: 2026-12-01
decision: "You need a takeoff distance for 3,000 ft and 25 °C, but the chart only has rows for 2,000 and 4,000 ft and columns for 20 and 30 °C. What number do you use?"
---

# Reading takeoff performance data

## The decision

> [!decision] Between the lines
> Your airplane's takeoff chart gives distances at 2,000 and 4,000 feet, and at 20 and 30 °C. Today the pressure altitude is **3,000 feet** and it's **25 °C**, right in between. There's a light headwind. What number do you plan with, and how much do you trust it?

## What you'll be able to do

- **Explain** what a takeoff distance chart assumes, and the difference between ground roll and the distance to clear a 50-foot obstacle.
- **Decide** what takeoff distance to plan with: read and interpolate a table, then correct for wind and runway surface.
- **Practice with your instructor:** the same calculation with your airplane's real handbook, then flying a takeoff and comparing where you actually lift off with what the chart predicted.

## Predict

```quiz
id: PERF-01-P
kind: predict
concept: performance-data-assumptions
prompt: "A takeoff chart in the handbook was most likely produced using:"
choices:
  a: "A new airplane in good working order, flown with average piloting skill under normal conditions"
  b: "An average rental airplane, flown by an average student"
  c: "A worn airplane, so the numbers are conservative"
answer: a
why:
  a: "Correct. The PHAK says the data come from test flights in a new airplane in good working order, with average piloting skills. An older airplane, or less practiced technique, can do worse than the chart."
  b: "Manufacturers test new airplanes. A tired engine, dirty wings, or soft tires make real-world numbers worse."
  c: "The chart has no built-in safety margin. If anything, it's optimistic for an older airplane."
```

## 1. What the chart is, and what it assumes

Performance charts in your airplane's handbook tell you how much runway it needs. The PHAK says these numbers come from flight tests **in a new aircraft**, in good working order, using **average piloting skills** under normal conditions (PHAK 11-19). If your airplane, your technique, or the conditions are worse, **the chart will be optimistic**.

The chart in this lesson is for a fictional trainer, the **T-1**. It's for learning only. **Never use it for a real flight.** Its layout matches what you'll find in many real handbooks.

**T-1 takeoff distance — 2,400 lb (maximum weight), flaps 10°, full power before brake release, paved level dry runway, zero wind.**
Each cell: **ground roll / total distance to clear a 50-ft obstacle**, in feet.

| Pressure altitude | 0 °C | 10 °C | 20 °C | 30 °C | 40 °C |
|---|---|---|---|---|---|
| Sea level | 730 / 1,245 | 815 / 1,400 | 905 / 1,565 | 1,000 / 1,740 | 1,100 / 1,925 |
| 2,000 ft | 910 / 1,575 | 1,015 / 1,765 | 1,125 / 1,970 | 1,240 / 2,185 | 1,365 / 2,415 |
| 4,000 ft | 1,135 / 1,985 | 1,260 / 2,225 | 1,395 / 2,475 | 1,535 / 2,745 | 1,685 / 3,025 |
| 6,000 ft | 1,410 / 2,505 | 1,565 / 2,800 | 1,730 / 3,110 | 1,900 / 3,440 | 2,080 / 3,790 |

**Notes:**
1. **Headwind:** decrease distances 10% for each 9 knots. **Tailwind** (up to 10 knots): increase distances 10% for each 2 knots.
2. **Dry grass runway:** add 15% of the **ground roll** figure to both the ground roll and the total distance.

```quiz
id: PERF-01-Q1
kind: check
concept: performance-data-assumptions
prompt: "Which statement about manufacturer performance data is accurate?"
choices:
  a: "It's based on a new airplane in good condition, so your actual numbers may be worse"
  b: "It includes a 50% safety margin, so you can use it as is"
  c: "It's a guaranteed minimum the airplane will always beat"
answer: a
why:
  a: "Correct. The PHAK says the data come from tests of a new airplane with average piloting skills. Age, condition, and technique can all make reality worse."
  b: "There's no safety margin built in. Adding one is your job (see [[PERF-02 The takeoff decision]])."
  c: "It's closer to a best case. The ACS even lists 'differences between calculated performance and actual performance' as a risk you must manage (PA.I.F.R3)."
```

## 2. Which number, and how to read between the lines

Each cell has **two** numbers:

- **Ground roll:** distance from brake release to the point where the wheels leave the ground.
- **Total to clear a 50-ft obstacle:** distance until the airplane is 50 feet up.

If anything is beyond the end of the runway, such as trees, wires, or buildings, or if you simply want a realistic picture of the climb-out, plan with the **total** distance.

When your conditions fall **between** rows or columns, you have two options:

- **Interpolate:** estimate proportionally between the values. If 25 °C is halfway between 20 and 30 °C, take the value halfway between them.
- **Round up (conservative):** use the next higher altitude row and the next higher temperature column. It's quicker and always errs long.

```quiz
id: PERF-01-Q2
kind: check
concept: reading-performance-tables
prompt: "There are 50-foot trees just past the departure end of the runway. Which chart figure do you compare with the runway length?"
choices:
  a: "The total distance to clear a 50-ft obstacle"
  b: "The ground roll"
  c: "The average of the two"
answer: a
why:
  a: "Correct. You need to be 50 feet up before the trees, and that's what the total distance measures."
  b: "Ground roll only gets you off the pavement. The trees are still ahead."
  c: "Averaging gives a number that doesn't describe anything real."
```

## 3. Correcting for wind and surface

Charts assume zero wind and a paved, level, dry runway. Real days aren't like that. The PHAK and AFH explain why:

- A **headwind** reduces the groundspeed you need to reach flying speed, shortening the takeoff (AFH 6-3). A **tailwind** lengthens it, and by more than a headwind of the same strength shortens it (PHAK 11-15).
- **Any surface that isn't hard and smooth**, such as grass, gravel, or snow, increases the ground roll (PHAK 11-12). The FAA density altitude pamphlet notes that long grass, sand, mud, or deep snow can **double** the takeoff distance.
- An **upsloping** runway lengthens the ground roll (PHAK 11-13).

Apply the chart's notes in the way they're written. On the T-1, each knot of tailwind adds more than four times as much distance as each knot of headwind takes away.

```quiz
id: PERF-01-Q3
kind: check
concept: wind-and-surface-effects
prompt: "The handbook note says: for tailwinds up to 10 knots, increase distances 10% for each 2 knots. With a 6-knot tailwind, a 1,500-ft total distance becomes:"
choices:
  a: "1,950 feet"
  b: "1,650 feet"
  c: "1,400 feet"
answer: a
why:
  a: "Correct. 6 knots ÷ 2 = 3 increments of 10%, or +30%. 1,500 × 1.30 = 1,950 feet."
  b: "This adds just 10%, as if the whole 6 knots were one increment. Tailwind is 10% for **each** 2 knots."
  c: "This treats it as a headwind (about −7%). A tailwind makes the takeoff longer."
```

## Worked example

> [!example] Interpolating the T-1 chart
> **Given:** pressure altitude 3,000 ft, temperature 25 °C, 9-knot headwind, paved runway. Find the **total distance** to clear 50 ft.
>
> **Step 1, interpolate temperature in the 2,000-ft row.** 20 °C = 1,970 and 30 °C = 2,185. 25 °C is halfway: (1,970 + 2,185) ÷ 2 ≈ **2,078 ft**.
>
> **Step 2, interpolate temperature in the 4,000-ft row.** 20 °C = 2,475 and 30 °C = 2,745. Halfway: **2,610 ft**.
>
> **Step 3, interpolate altitude.** 3,000 ft is halfway between 2,000 and 4,000: (2,078 + 2,610) ÷ 2 ≈ **2,344 ft**.
>
> **Step 4, apply wind.** 9 knots of headwind = one 10% decrease. 2,344 × 0.90 ≈ **2,110 ft**.
>
> **Shortcut check.** Rounding up to the 4,000-ft row and 30 °C column gives 2,745 ft before wind. That's longer, which is the point of a conservative shortcut.
>
> **Interpretation.** About **2,110 feet** to clear 50 feet, assuming a new airplane and good technique. In the next lesson, you'll decide how much margin to add.

## Your turn

**Given:** pressure altitude 1,000 ft, temperature 15 °C, **4-knot tailwind**, paved runway.
**Already done:** interpolating the table gives a zero-wind total distance of **1,675 ft**.

Apply the wind correction.

```quiz
id: PERF-01-T1
kind: practice
concept: wind-and-surface-effects
prompt: "What total distance do you plan with?"
choices:
  a: "About 2,010 feet"
  b: "About 1,840 feet"
  c: "About 1,510 feet"
answer: a
why:
  a: "Correct. 4 knots ÷ 2 = 2 increments of 10%, or +20%. 1,675 × 1.20 = 2,010 feet."
  b: "This adds only 10%. A 4-knot tailwind is two 2-knot increments."
  c: "This subtracts 10%, as if it were a headwind. Tailwinds make the takeoff longer."
```

## Scenario

You're departing a **dry grass** strip. Pressure altitude **2,000 ft**, **20 °C**, calm wind, no obstacles, but you still plan with the 50-ft distance.

```quiz
id: PERF-01-S1
kind: scenario
concept: wind-and-surface-effects
prompt: "Using the T-1 chart and notes, what's the total distance to clear 50 feet?"
choices:
  a: "About 2,140 feet"
  b: "About 2,265 feet"
  c: "1,970 feet"
answer: a
why:
  a: "Correct. The 2,000-ft / 20 °C cell gives 1,125 / 1,970. Grass adds 15% of the **ground roll**: 0.15 × 1,125 ≈ 169. Total: 1,970 + 169 ≈ 2,140 feet."
  b: "This adds 15% of the **total** distance (1,970 × 1.15). The note says to use 15% of the ground-roll figure. Read the notes exactly as written; handbooks differ."
  c: "This ignores the grass. The chart assumes a paved runway, and grass slows your acceleration."
```

## Legal, guidance, or rule of thumb?

> [!legal] Legal requirements in this lesson
> Before every flight you must become familiar with takeoff and landing distance data (14 CFR 91.103(b)). This lesson is how you do that. The decision in the next lesson is where it counts.

> [!guidance] FAA guidance in this lesson
> How performance data is produced and what affects it (wind, surface, slope, weight) comes from PHAK chapter 11. Checking the handbook's performance charts before flight comes from AFH 6-1.

> [!thumb] Rules of thumb in this lesson
> **"When in doubt, round up"** to the next altitude and temperature. It's quicker than interpolating and always conservative.

## Before you go

- Charts come from a **new airplane** with average technique. **Your numbers may be worse.**
- Plan with the **50-ft obstacle** distance when anything is ahead of you, or to get a realistic picture of the climb-out.
- **Interpolate** between rows and columns, or **round up** to be conservative.
- **Tailwinds hurt a lot more than headwinds help.** Apply surface corrections exactly as the notes say.

Next: [[PERF-02 The takeoff decision]]

## Sources

- [[02 Source Index#PHAK-11|PHAK ch. 11]], p. 11-19 — how manufacturer data is obtained. Checked 2026-12-01.
- [[02 Source Index#PHAK-11|PHAK ch. 11]], pp. 11-12, 11-13, 11-15 — surface, slope, and wind effects. Checked 2026-12-01.
- [[02 Source Index#PHAK-11|PHAK ch. 11]], pp. 11-20 to 11-22 — interpolating charts (Figure 11-21) and sample takeoff problems. Checked 2026-12-01.
- [[02 Source Index#AFH-6|AFH ch. 6]], pp. 6-1, 6-3 — check performance charts; headwind shortens takeoff. Checked 2026-12-01.
- [[02 Source Index#FAA-P-8740-2|FAA-P-8740-2]] — long grass, sand, mud, or deep snow can double takeoff distance. Checked 2026-12-01.
- [[02 Source Index#ACS-6C|FAA-S-ACS-6C]] — PA.I.F.R3, differences between calculated and actual performance. Checked 2026-12-01.
