---
id: AERO-02
title: Stalls and the critical angle of attack
module: Aerodynamics
phase: 1
order: 7
minutes: 12
prerequisites: [AERO-01, INS-02]
concepts: [critical-aoa, stall-recovery]
acs: [PA.VII.B.K1, PA.VII.B.K2, PA.VII.B.K4, PA.VII.B.R2, PA.VII.B.R4]
checked: 2026-12-01
decision: "Turning from base to final, low and slow, the stall horn sounds. Every instinct says pull back. What do you do?"
---

# Stalls and the critical angle of attack

## The decision

> [!decision] The horn on base-to-final
> You overshot the turn onto final, so you're banking more steeply than usual. You're a little low and a little slow, the ground looks close, and the **stall warning horn** starts to sound. Your instinct is to pull back to stay up. Is that right?

## What you'll be able to do

- **Explain** why a wing stalls, and why it can happen at any airspeed, attitude, or power setting.
- **Decide** what your first action is when a stall is approaching.
- **Practice with your instructor:** power-off and power-on stalls and recoveries in your airplane, until recognizing the warning signs and lowering the nose is automatic.

## Predict

```quiz
id: AERO-02-P
kind: predict
concept: critical-aoa
prompt: "A wing stalls when:"
choices:
  a: "It exceeds its critical angle of attack"
  b: "Airspeed drops below the bottom of the green arc"
  c: "The nose gets too high above the horizon"
answer: a
why:
  a: "Correct. A stall is about angle of attack, not airspeed or attitude."
  b: "The green arc's bottom is a stall speed for one set of conditions: 1 G, a certain weight, clean. Change those and the stall happens at a different airspeed."
  c: "Pitch attitude isn't angle of attack. You can stall with the nose low, or fly safely with the nose high."
```

## 1. The critical angle of attack

As you increase angle of attack, lift increases, up to a point. At the **critical angle of attack**, the airflow can no longer follow the curved upper surface of the wing. It separates and becomes turbulent, and lift drops sharply. That's a **stall**.

For most wings the critical angle is roughly **16° to 20°**, depending on the design (PHAK 5-25).

![[lift-curve.svg]]

The stall speed in your handbook is simply the airspeed at which the wing reaches its critical angle under one set of conditions: straight flight at 1 G, a certain weight and configuration. Change those conditions and the stall speed changes. The critical angle doesn't.

That's why the Airplane Flying Handbook says you can exceed the critical angle of attack **at any airspeed, at any flight attitude, and at any power setting** (AFH 5-9).

```quiz
id: AERO-02-Q1
kind: check
concept: critical-aoa
prompt: "Can you stall an airplane at an airspeed well above its published stall speed?"
choices:
  a: "Yes. In a steep turn or abrupt pull-up, the wing can exceed its critical angle of attack at a higher airspeed."
  b: "No. The published stall speed is a fixed limit."
  c: "Only if the engine fails"
answer: a
why:
  a: "Correct. Pulling harder raises the angle of attack. If it passes the critical angle, the wing stalls, whatever the airspeed. The next lesson puts numbers on it."
  b: "The published speed applies to specific conditions. It changes with load factor, weight, and configuration."
  c: "Power matters a little, but you can stall with full power or none."
```

## 2. Recognizing a stall coming

An **impending stall** is when the angle of attack is high enough to trigger a stall warning, but hasn't reached the critical angle yet (AFH 5-12). Warning signs include:

- the **stall warning horn or light**;
- **buffeting**, a shudder as the airflow starts to separate;
- **mushy, less effective controls**;
- a **high nose with decaying airspeed**, or a sink rate that doesn't respond to pulling back.

Warning systems can fail, so you can't rely on the horn alone (AFH 5-3). Learn to recognize the other cues by feel.

```quiz
id: AERO-02-Q2
kind: check
concept: stall-recovery
prompt: "Your stall warning horn is inoperative. Which cue can still warn you that a stall is coming?"
choices:
  a: "Buffeting, mushy controls, and a high nose with airspeed decaying"
  b: "The altimeter reading increases"
  c: "Nothing. Without the horn you get no warning."
answer: a
why:
  a: "Correct. These aerodynamic cues come from the airflow itself and don't depend on any instrument."
  b: "An approaching stall often comes with a **sink**, not a climb. The altimeter isn't a stall warning."
  c: "The airplane gives physical warnings, which is why your instructor will have you practice stalls until you recognize them."
```

## 3. Recovery: reduce the angle of attack first

Since a stall is caused by too much angle of attack, the cure is to **reduce angle of attack**. The AFH calls this the most important action (AFH 5-15). Its recovery template is:

1. Disconnect the autopilot or wing leveler, if engaged.
2. **Pitch nose-down** until the impending stall indications are gone (and trim nose-down if needed).
3. **Roll the wings level.**
4. **Add power** as needed.
5. Retract speedbrakes or spoilers, if equipped.
6. **Return to the desired flight path**, without pulling so hard that you stall again (a **secondary stall**).

Pulling back during a stall, the instinct in the decision above, **increases** angle of attack and makes the stall worse.

```quiz
id: AERO-02-Q3
kind: check
concept: stall-recovery
prompt: "The stall warning sounds while you're climbing out after takeoff. What's the first thing to do?"
choices:
  a: "Lower the nose to reduce the angle of attack"
  b: "Add full power and hold the nose up"
  c: "Roll into a turn back toward the runway"
answer: a
why:
  a: "Correct. Reducing angle of attack comes first. Then roll level, add power as needed, and return to a safe climb."
  b: "Power helps, but holding the nose up keeps the angle of attack high. Without lowering the nose, the wing stays near or past the stall."
  c: "Turning at a high angle of attack loads the wing further and raises the stall speed."
```

## Scenario

Back to base-to-final. You're low and slow in a steepening turn, the horn is sounding, and the ground feels close.

```quiz
id: AERO-02-S1
kind: scenario
concept: stall-recovery
prompt: "What's the right sequence?"
choices:
  a: "Release back pressure to lower the nose, level the wings, add power, then either re-establish a stable approach or go around"
  b: "Pull back to stop the descent, then add power"
  c: "Push the rudder to tighten the turn onto final, so you don't need as much bank"
answer: a
why:
  a: "Correct. Reducing angle of attack unstalls the wing. Leveling the wings reduces the load. Power then lets you climb or continue safely. An unstable approach is a reason to go around."
  b: "Pulling back raises the angle of attack. Near the ground that can turn an impending stall into a full stall."
  c: "Skidding the turn with rudder while holding bank with aileron is a cross-controlled turn, a classic setup for a stall that can roll the airplane over. This is why base-to-final overshoots are dangerous."
```

## Legal, guidance, or rule of thumb?

> [!legal] Legal requirements in this lesson
> None. On the checkride, stalls are graded against the ACS (Area VII, Slow Flight and Stalls).

> [!guidance] FAA guidance in this lesson
> The recovery template, "stall at any airspeed, attitude, or power," impending vs. full stall, and the warning that stall systems can fail all come from the Airplane Flying Handbook, chapter 5. The typical 16–20° critical angle comes from PHAK chapter 5.

> [!thumb] Rules of thumb in this lesson
> **"Push first."** It's a memory aid for the first recovery step, not a substitute for the full procedure.

## Before you go

- A **stall** happens when the wing exceeds its **critical angle of attack**. It can happen **at any airspeed, attitude, or power**.
- **Warning signs:** horn or light, buffet, mushy controls, high nose with falling airspeed.
- **Recovery starts with reducing angle of attack**, then wings level, power, and a return to the flight path without a secondary stall.
- Low and slow in a steep turn near the ground is where stalls kill. Go around early.

Next: [[AERO-03 Load factor and turning flight]]

## Sources

- [[02 Source Index#PHAK-5|PHAK ch. 5]], pp. 5-3, 5-25 to 5-27 — critical angle of attack (16°–20° typical); stall at any speed or attitude. Checked 2026-12-01.
- [[02 Source Index#AFH-5|AFH ch. 5]], pp. 5-3, 5-9, 5-12, 5-13 — any airspeed, attitude, or power; impending vs. full stall; warning systems can fail. Checked 2026-12-01.
- [[02 Source Index#AFH-5|AFH ch. 5]], pp. 5-15 to 5-16 — stall recovery template; p. 5-18 — secondary stall. Checked 2026-12-01.
