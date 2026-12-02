---
id: INS-01
title: The pitot-static instruments
module: Atmosphere and instruments
phase: 1
order: 4
minutes: 14
prerequisites: [ATM-01]
concepts: [pitot-static-system, altimeter-errors, pitot-static-blockages]
acs: [PA.I.G.K1h, PA.I.G.K2, PA.I.G.R1]
checked: 2026-12-01
decision: "Climbing out with constant pitch and power, your airspeed keeps creeping up. Do you believe it?"
---

# The pitot-static instruments

## The decision

> [!decision] Can you trust that needle?
> You're climbing out with a steady pitch attitude and full power. The airspeed indicator, which normally settles down in a climb, keeps creeping **up** the higher you go. Nothing else has changed. Do you believe it?

## What you'll be able to do

- **Explain** which instruments use pitot pressure, static pressure, or both, and what each one does when that source is blocked.
- **Decide** which instrument is lying from the pattern of readings, and what to do about it.
- **Practice with your instructor:** find the pitot tube, its drain hole, the static port, and the alternate static source (if equipped) on your airplane during preflight, and see how pitot heat is checked.

## Predict

```quiz
id: INS-01-P
kind: predict
concept: pitot-static-blockages
prompt: "During a climb, the airspeed indicator increases steadily even though pitch and power haven't changed. Most likely:"
choices:
  a: "The airplane is really accelerating"
  b: "The pitot tube's ram-air opening and drain hole are both blocked"
  c: "The static port is blocked"
answer: b
why:
  a: "With constant pitch and power in a climb, airspeed doesn't keep increasing. Something is off with the instrument."
  b: "Correct. With the pitot tube sealed, the airspeed indicator stops measuring airspeed and starts acting like an altimeter, reading higher as you climb."
  c: "A blocked static port makes the airspeed read **low** in a climb, not high."
```

## 1. Two pressures, three instruments

Three instruments are driven by air pressure, which comes from two sources:

- The **pitot tube** points into the wind and senses **ram pressure**: the air being pushed into it plus the surrounding pressure.
- The **static port**, usually a small hole on the side of the fuselage, senses the surrounding **static pressure** only.

![[pitot-static-system.svg]]

| Instrument | Uses | How it works |
|---|---|---|
| **Airspeed indicator** | Pitot **and** static | Compares ram pressure with static pressure. The difference grows with airspeed. |
| **Altimeter** | Static only | A barometer: sealed wafers expand as static pressure drops, and the needle shows altitude. |
| **Vertical speed indicator** | Static only | Measures how fast static pressure is changing, as a rate of climb or descent. |

```quiz
id: INS-01-Q1
kind: check
concept: pitot-static-system
prompt: "Which instrument uses BOTH pitot and static pressure?"
choices:
  a: "The airspeed indicator"
  b: "The altimeter"
  c: "The vertical speed indicator"
answer: a
why:
  a: "Correct. It needs both to find the difference between ram and static pressure."
  b: "The altimeter only needs static pressure, because it's a barometer."
  c: "The VSI only needs static pressure, because it measures how fast that pressure changes."
```

## 2. The altimeter is a barometer

Because the altimeter measures pressure, it can only show correct altitude if you tell it today's sea-level pressure. That's the **altimeter setting** you dial into the small window, from the latest weather report or air traffic control.

If you fly toward lower pressure and don't update the setting, the altimeter thinks you've climbed, so it reads **higher than you really are**. The PHAK's memory aid: **"From high to low, look out below."** Roughly, each 0.01 inHg of error is 10 feet, so 0.30 inHg is about 300 feet.

Temperature does something similar. In air **colder** than standard, you're **lower** than the altimeter shows, even with the correct setting (PHAK 8-4 to 8-5). That matters most when you need to clear terrain.

```quiz
id: INS-01-Q2
kind: check
concept: altimeter-errors
prompt: "You fly from an area with an altimeter setting of 30.15 toward one with 29.85 and forget to reset. The altimeter reads 3,000 feet. Your true altitude is about:"
choices:
  a: "2,700 feet, lower than indicated"
  b: "3,300 feet, higher than indicated"
  c: "Exactly 3,000 feet"
answer: a
why:
  a: "Correct. You flew from high to low pressure: 30.15 − 29.85 = 0.30 inHg, about 300 feet. The altimeter reads 300 feet too high."
  b: "This is backwards. Lower pressure fools the altimeter into reading high, so you are lower than it says."
  c: "The altimeter is still set to the old pressure, so it's wrong by the difference."
```

## 3. When the pitot tube is blocked

Ice, insects, or a forgotten pitot cover can block the pitot tube. What happens depends on whether the small **drain hole** is also blocked (PHAK 8-10):

- **Ram opening blocked, drain hole open.** The trapped air leaks out the drain, the pitot pressure drops to static pressure, and the airspeed indicator **falls to zero**.
- **Ram opening and drain hole both blocked.** The pressure in the pitot line is trapped. The airspeed indicator **no longer responds to airspeed**. Because static pressure still changes with altitude, it now behaves like an altimeter: it reads **higher as you climb** and **lower as you descend**.

Many airplanes have **pitot heat** to prevent ice. Removing the pitot cover and checking the opening is part of every preflight.

```quiz
id: INS-01-Q3
kind: check
concept: pitot-static-blockages
prompt: "The pitot tube's ram opening ices over, but the drain hole stays open. The airspeed indicator will:"
choices:
  a: "Drop to zero"
  b: "Freeze at the speed it showed when it iced"
  c: "Increase as you climb"
answer: a
why:
  a: "Correct. The trapped pressure escapes through the drain, so the indicator sees no difference between pitot and static, and reads zero."
  b: "A frozen reading happens to the **altimeter** when the static port is blocked."
  c: "That's what happens when the ram opening **and** the drain hole are both blocked."
```

## 4. When the static port is blocked

If the static port is blocked, the old static pressure is trapped inside the system (PHAK 8-11):

- **Altimeter:** freezes at the altitude where the blockage happened.
- **Vertical speed indicator:** shows **zero**, because the pressure isn't changing.
- **Airspeed indicator:** still works off the pitot tube, but compares against the wrong static pressure. It reads **low** when you climb above the blockage altitude and **high** when you descend below it.

Many airplanes have an **alternate static source** inside the cabin. Cabin pressure is a bit lower than outside, so on the alternate source the altimeter and airspeed read **slightly high**, and the VSI briefly shows a climb before settling (PHAK 8-2, 8-3).

```quiz
id: INS-01-Q4
kind: check
concept: pitot-static-blockages
prompt: "The static port ices over at 4,000 feet. You descend to 3,000 feet. The airspeed indicator reads:"
choices:
  a: "Higher than your actual airspeed"
  b: "Lower than your actual airspeed"
  c: "Correctly, because the airspeed indicator only uses the pitot tube"
answer: a
why:
  a: "Correct. Outside pressure rises as you descend, raising the pitot pressure, but the static side still holds the lower 4,000-foot pressure. The bigger difference reads as more airspeed."
  b: "Low readings happen when you climb above the blockage altitude. You descended."
  c: "The airspeed indicator uses both pitot and static pressure, so a static blockage affects it too."
```

## Scenario

Shortly after takeoff, passing about 2,500 feet, you notice the altimeter has stopped moving and the vertical speed indicator reads zero. You're clearly still climbing: the ground is dropping away and the nose is up with climb power set.

```quiz
id: INS-01-S1
kind: scenario
concept: pitot-static-blockages
prompt: "What's blocked, and what's a good first response?"
choices:
  a: "The static port. Open the alternate static source if equipped, and expect slightly high readings."
  b: "The pitot tube. Turn on pitot heat and trust the altimeter."
  c: "Nothing. The instruments are lagging and will catch up."
answer: a
why:
  a: "Correct. A frozen altimeter plus a zero VSI is the signature of a static blockage. The alternate static source gives the instruments a new static pressure, with small errors the handbook lists. Meanwhile, keep flying by pitch attitude and power."
  b: "A pitot blockage affects only the airspeed indicator. The altimeter and VSI don't use the pitot tube, so they wouldn't both freeze."
  c: "The VSI has a short lag, but a stuck altimeter and a zero VSI during a sustained climb point to a blockage, not lag."
```

## Legal, guidance, or rule of thumb?

> [!legal] Legal requirements in this lesson
> None in this lesson. Which instruments must work for a legal VFR flight is covered with aircraft airworthiness in Phase 2 (REG-03).

> [!guidance] FAA guidance in this lesson
> How each instrument works and fails, the alternate static source errors, and "high to low, look out below" all come from PHAK chapter 8.

> [!thumb] Rules of thumb in this lesson
> **About 10 feet per 0.01 inHg** (1,000 feet per inch) for altimeter setting errors. It's an approximation near sea level.

## Before you go

- **Airspeed indicator:** pitot and static. **Altimeter and VSI:** static only.
- **Pitot blocked, drain open:** airspeed goes to zero. **Pitot and drain blocked:** airspeed acts like an altimeter.
- **Static blocked:** altimeter frozen, VSI zero, airspeed low in a climb and high in a descent. Use the **alternate static source** if you have one.
- **High to low, look out below.** Keep the altimeter setting current.

Next: [[INS-02 Airspeed markings and V-speeds]]

## Sources

- [[02 Source Index#PHAK-8|PHAK ch. 8]], p. 8-1 — which instruments use pitot and static pressure. Checked 2026-12-01.
- [[02 Source Index#PHAK-8|PHAK ch. 8]], pp. 8-4 to 8-5 — altimeter setting errors; "high to low, look out below"; cold temperature errors. Checked 2026-12-01.
- [[02 Source Index#PHAK-8|PHAK ch. 8]], pp. 8-10 to 8-11 — pitot and static blockages. Checked 2026-12-01.
- [[02 Source Index#PHAK-8|PHAK ch. 8]], pp. 8-2, 8-3, 8-11 — alternate static source effects. Checked 2026-12-01.
