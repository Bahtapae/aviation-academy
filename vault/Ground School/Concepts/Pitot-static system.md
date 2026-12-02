---
id: pitot-static-system
title: Pitot-static system
summary: "The pitot tube senses ram pressure; the static port senses ambient pressure. Airspeed indicator = pitot and static. Altimeter and VSI = static only."
lessons: [INS-01]
acs: [PA.I.G.K1h]
---

# Pitot-static system

| Instrument | Pitot | Static |
|---|---|---|
| Airspeed indicator | ✔ | ✔ |
| Altimeter | | ✔ |
| Vertical speed indicator | | ✔ |

- **Airspeed indicator:** compares ram and static pressure.
- **Altimeter:** a barometer reading static pressure as altitude.
- **VSI:** reads the **rate of change** of static pressure.

![[pitot-static-system.svg]]

Taught in: [[INS-01 The pitot-static instruments]]
Related: [[Pitot and static blockages]], [[Altimeter errors]]
Sources: [[02 Source Index#PHAK-8|PHAK 8-1]]

## Review questions

```quiz
id: pitot-static-system-R1
prompt: "If only the static port is blocked, which instruments are affected?"
choices:
  a: "All three: the airspeed indicator, altimeter, and VSI"
  b: "Only the altimeter"
  c: "Only the airspeed indicator"
answer: a
why:
  a: "Correct. All three use static pressure. The airspeed indicator uses it as its reference, so it goes wrong too."
  b: "The altimeter freezes, but the VSI and airspeed indicator also use static pressure."
  c: "The airspeed indicator is affected, but so are the two instruments that use static pressure alone."
```

```quiz
id: pitot-static-system-R2
prompt: "Which instrument would be unaffected by a blocked pitot tube?"
choices:
  a: "The altimeter"
  b: "The airspeed indicator"
  c: "None. All three use the pitot tube."
answer: a
why:
  a: "Correct. The altimeter uses only static pressure (and so does the VSI)."
  b: "The airspeed indicator is the one instrument that needs pitot pressure."
  c: "Only the airspeed indicator uses the pitot tube."
```
