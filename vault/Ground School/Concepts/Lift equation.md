---
id: lift-equation
title: Lift equation
summary: "Lift = CL × ½ρV² × S. The pilot controls airspeed and angle of attack (CL). Lift varies with the square of speed, so slowing at constant altitude requires a higher angle of attack. The same indicated airspeed means the same ½ρV² at any altitude."
lessons: [AERO-01]
acs: [PA.I.F.K3]
---

# Lift equation

**Lift = C<sub>L</sub> × ½ × ρ × V² × S** (PHAK 5-4)

| Symbol | Meaning | Who controls it |
|---|---|---|
| ρ | air density | the day, and your altitude |
| V | true airspeed (squared!) | you |
| S | wing area | design (some flaps add a little) |
| C<sub>L</sub> | lift coefficient | you, via angle of attack and flaps |

**Key consequences:**
- Double the speed at the same AOA → about **4×** the lift.
- Slower at the same altitude → **higher AOA** needed.
- **Same indicated airspeed** ≈ same ½ρV² → same AOA for the same lift, at any altitude. True airspeed is what goes up in thin air.

Taught in: [[AERO-01 Four forces and how a wing makes lift]]
Related: [[Angle of attack]], [[Density altitude]]
Sources: [[02 Source Index#PHAK-5|PHAK 5-4, 5-5]]

## Review questions

```quiz
id: lift-equation-R1
prompt: "At the same angle of attack, if airspeed doubles, lift becomes about:"
choices:
  a: "Four times as much"
  b: "Twice as much"
  c: "Half as much"
answer: a
why:
  a: "Correct. Lift varies with V², and 2² = 4."
  b: "Lift doesn't scale directly with speed. It scales with speed **squared**."
  c: "More speed means more lift at the same AOA, not less."
```

```quiz
id: lift-equation-R2
prompt: "In flight, which two factors in the lift equation does the pilot directly control?"
choices:
  a: "Airspeed and angle of attack"
  b: "Air density and wing area"
  c: "Weight and air density"
answer: a
why:
  a: "Correct. The PHAK says that in most situations the pilot controls lift through airspeed and angle of attack. Flaps change the lift coefficient too."
  b: "Density is set by the day and your altitude. Wing area is fixed by the design, apart from some flaps."
  c: "Weight isn't in the lift equation, and you can't adjust air density from the cockpit."
```
