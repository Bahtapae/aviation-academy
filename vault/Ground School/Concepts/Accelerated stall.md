---
id: accelerated-stall
title: Accelerated stall
summary: "A stall at more than 1 G. Stall speed rises with the square root of load factor: in a 60° level turn (2 G), stall speed is about 41% higher. It can happen at an airspeed that looks safe."
lessons: [AERO-03]
acs: [PA.V.A.K2d, PA.VII.B.R5]
---

# Accelerated stall

**Definition:** a stall at a load factor above 1 G (AFH 5-19).

**Stall speed in a turn = level stall speed × √(load factor)** (PHAK 5-34)

| Bank | Load factor | Stall speed × | 48-kt airplane |
|---|---|---|---|
| 30° | 1.15 | 1.07 | ≈ 52 kt |
| 45° | 1.41 | 1.19 | ≈ 57 kt |
| 60° | 2.0 | 1.41 | ≈ 68 kt |

> [!trap] Common trap
> Multiplying by the load factor instead of its **square root**: 2 G doubles the load, but raises stall speed by about 41%, not 100%.

Taught in: [[AERO-03 Load factor and turning flight]]
Builds on: [[Load factor]], [[Critical angle of attack]]
Sources: [[02 Source Index#PHAK-5|PHAK 5-34, 5-35]], [[02 Source Index#AFH-5|AFH 5-9, 5-19]]

## Review questions

```quiz
id: accelerated-stall-R1
prompt: "An airplane stalls at 60 knots in level flight. In a level 45° banked turn, it stalls at about:"
choices:
  a: "71 knots"
  b: "85 knots"
  c: "60 knots"
answer: a
why:
  a: "Correct. Load factor at 45° ≈ 1.41. √1.41 ≈ 1.19. 60 × 1.19 ≈ 71 knots."
  b: "This multiplies by the load factor (1.41) instead of its square root."
  c: "Any level turn raises the stall speed."
```

```quiz
id: accelerated-stall-R2
prompt: "Which statement about accelerated stalls is accurate?"
choices:
  a: "They happen at load factors above 1 G, often at an airspeed well above the published stall speed"
  b: "They only happen in a dive"
  c: "They can't happen below maneuvering speed (VA)"
answer: a
why:
  a: "Correct. Pulling G raises the angle of attack needed, so the wing reaches its critical angle at a higher airspeed (AFH 5-19)."
  b: "Steep turns and abrupt pull-ups are common setups, in any attitude."
  c: "Below VA the wing **will** stall before it's overstressed. That's an accelerated stall, and it's what protects the structure."
```
