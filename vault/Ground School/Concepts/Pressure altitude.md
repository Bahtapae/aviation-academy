---
id: pressure-altitude
title: Pressure altitude
summary: "Altitude above the standard datum plane (29.92 inHg). Read it by setting 29.92 in the altimeter, or estimate: field elevation + (29.92 − altimeter setting) × 1,000."
lessons: [ATM-02]
acs: [PA.I.F.K2a]
---

# Pressure altitude

**Definition:** height above the standard datum plane, where pressure is 29.92 inHg (PHAK 11-3).

**Two ways to get it:**
1. Set **29.92** in the altimeter window and read the altimeter.
2. **Field elevation + (29.92 − altimeter setting) × 1,000.**

**Direction check:** altimeter setting **below** 29.92 → pressure altitude **above** field elevation.

The "× 1,000" is an approximation. The PHAK's table gives slightly smaller corrections (29.70 → +205 ft rather than +220).

Taught in: [[ATM-02 Pressure altitude and density altitude]]
Builds on: [[Standard atmosphere]] · Leads to: [[Density altitude]]
Sources: [[02 Source Index#PHAK-11|PHAK 11-3]], [[02 Source Index#PHAK-8|PHAK 8-7]]

## Review questions

```quiz
id: pressure-altitude-R1
prompt: "Field elevation is 1,000 feet and the altimeter setting is 30.12. Pressure altitude is about:"
choices:
  a: "800 feet"
  b: "1,200 feet"
  c: "1,000 feet"
answer: a
why:
  a: "Correct. 29.92 − 30.12 = −0.20; −0.20 × 1,000 = −200; 1,000 − 200 = 800 feet. Higher-than-standard pressure puts you lower on the standard scale."
  b: "This adds instead of subtracting. A setting above 29.92 means pressure altitude is below field elevation."
  c: "Pressure altitude equals field elevation only when the setting is exactly 29.92."
```

```quiz
id: pressure-altitude-R2
prompt: "What's the quickest way to read pressure altitude while sitting in the airplane?"
choices:
  a: "Set 29.92 in the altimeter-setting window and read the altimeter"
  b: "Set the current local altimeter setting and read the altimeter"
  c: "Set the altimeter to field elevation and read the setting window"
answer: a
why:
  a: "Correct. With 29.92 set, the altimeter shows altitude on the standard pressure scale, which is pressure altitude."
  b: "That gives indicated altitude, approximately your height above sea level. It's what you fly with, but it isn't pressure altitude."
  c: "That gives you the local altimeter setting, not pressure altitude."
```
