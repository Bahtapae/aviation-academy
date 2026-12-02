---
id: pitot-static-blockages
title: Pitot and static blockages
summary: "Pitot blocked with drain open: airspeed drops to zero. Pitot and drain both blocked: airspeed acts like an altimeter. Static blocked: altimeter frozen, VSI zero, airspeed low in a climb and high in a descent; use the alternate static source (reads slightly high)."
lessons: [INS-01]
acs: [PA.I.G.K1h, PA.I.G.K2, PA.I.G.R1]
---

# Pitot and static blockages

| Blockage | Airspeed | Altimeter | VSI |
|---|---|---|---|
| Pitot ram opening blocked, drain **open** | Drops to **zero** | Normal | Normal |
| Pitot ram opening **and** drain blocked | Acts like an altimeter: **up in a climb, down in a descent** | Normal | Normal |
| Static port blocked | **Low** climbing above the blockage altitude, **high** descending below it | **Frozen** | **Zero** |

**Alternate static source** (cabin air, slightly lower pressure): altimeter and airspeed read **slightly high**; the VSI shows a brief climb, then settles.

**What to do:** cross-check pitch attitude and power, turn on pitot heat if ice is likely, and use the alternate static source for a static blockage.

Taught in: [[INS-01 The pitot-static instruments]]
Related: [[Pitot-static system]]
Sources: [[02 Source Index#PHAK-8|PHAK 8-2, 8-3, 8-10, 8-11]]

## Review questions

```quiz
id: pitot-static-blockages-R1
prompt: "You select the alternate static source in a typical unpressurized trainer. You should expect:"
choices:
  a: "The altimeter and airspeed indicator to read slightly higher than actual"
  b: "Both to read slightly lower than actual"
  c: "No change at all"
answer: a
why:
  a: "Correct. Cabin pressure is slightly lower than outside pressure, which the instruments read as a bit more altitude and a bit more airspeed."
  b: "Lower cabin pressure pushes the readings up, not down."
  c: "There's a small, predictable error. Your handbook lists it."
```
