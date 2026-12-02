---
id: PERF-02
title: The takeoff decision
module: Performance
phase: 1
order: 10
minutes: 15
prerequisites: [PERF-01]
concepts: [preflight-action-runway, takeoff-margin-and-abort]
acs: [PA.I.F.R1, PA.I.F.R3, PA.IV.A.K1]
checked: 2026-12-01
decision: "Field elevation 3,500 ft, altimeter 30.02, 28 °C, calm, 3,400-ft paved runway, trees at the far end, maximum weight. Do you go?"
---

# The takeoff decision

## The decision

> [!decision] Go, wait, or change the plan?
> You're in the fictional **T-1** from [[PERF-01 Reading takeoff performance data]], loaded to its **maximum weight**. The airport:
> - field elevation **3,500 ft**, altimeter setting **30.02**
> - temperature **28 °C**, wind **calm**
> - runway **3,400 ft**, paved, level, dry
> - **50-foot trees** just past the departure end
>
> Do you take off now?

## What you'll be able to do

- **Explain** what the regulations require before takeoff, and why the chart number isn't the number you should accept.
- **Decide** go / no-go for a takeoff, using a performance chart, a personal safety margin, and an abort point.
- **Practice with your instructor:** fly a takeoff at a known weight and conditions, compare the actual distance with the chart, and set personal minimums based on what you see.

## Predict

```quiz
id: PERF-02-P
kind: predict
concept: takeoff-margin-and-abort
prompt: "Suppose the chart says you need 2,525 feet to clear 50 feet, and the runway is 3,400 feet. Do you go?"
choices:
  a: "Yes. That leaves 875 feet to spare."
  b: "Not yet. First check your margin, how realistic the chart number is, and where you'd abort."
  c: "No. Never take off if the chart distance is more than half the runway."
answer: b
why:
  a: "875 feet sounds like a lot, but the chart number assumes a new airplane and good technique. Is 875 feet enough margin for your airplane and your skill on this day?"
  b: "Correct. The chart is the start of the decision, not the end. This lesson walks through the rest."
  c: "That's a specific personal rule, not a requirement. Some pilots use something like it; the point is to choose a margin deliberately."
```

## 1. What the law requires

**14 CFR 91.103(b)** applies to **every** flight, not only cross-countries. Before you fly, you must become familiar with:

- the **runway lengths** at the airports you plan to use, and
- the **takeoff and landing distance** data in your airplane's approved flight manual. For aircraft that don't have approved distance data, the rule requires other reliable information covering airport elevation, runway slope, gross weight, wind, and temperature.

That's the legal requirement. Notice what it **doesn't** say: no Part 91 regulation sets a margin you must add for a typical private flight in a light airplane. The margin is your call.

```quiz
id: PERF-02-Q1
kind: check
concept: preflight-action-runway
prompt: "You're going up to practice landings in the traffic pattern at your home airport. Under 14 CFR 91.103, you must:"
choices:
  a: "Become familiar with runway lengths and takeoff and landing distance information"
  b: "Nothing; preflight action rules apply only to cross-country flights"
  c: "Add a 50% margin to the handbook distances"
answer: a
why:
  a: "Correct. Paragraph (b) applies to any flight. Even at home, a hot day or a heavier load changes the numbers."
  b: "Some parts of 91.103 apply to flights away from the airport, but the runway and distance requirement in paragraph (b) applies to every flight."
  c: "91.103 requires you to know the data. It doesn't set a specific margin."
```

## 2. Why the chart number isn't your number

From [[PERF-01 Reading takeoff performance data]], the chart comes from a **new airplane** with **average piloting skills** in good conditions (PHAK 11-19). Your airplane may be older, your technique may be rusty, and the conditions may not match perfectly. The ACS lists exactly this as a risk you must manage: **"possible differences between calculated performance and actual performance"** (PA.I.F.R3).

Weight matters a lot. The PHAK says a 10% increase in weight means **at least a 21% increase** in takeoff distance (PHAK 11-15).

So what margin should you add? An FAA safety publication advises being conservative and considering a safety factor. It notes that **"some pilots add 50%"** to their takeoff and landing calculations, and recommends documenting your airplane's actual performance with an instructor at least once a year. A 50% margin is a **rule of thumb**, not a rule, but it's a reasonable default until you have your own data.

```quiz
id: PERF-02-Q2
kind: check
concept: takeoff-margin-and-abort
prompt: "The chart total distance to clear 50 feet is 2,000 feet. With a 50% margin, what's the shortest runway you'd accept?"
choices:
  a: "3,000 feet"
  b: "2,500 feet"
  c: "4,000 feet"
answer: a
why:
  a: "Correct. 2,000 × 1.5 = 3,000 feet."
  b: "That's a 25% margin. Smaller margins are a choice some pilots make, but it isn't 50%."
  c: "That doubles the distance, a 100% margin. More conservative, but not what was asked."
```

## 3. Pick an abort point before you roll

Calculations can't capture everything: a dragging brake, a soft spot, an engine making less power than it should. That's why the AFH says to **identify a point along the runway at which the airplane should be airborne**, and if it isn't, to **discontinue the takeoff immediately** (AFH 6-14).

The AFH also notes that the **takeoff ground roll plus the landing ground roll** gives a rough estimate of the runway needed to accelerate and then stop.

```quiz
id: PERF-02-Q3
kind: check
concept: takeoff-margin-and-abort
prompt: "You picked a runway marker as your 'should be airborne by here' point. You pass it with the wheels still on the ground. According to the AFH, you:"
choices:
  a: "Discontinue the takeoff immediately"
  b: "Pull back harder to force the airplane off the ground"
  c: "Continue, because you've used too much runway to stop"
answer: a
why:
  a: "Correct. The abort point only works if you commit to it in advance. Not airborne by the marker means power to idle, brakes, and stop."
  b: "Forcing the airplane off below flying speed risks a stall or settling back onto the runway, with even less runway left."
  c: "The point of choosing the marker in advance is to abort while there's still room to stop."
```

## Worked example

> [!example] The decision from the top of the lesson
> **Step 1, pressure altitude.** 3,500 + (29.92 − 30.02) × 1,000 = **3,400 ft**. (Density altitude is about 5,800 ft. You calculated it in [[ATM-02 Pressure altitude and density altitude]].)
>
> **Step 2, interpolate temperature at 2,000 ft.** 28 °C is 80% of the way from 20 to 30 °C: 1,970 + 0.8 × (2,185 − 1,970) ≈ **2,142 ft**.
>
> **Step 3, interpolate temperature at 4,000 ft.** 2,475 + 0.8 × (2,745 − 2,475) ≈ **2,691 ft**.
>
> **Step 4, interpolate altitude.** 3,400 ft is 70% of the way from 2,000 to 4,000: 2,142 + 0.7 × (2,691 − 2,142) ≈ **2,525 ft**.
>
> **Step 5, apply your margin.** 2,525 × 1.5 ≈ **3,790 ft**.
>
> **Step 6, compare.** 3,790 ft needed vs. **3,400 ft** available. **Not with a 50% margin.**
>
> **What now?** The chart says it's possible, but your margin says no. You can:
> - **wait for cooler air:** density altitude drops a lot overnight (try it below);
> - **reduce weight:** less fuel or fewer passengers or bags (a 10% weight increase costs at least 21% in distance, so the reverse helps a lot);
> - **go somewhere with a longer runway**, or reschedule.

## Your turn

Same airport, but you leave at **7 a.m.**, when it's **15 °C**. Everything else is unchanged.
**Already done:** interpolating the chart gives a total distance of **2,205 ft**.

```quiz
id: PERF-02-T1
kind: practice
concept: takeoff-margin-and-abort
prompt: "With a 50% margin, does the morning departure fit the 3,400-foot runway?"
choices:
  a: "Yes: about 3,310 feet needed with the margin, which fits"
  b: "No: about 3,790 feet needed"
  c: "Yes, because 2,205 feet is under 3,400. The margin doesn't matter."
answer: a
why:
  a: "Correct. 2,205 × 1.5 ≈ 3,310 feet, which is under 3,400. Waiting for the cool morning turns a no-go into a go with your margin intact. It's still close, so brief your abort point."
  b: "That's the afternoon figure at 28 °C. At 15 °C the chart distance is shorter."
  c: "It does fit, but for the wrong reason. Dropping the margin is the decision you're trying not to make by accident."
```

## Scenario

A different day, a different airport. Same T-1, maximum weight.

- field elevation **1,000 ft**, altimeter **29.72**, **30 °C**
- **9-knot headwind** straight down the runway
- runway **2,800 ft**, **dry grass**
- you plan with the 50-ft distance and a **50% margin**

```quiz
id: PERF-02-S1
kind: scenario
concept: takeoff-margin-and-abort
prompt: "What's your call?"
choices:
  a: "No-go with your margin: about 2,940 feet needed against 2,800 available"
  b: "Go: the chart distance is only about 1,960 feet, well under 2,800"
  c: "Go with margin: about 2,710 feet needed"
answer: a
why:
  a: "Correct. Pressure altitude = 1,200 ft. Interpolating the 30 °C column 60% of the way from sea level to 2,000 ft: ground roll ≈ 1,144, total ≈ 2,007. Grass adds 15% of ground roll (≈ 172): 2,179. Headwind −10%: ≈ 1,961. Margin ×1.5: ≈ 2,941 feet. That doesn't fit 2,800."
  b: "1,960 is the chart distance with corrections but no margin. Accepting it means planning on a new airplane, perfect technique, and a headwind that stays steady."
  c: "This forgets the grass correction. The chart assumes pavement, and the grass note adds about 170 feet before the margin."
```

## Legal, guidance, or rule of thumb?

> [!legal] Legal requirement
> 14 CFR 91.103(b): before **every** flight, become familiar with runway lengths and your airplane's takeoff and landing distance data for the expected conditions.

> [!guidance] FAA guidance
> Chart data come from a new airplane with average skill, and weight has a large effect (PHAK 11-15, 11-19). Pick an abort point and use takeoff plus landing ground roll as a rough accelerate-stop estimate (AFH 6-14). Be conservative, consider a safety factor, and verify your airplane's real performance with an instructor (GAJSC safety publication). Managing the gap between calculated and actual performance is an ACS risk element (PA.I.F.R3).

> [!thumb] Rule of thumb
> **Add 50%** to the chart takeoff distance. Common and reasonable, but not required. Set your own number with your instructor, based on your airplane and your skill, and then don't negotiate with it on the day.

## Before you go

- **Legal:** know the runway lengths and your distance data before **every** flight (91.103(b)).
- **The chart is a best case.** Add a margin you chose in advance.
- **Brief an abort point**: no liftoff by the marker means stop.
- When the numbers don't work: **wait for cooler air, lighten the load, or pick a longer runway.**

Next: Phase 2 starts with gyroscopic instruments, weight and balance, and the rules for pilots and aircraft. In the meantime, work through your review queue on the website.

## Sources

- [[02 Source Index#CFR-91.103|14 CFR 91.103(b)]] — preflight action: runway lengths and distance data. Checked 2026-12-01.
- [[02 Source Index#PHAK-11|PHAK ch. 11]], pp. 11-15, 11-19 — weight effect (+10% weight → at least +21% distance); how data is obtained. Checked 2026-12-01.
- [[02 Source Index#AFH-6|AFH ch. 6]], pp. 6-1, 6-14 — check performance charts; abort point; accelerate-stop estimate. Checked 2026-12-01.
- [[02 Source Index#GAJSC-PERF|GAJSC Aircraft Performance & Calculations]] — be conservative; "some pilots add 50%"; verify performance yearly. Checked 2026-12-01.
- [[02 Source Index#ACS-6C|FAA-S-ACS-6C]] — PA.I.F.R1, PA.I.F.R3, PA.IV.A.K1. Checked 2026-12-01.
