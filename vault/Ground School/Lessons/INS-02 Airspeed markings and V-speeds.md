---
id: INS-02
title: Airspeed markings and V-speeds
module: Atmosphere and instruments
phase: 1
order: 5
minutes: 12
prerequisites: [INS-01]
concepts: [asi-markings, maneuvering-speed, airspeed-types]
acs: [PA.I.G.K1h, PA.I.F.R2, PA.V.A.K2c]
checked: 2026-12-01
decision: "Descending with a tailwind, the needle is in the yellow arc when the air turns rough. What speed should you be flying?"
---

# Airspeed markings and V-speeds

## The decision

> [!decision] Rough air at the wrong speed
> You're descending toward your destination with a tailwind, and the airspeed needle is sitting in the **yellow arc**. The air suddenly turns rough. What does that yellow arc mean, and what speed should you be flying instead?

## What you'll be able to do

- **Explain** what each color band on the airspeed indicator means and which V-speed sits at each edge, plus the difference between indicated, calibrated, and true airspeed.
- **Decide** what speed range is safe for the conditions: smooth air, rough air, or flaps extended.
- **Practice with your instructor:** your airplane's actual V-speeds, and where its maneuvering speed is listed (it isn't on the dial).

## Predict

```quiz
id: INS-02-P
kind: predict
concept: asi-markings
prompt: "What does the top of the green arc mark?"
choices:
  a: "VNO, the maximum structural cruising speed"
  b: "VNE, the never-exceed speed"
  c: "VA, the maneuvering speed"
answer: a
why:
  a: "Correct. Above VNO you're in the yellow arc, which is for smooth air only."
  b: "VNE is the red line at the top of the yellow arc."
  c: "VA isn't marked on the airspeed indicator at all."
```

## 1. The color bands

The airspeed indicator is color-coded so you can read your limits at a glance. The numbers below are for a fictional trainer; your airplane's will differ. The stall speeds at the bottom of the arcs are for **maximum weight**. A lighter airplane stalls at a slightly lower speed.

![[airspeed-indicator.svg]]

| Marking | Bottom edge | Top edge | Meaning |
|---|---|---|---|
| **White arc** | V<sub>S0</sub>, stall speed in the landing configuration, at maximum landing weight | V<sub>FE</sub>, maximum flaps-extended speed | Flap operating range |
| **Green arc** | V<sub>S1</sub>, stall speed in a specified configuration, normally clean, at maximum takeoff weight | V<sub>NO</sub>, maximum structural cruising speed | Normal operating range |
| **Yellow arc** | V<sub>NO</sub> | V<sub>NE</sub> | Caution range: **smooth air only** |
| **Red line** | | V<sub>NE</sub> | Never exceed |

```quiz
id: INS-02-Q1
kind: check
concept: asi-markings
prompt: "With the flaps extended, the highest speed you may fly is marked by:"
choices:
  a: "The top of the white arc (VFE)"
  b: "The top of the green arc (VNO)"
  c: "The bottom of the white arc (VS0)"
answer: a
why:
  a: "Correct. The white arc is the flap operating range, and its top is the maximum flaps-extended speed."
  b: "VNO is a structural limit for normal cruise. With flaps down, the lower VFE limit applies."
  c: "The bottom of the white arc is the stall speed in the landing configuration, the slow end, not the fast end."
```

## 2. The speed that isn't on the dial: VA

**Design maneuvering speed (V<sub>A</sub>)** isn't marked on the airspeed indicator. You'll find it in the airplane's handbook or on a placard (PHAK 8-10).

The PHAK defines V<sub>A</sub> as the speed below which you can move a single flight control, **one time**, to its full deflection, **for one axis of rotation only** (pitch, roll, or yaw), **in smooth air**, without risk of damage to the airplane (PHAK 5-35). The idea behind it: at or below V<sub>A</sub>, a single full pitch-up input will normally stall the wing before the load reaches the structural limit.

Three things to know:

- **V<sub>A</sub> gets lower as the airplane gets lighter.** The handbook number is usually for maximum weight. Flying solo with half fuel, your real V<sub>A</sub> is lower.
- **It doesn't protect against multiple or combined inputs.** The PHAK says flying at or below V<sub>A</sub> gives no structural protection against several full inputs in one axis, or full inputs in more than one axis at once. Avoid large, rapid, alternating control inputs.
- **It isn't a guarantee in turbulence.** The PHAK warns that gusts can exceed load limits at any speed. Even so, in **extremely rough air** it advises slowing to V<sub>A</sub>, or to the turbulent-air penetration speed in your handbook, because a lower speed reduces the loads gusts create (PHAK 5-37).

```quiz
id: INS-02-Q2
kind: check
concept: maneuvering-speed
prompt: "Your handbook lists VA as 105 knots at maximum weight. You're flying solo, well below maximum weight. Your actual VA is:"
choices:
  a: "Lower than 105 knots"
  b: "Higher than 105 knots"
  c: "Still 105 knots; VA is fixed"
answer: a
why:
  a: "Correct. VA decreases as weight decreases. A lighter airplane needs less lift to stay up, so at a given speed it's farther from the stall, and a full pitch input can build more G before the wing stalls."
  b: "This is the common mix-up. Lighter means a lower VA, not higher."
  c: "VA changes with weight, and it isn't a required marking on the airspeed indicator. (The marked stall speeds vary with weight too; they're shown for maximum weight.)"
```

## 3. Indicated, calibrated, true

There are three airspeeds worth knowing:

- **Indicated airspeed (IAS):** what the needle shows.
- **Calibrated airspeed (CAS):** IAS corrected for errors in the instrument and its installation. The error is usually largest at low speeds. Your handbook has a correction table.
- **True airspeed (TAS):** CAS corrected for altitude and non-standard temperature. It's your actual speed through the air.

At altitude the air is thinner, so for the same indicated airspeed you're moving faster through the air. A rule of thumb from the PHAK: **TAS is about 2% higher than CAS for each 1,000 feet of altitude**.

You fly the airplane by indicated airspeed: stall speeds, approach speeds, and the color arcs all stay the same on the dial regardless of altitude. You navigate with true airspeed.

```quiz
id: INS-02-Q3
kind: check
concept: airspeed-types
prompt: "You cruise at 110 knots calibrated airspeed at 8,000 feet on a standard day. Using the rule of thumb, your true airspeed is about:"
choices:
  a: "128 knots"
  b: "110 knots"
  c: "92 knots"
answer: a
why:
  a: "Correct. 2% × 8 = 16%. 110 × 1.16 ≈ 128 knots."
  b: "That's calibrated airspeed. At altitude, true airspeed is higher."
  c: "This subtracts the correction. Thin air means you're moving faster through it than the dial shows, not slower."
```

## Scenario

Back to the descent. You're in the **yellow arc** with a tailwind when you hit **moderate turbulence**. You're near maximum weight.

```quiz
id: INS-02-S1
kind: scenario
concept: asi-markings
prompt: "What's the best response?"
choices:
  a: "Reduce power and slow below VNO, back into the green arc. In strong turbulence, slow further to VA or your handbook's turbulent-air speed. Keep the wings level and avoid large control inputs."
  b: "Hold your speed. The yellow arc is fine as long as you stay below VNE."
  c: "Extend full flaps to slow down quickly."
answer: a
why:
  a: "Correct. The yellow arc is for smooth air only. Slowing down reduces the loads a gust can put on the airplane."
  b: "The yellow arc is a caution range for smooth air only. In turbulence, a gust at that speed can overstress the airplane before it stalls."
  c: "You're well above VFE, the top of the white arc. Extending flaps there could damage them."
```

## Legal, guidance, or rule of thumb?

> [!legal] Legal requirements in this lesson
> Your airplane's speed limits (VNE, VFE, VNO and the others) are operating limitations shown in its approved flight manual and markings. You must comply with them (14 CFR 91.9(a)).

> [!guidance] FAA guidance in this lesson
> The meanings of the color bands, the definition and limits of VA, slowing to VA in extremely rough air, and the definitions of IAS, CAS, and TAS come from PHAK chapters 5 and 8. "VA decreases as weight decreases" is from an FAA Safety Briefing article.

> [!thumb] Rules of thumb in this lesson
> **TAS ≈ CAS + 2% per 1,000 feet.** The PHAK prints it (p. 8-9), but it's an approximation: good for estimates. Use a flight computer for navigation planning.

## Before you go

- **White** = flaps (VS0 to VFE). **Green** = normal (VS1 to VNO). **Yellow** = smooth air only (VNO to VNE). **Red** = VNE.
- **VA isn't on the dial.** It's in the handbook, it **decreases at lower weight**, and it covers **one full input on one axis in smooth air**, not everything.
- In **rough air**, get out of the yellow arc. In strong turbulence, slow to VA or the handbook's turbulence speed.
- **Fly by indicated airspeed. Navigate by true airspeed.**

Next: [[AERO-01 Four forces and how a wing makes lift]]

## Sources

- [[02 Source Index#PHAK-8|PHAK ch. 8]], p. 8-9 — airspeed indicator markings; VS0 and VS1 at maximum weights. Checked 2026-12-01.
- [[02 Source Index#PHAK-8|PHAK ch. 8]], p. 8-10 — limitations not marked on the dial, such as VA. Checked 2026-12-01.
- [[02 Source Index#PHAK-8|PHAK ch. 8]], pp. 8-8 to 8-9 — IAS, CAS, TAS; 2% per 1,000 feet. Checked 2026-12-01.
- [[02 Source Index#PHAK-5|PHAK ch. 5]], pp. 5-35, 5-37 — VA definition; rough air. Checked 2026-12-01.
- [[02 Source Index#FAA-VSPEED|FAA Safety Briefing, May/June 2015]] — VA decreases as weight decreases. Checked 2026-12-01.
- [[02 Source Index#CFR-91.9|14 CFR 91.9(a)]] — comply with operating limitations. Checked 2026-12-01.
