---
id: angle-of-attack
title: Angle of attack
summary: "The angle between the wing's chord line and the relative wind. It is not pitch attitude: the same nose attitude can mean very different angles of attack depending on the flight path."
lessons: [AERO-01]
acs: [PA.VII.B.K1]
---

# Angle of attack

- **Chord line:** a straight line from the wing's leading edge to its trailing edge.
- **Relative wind:** airflow opposite to the flight path.
- **Angle of attack (AOA):** the angle between them (PHAK 5-2).
- **Pitch attitude:** nose relative to the horizon. **Not the same thing.**

![[angle-of-attack.svg]]

**Rule of reasoning:** if the flight path is descending, the relative wind comes from below, which **adds** to the angle of attack for the same pitch attitude.

Taught in: [[AERO-01 Four forces and how a wing makes lift]]
Leads to: [[Critical angle of attack]]
Sources: [[02 Source Index#PHAK-5|PHAK 5-2]]

## Review questions

```quiz
id: angle-of-attack-R1
prompt: "A pilot holds the same nose-high pitch attitude while airspeed decays and the airplane begins to sink. The angle of attack is:"
choices:
  a: "Increasing, because the relative wind now comes from farther below"
  b: "Constant, since the attitude hasn't changed"
  c: "Decreasing"
answer: a
why:
  a: "Correct. As the airplane starts to sink, the flight path tilts down and the relative wind comes from below. With the same attitude, AOA grows. This is how stalls sneak up."
  b: "Attitude isn't AOA. The flight path changed, so AOA changed."
  c: "Sinking increases AOA at a fixed attitude."
```

```quiz
id: angle-of-attack-R2
prompt: "Which of these is the angle of attack?"
choices:
  a: "The angle between the chord line and the relative wind"
  b: "The angle between the longitudinal axis and the horizon"
  c: "The angle between the wing chord and the airplane's longitudinal axis"
answer: a
why:
  a: "Correct. That's the PHAK 5-2 definition: chord line to relative wind."
  b: "That's pitch attitude, measured against the horizon, not the airflow."
  c: "That's the angle of incidence, fixed by the designer."
```
