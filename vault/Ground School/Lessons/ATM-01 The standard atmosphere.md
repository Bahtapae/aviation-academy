---
id: ATM-01
title: The standard atmosphere
module: Atmosphere and instruments
phase: 1
order: 2
minutes: 10
prerequisites: []
concepts: [standard-atmosphere, air-density]
acs: [PA.I.F.K2a, PA.I.C.K3a, PA.I.C.K3c]
checked: 2026-12-01
decision: "Your airplane's book numbers assume a 'standard day.' Today is hot and humid. Will it perform better or worse than the book?"
---

# The standard atmosphere

## The decision

> [!decision] Is today a book day?
> Every performance number in your airplane's handbook assumes a particular kind of day. Before you can judge whether today will be better or worse than the book, you need to know what that "standard" day is and what makes the air thinner or thicker.

## What you'll be able to do

- **Explain** the standard atmosphere and the three things that change air density.
- **Decide** whether today's conditions will make your airplane perform better or worse than standard.
- **Practice with your instructor:** notice how the same airplane climbs on a cold morning versus a hot afternoon.

## Predict

```quiz
id: ATM-01-P
kind: predict
concept: air-density
prompt: "Which day gives your airplane the densest air to work with?"
choices:
  a: "A hot, humid summer afternoon"
  b: "A cold, dry winter morning"
  c: "They're the same if the altimeter setting is the same"
answer: b
why:
  a: "Heat and humidity both make air less dense, so this is the worst of the three for performance."
  b: "Correct. Cold air is denser, and dry air is denser than humid air."
  c: "The altimeter setting accounts only for pressure. Temperature and humidity change density too."
```

## 1. Air has weight, and it thins with height

The air around you is pressed down by the weight of all the air above it. That's atmospheric pressure. The higher you climb, the less air is above you, so the pressure drops.

In the lower atmosphere, pressure falls about **1 inch of mercury (inHg) per 1,000 feet** of climb. At sea level on a standard day, it's **29.92 inHg** (1013.2 hectopascals, about 14.7 psi). So at 3,000 feet, standard pressure is roughly 27 inHg.

Your altimeter is built on this relationship: it's a barometer that converts pressure into feet.

```quiz
id: ATM-01-Q1
kind: check
concept: standard-atmosphere
prompt: "In the standard atmosphere, roughly what is the pressure at 3,000 feet?"
choices:
  a: "About 27 inHg"
  b: "About 29.9 inHg"
  c: "About 33 inHg"
answer: a
why:
  a: "Correct. Start at 29.92 and subtract about 1 inHg per 1,000 feet: roughly 27 inHg. (The FAA's precise table gives 26.82.)"
  b: "That's sea-level pressure. Pressure drops as you climb."
  c: "Pressure decreases with altitude, so it can't be higher than at sea level. This adds instead of subtracting."
```

## 2. The standard day

Because real weather changes constantly, aviation uses an agreed-on reference called the **International Standard Atmosphere** (ISA). It gives everyone, from instrument makers to aircraft manufacturers, the same yardstick.

At sea level, a standard day is:

- **15 °C** (59 °F)
- **29.92 inHg** (1013.2 hPa)

Going up, standard temperature drops about **2 °C (3.5 °F) per 1,000 feet**. So the standard temperature at any altitude is:

**Standard temp (°C) ≈ 15 − 2 × (altitude in thousands of feet)**

At 5,000 feet, that's 15 − 10 = **5 °C**.

```quiz
id: ATM-01-Q2
kind: check
concept: standard-atmosphere
prompt: "What is the standard temperature at 6,000 feet?"
choices:
  a: "3 °C"
  b: "15 °C"
  c: "−3 °C"
answer: a
why:
  a: "Correct. 15 − (2 × 6) = 3 °C."
  b: "15 °C is the sea-level standard. Standard temperature drops as you climb."
  c: "This uses 3 °C per 1,000 feet, probably mixing it up with the 3.5 °F rate. The Celsius rate is 2 °C per 1,000 feet."
```

## 3. What makes air thin

Your engine needs air to burn fuel, your propeller needs air to push, and your wing needs air to make lift. All three work worse in **less dense** (thinner) air.

Three things lower air density:

| Factor | Why it thins the air |
|---|---|
| **Lower pressure** | Higher elevation, or a low-pressure system: fewer air molecules in each cubic foot. |
| **Higher temperature** | Warm air expands, so the same space holds fewer molecules. |
| **Higher humidity** | Water vapor is lighter than the nitrogen and oxygen it replaces, so moist air is less dense. Humidity's effect is smaller than the other two, but real. |

Pilots remember the bad combination as **hot, high, and humid**.

```quiz
id: ATM-01-Q3
kind: check
concept: air-density
prompt: "Which change makes the air LESS dense?"
choices:
  a: "The temperature drops from 25 °C to 10 °C"
  b: "The humidity rises on a muggy afternoon"
  c: "A high-pressure system moves in and pressure rises"
answer: b
why:
  a: "Cooling makes air denser, not thinner."
  b: "Correct. Moist air is less dense than dry air at the same temperature and pressure, so performance drops a little."
  c: "Higher pressure packs more molecules into the same space, so the air gets denser."
```

## Scenario

You're departing a sea-level airport. The standard temperature there is 15 °C, but today it's 33 °C.

```quiz
id: ATM-01-S1
kind: scenario
concept: air-density
prompt: "Compared with the book's standard-day numbers, what should you expect?"
choices:
  a: "Better performance than the book"
  b: "Worse performance: a longer takeoff roll and a weaker climb"
  c: "The same performance, because you're at sea level"
answer: b
why:
  a: "The book assumes 15 °C. At 33 °C the air is less dense, so the engine, propeller, and wing all have less to work with."
  b: "Correct. The air is thinner than standard, so expect more runway and a lower climb rate. The next lesson shows how to put a number on it."
  c: "Elevation is only one of the three factors. Temperature matters even at sea level."
```

## Legal, guidance, or rule of thumb?

> [!legal] Legal requirements in this lesson
> None directly. You will use this lesson to meet a legal requirement later: 14 CFR 91.103 requires you to review takeoff and landing distance data, and that data depends on the atmosphere.

> [!guidance] FAA guidance in this lesson
> Standard atmosphere values (15 °C, 29.92 inHg) and humidity's effect on density come from the Pilot's Handbook of Aeronautical Knowledge, chapter 11.

> [!thumb] Rules of thumb in this lesson
> The lapse rates, about 2 °C and about 1 inHg per 1,000 feet, are approximations the PHAK itself prints. The pressure rate works near the ground; the exact rate shrinks as you climb. "Hot, high, and humid" is a memory aid, not a calculation.

## Before you go

- **Standard day at sea level:** 15 °C and 29.92 inHg.
- **Standard temperature** drops about 2 °C per 1,000 feet. **Pressure** drops about 1 inHg per 1,000 feet near the ground.
- **Low pressure, high temperature, and high humidity** all make air less dense, and less dense air hurts performance.

Next: [[ATM-02 Pressure altitude and density altitude]]

## Sources

- [[02 Source Index#PHAK-11|PHAK ch. 11]], pp. 11-2 to 11-3 — standard atmosphere, sea-level values, temperature and pressure lapse rates, Figure 11-2 table. Checked 2026-12-01.
- [[02 Source Index#PHAK-11|PHAK ch. 11]], p. 11-5 — humidity lowers density and performance. Checked 2026-12-01.
