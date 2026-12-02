---
id: density-altitude
title: Density altitude
summary: "Pressure altitude corrected for non-standard temperature: the altitude your airplane performs at. Rule of thumb: pressure altitude + 120 × (temp − standard temp). High density altitude means less power, less thrust, the same indicated liftoff speed but more true airspeed, a longer roll, and a weaker climb."
lessons: [ATM-02]
acs: [PA.I.F.K2a, PA.IV.A.K1, PA.VII.B.R6]
---

# Density altitude

**Definition:** pressure altitude corrected for non-standard temperature. It's the altitude in the standard atmosphere with the same air density as right now (PHAK 11-3).

**Rule of thumb (not in the PHAK):**
1. Standard temp = 15 − 2 × (pressure altitude in thousands)
2. **Density altitude ≈ pressure altitude + 120 × (actual temp − standard temp)**

It runs a little high compared with an exact calculation (about 25 to 230 feet in this course's examples, more on hotter days), which errs on the safe side.

**Effects of high density altitude:**
- less engine power and propeller thrust;
- **same indicated** liftoff speed, but **higher true airspeed and groundspeed**;
- longer takeoff roll and weaker climb. The FAA pamphlet example: +230% distance and −76% climb at 6,000 ft and 100 °F;
- add about 10% on humid days (FAA pamphlet).

> [!trap] Common trap
> Comparing the temperature with 15 °C instead of the **standard temperature at your pressure altitude**.

Taught in: [[ATM-02 Pressure altitude and density altitude]]
Builds on: [[Pressure altitude]], [[Air density]] · Used in: [[Performance data assumptions]], [[Takeoff margin and abort point]]
Sources: [[02 Source Index#PHAK-11|PHAK 11-3, 11-16]], [[02 Source Index#FAA-P-8740-2|FAA-P-8740-2]]

## Review questions

```quiz
id: density-altitude-R1
prompt: "Pressure altitude is 5,000 feet and the temperature is 25 °C. Density altitude is about:"
choices:
  a: "7,400 feet"
  b: "6,200 feet"
  c: "5,000 feet"
answer: a
why:
  a: "Correct. Standard temp at 5,000 ft is 5 °C. 25 − 5 = 20 °C above standard. 20 × 120 = 2,400. 5,000 + 2,400 = 7,400 feet."
  b: "This compares with 15 °C (25 − 15 = 10; 10 × 120 = 1,200). Use the standard temperature at 5,000 feet: 5 °C."
  c: "That's the pressure altitude. At 25 °C it's well above standard, so density altitude is higher."
```
