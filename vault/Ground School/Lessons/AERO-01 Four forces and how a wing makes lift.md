---
id: AERO-01
title: Four forces and how a wing makes lift
module: Aerodynamics
phase: 1
order: 6
minutes: 12
prerequisites: [ATM-01]
concepts: [four-forces, angle-of-attack, lift-equation]
acs: [PA.I.F.K3, PA.VII.B.K1]
checked: 2026-12-01
decision: "You slow down from cruise while holding altitude. What has to happen to the wing, and why does that matter?"
---

# Four forces and how a wing makes lift

## The decision

> [!decision] Slowing down, staying level
> You're cruising level and pull the power back to slow down, but you want to stay at the same altitude. To do that, you'll have to raise the nose bit by bit. What's actually changing at the wing, and why should a pilot care?

## What you'll be able to do

- **Explain** the four forces, angle of attack, and what lift depends on.
- **Decide** how angle of attack changes when you change speed at a constant altitude, or fly in thin air.
- **Practice with your instructor:** slow flight, where you feel the controls soften and the nose rise as angle of attack increases. If your airplane has an angle-of-attack indicator, watch it.

## Predict

```quiz
id: AERO-01-P
kind: predict
concept: angle-of-attack
prompt: "Angle of attack is the angle between:"
choices:
  a: "The wing's chord line and the relative wind"
  b: "The airplane's nose and the horizon"
  c: "The wing and the fuselage"
answer: a
why:
  a: "Correct. It's measured against the airflow, not against the ground or the horizon."
  b: "That's **pitch attitude**. The two are related but not the same, and confusing them causes stalls."
  c: "That fixed angle is the wing's angle of incidence, built in by the designer. You can't change it in flight."
```

## 1. The four forces

Four forces act on an airplane in flight (PHAK 5-2):

- **Lift** acts upward, perpendicular to the flight path, made mostly by the wing.
- **Weight** acts straight down, toward the center of the earth.
- **Thrust** acts forward, from the propeller.
- **Drag** acts rearward, resisting motion through the air.

In **steady** flight, meaning not speeding up, slowing down, or changing direction, the forces are in balance. The PHAK puts it precisely: the sum of all upward components equals the sum of all downward components, and the same for forward and rearward. In straight-and-level flight that means lift equals weight and thrust equals drag.

```quiz
id: AERO-01-Q1
kind: check
concept: four-forces
prompt: "In steady, unaccelerated, straight-and-level flight:"
choices:
  a: "The opposing forces balance: lift equals weight and thrust equals drag"
  b: "Thrust is greater than drag, or the airplane would slow down"
  c: "Lift is greater than weight, or the airplane would descend"
answer: a
why:
  a: "Correct. 'Steady' means no acceleration, which means the forces cancel out."
  b: "If thrust exceeded drag, the airplane would **speed up**. At a constant speed, they're equal."
  c: "If lift exceeded weight in level flight, the airplane would start climbing. At constant altitude, they're equal."
```

## 2. Angle of attack is not pitch attitude

The **chord line** is an imaginary straight line from the wing's leading edge to its trailing edge. The **relative wind** is the airflow the wing meets. It always comes from the direction opposite to where the airplane is actually moving, which is its flight path.

**Angle of attack (AOA)** is the angle between the chord line and the relative wind (PHAK 5-2).

**Pitch attitude** is the angle between the airplane's nose and the horizon. You can have the same pitch attitude with very different angles of attack, depending on whether you're climbing, level, or descending.

![[angle-of-attack.svg]]

```quiz
id: AERO-01-Q2
kind: check
concept: angle-of-attack
prompt: "Your pitch attitude is 5° nose up, but the airplane is sinking along a flight path 3° below the horizon. Ignoring the wing's built-in incidence, the angle of attack is about:"
choices:
  a: "8°"
  b: "5°"
  c: "2°"
answer: a
why:
  a: "Correct. The relative wind comes from 3° below the horizon, and the chord points 5° above it: 5 + 3 = 8°."
  b: "5° would be right only if the flight path were level. Because you're sinking, the air hits the wing from below, which adds to the angle."
  c: "This subtracts the flight path angle. A descending path makes the relative wind come from **below**, which increases AOA."
```

## 3. What lift depends on

The PHAK gives lift as:

**Lift = C<sub>L</sub> × ½ × ρ × V² × S**

- **ρ (rho)** is air density, set by the day and your altitude (see [[ATM-02 Pressure altitude and density altitude]]).
- **V** is true airspeed. It's **squared**, so speed has a big effect: double the speed at the same AOA and you get about **four times** the lift.
- **S** is wing area. Some flaps increase it a little.
- **C<sub>L</sub>**, the lift coefficient, depends mostly on **angle of attack** (and on flaps).

In flight, the two things you control directly are **airspeed** and **angle of attack**. In level flight, lift has to equal weight. So if you slow down, the V² term shrinks, and you have to make up for it by **increasing angle of attack**. That's why the nose comes up as you slow down in the decision at the top of this lesson.

```quiz
id: AERO-01-Q3
kind: check
concept: lift-equation
prompt: "In level flight, you slow from 100 to 80 knots while holding altitude. To keep lift equal to weight, the angle of attack must:"
choices:
  a: "Increase"
  b: "Decrease"
  c: "Stay the same"
answer: a
why:
  a: "Correct. Less speed means less lift at the same AOA, so you raise the AOA to make up the difference."
  b: "Decreasing AOA while slowing would lose lift twice over, and you'd descend."
  c: "At the same AOA, lift falls with the square of speed, so you'd lose about a third of your lift going from 100 to 80 knots."
```

## Scenario

You're departing a hot, high airport (see [[ATM-02 Pressure altitude and density altitude]]). You rotate at the same **indicated** airspeed you'd use at sea level.

```quiz
id: AERO-01-S1
kind: scenario
concept: lift-equation
prompt: "Compared with a sea-level departure at the same indicated airspeed, the wing:"
choices:
  a: "Needs about the same angle of attack, but your true airspeed and groundspeed are higher"
  b: "Needs a much higher angle of attack, because the air is thin"
  c: "Can't make enough lift at that indicated airspeed"
answer: a
why:
  a: "Correct. Indicated airspeed reflects ½ρV², the same thing that appears in the lift equation. Same indicated airspeed means the same push on the wing, so the same AOA gives the same lift. The thin air shows up as a higher true airspeed, which is why the takeoff roll is longer."
  b: "The thin air is already accounted for in the indicated airspeed. You need more true airspeed, not more AOA."
  c: "The wing makes the same lift at the same indicated airspeed and AOA. The problem in thin air is that the engine and propeller take longer to get you to that speed."
```

## Legal, guidance, or rule of thumb?

> [!legal] Legal requirements in this lesson
> None. This lesson is physics.

> [!guidance] FAA guidance in this lesson
> The four forces, angle of attack, and the lift equation as presented in PHAK chapter 5.

> [!thumb] Rules of thumb in this lesson
> None here. One misconception to drop: "Lift must exceed weight in a climb." In a **steady** climb, the forces still balance. Climbing comes mostly from extra thrust, not extra lift.

## Before you go

- In **steady** flight, the four forces balance.
- **Angle of attack** is chord line to relative wind. It is **not** pitch attitude.
- Lift depends on **density, speed squared, wing area, and AOA**.
- **Slower, at the same altitude, means a higher AOA.** That's the doorway to the next lesson.

Next: [[AERO-02 Stalls and the critical angle of attack]]

## Sources

- [[02 Source Index#PHAK-5|PHAK ch. 5]], p. 5-2 — four forces; steady flight; angle of attack definition. Checked 2026-12-01.
- [[02 Source Index#PHAK-5|PHAK ch. 5]], pp. 5-4 to 5-5 — lift equation; what the pilot controls. Checked 2026-12-01.
- [[02 Source Index#PHAK-11|PHAK ch. 11]], p. 11-16 — same IAS, higher TAS at altitude. Checked 2026-12-01.
