---
id: MAP
title: Curriculum map — Private Pilot Airplane (ASEL)
checked: 2026-12-01
---

# Curriculum map

**Goal:** take someone with no aviation background to the point where they can pass the FAA Private Pilot Airplane knowledge test, hold their own in the oral portion of the checkride, and understand *why* they do what they do in the airplane.

**Standard used:** FAA-S-ACS-6C, *Private Pilot for Airplane Category ACS*, effective May 31, 2024 → [[02 Source Index#ACS-6C]]

Start here → [[GS-01 The path to your certificate]]

Related notes: [[01 Milestones]] · [[02 Source Index]] · [[03 Learning Design]] · [[04 How to use this vault]] · [[R00 Research Map]] (what students struggle with) · [[Glossary]] · [[Mnemonics and memory aids]]

## How the curriculum is built

- **40 lessons in 9 modules**, each with a stable ID (e.g. `ATM-02`). IDs never change, even if titles do.
- Every lesson lists its **prerequisites**, the **ACS elements** it supports, its **concepts**, and its **sources**.
- Every practice question is tagged with **one concept**. A missed question points to that concept note.
- Lessons marked ✅ exist now. The rest are planned and will be built in the phase shown.

## Dependency overview

```mermaid
graph LR
  GS01[GS-01 Path] --> REG01[REG-01 Certificates]
  ATM01[ATM-01 Atmosphere] --> ATM02[ATM-02 Pressure & density alt]
  ATM01 --> INS01[INS-01 Pitot-static]
  INS01 --> INS02[INS-02 Airspeed markings]
  ATM01 --> AERO01[AERO-01 Lift]
  AERO01 --> AERO02[AERO-02 Stalls]
  INS02 --> AERO02
  AERO02 --> AERO03[AERO-03 Load factor]
  ATM02 --> PERF01[PERF-01 Performance data]
  AERO01 --> PERF01
  PERF01 --> PERF02[PERF-02 Takeoff decision]
  PERF02 --> PERF03[PERF-03 Landing performance]
  PERF01 --> PERF04[PERF-04 Weight & balance]
  ATM01 --> WX01[WX-01 Clouds & fronts]
  NAV01[NAV-01 Sectional] --> ASP01[ASP-01 Airspace]
  ASP01 --> ASP02[ASP-02 VFR minimums]
  WX01 --> WX03[WX-03 METAR/TAF]
  WX03 --> WX05[WX-05 Go/no-go]
  ASP02 --> WX05
  WX05 --> NAV04[NAV-04 Cross-country]
  PERF04 --> NAV04
  NAV04 --> CHK01[CHK-01 Checkride]
```

## All lessons

| ID | Lesson | Phase | Prerequisites | ACS (Area.Task / element) |
|---|---|---|---|---|
| GS-01 | ✅ [[GS-01 The path to your certificate\|The path to your certificate]] | 1 | — | PA.I.A.K1, PA.I.A.K2 |
| ATM-01 | ✅ [[ATM-01 The standard atmosphere\|The standard atmosphere]] | 1 | — | PA.I.F.K2a, PA.I.C.K3a, PA.I.C.K3c |
| ATM-02 | ✅ [[ATM-02 Pressure altitude and density altitude\|Pressure altitude and density altitude]] | 1 | ATM-01 | PA.I.F.K2a, PA.IV.A.K1, PA.VII.B.R6 |
| INS-01 | ✅ [[INS-01 The pitot-static instruments\|The pitot-static instruments]] | 1 | ATM-01 | PA.I.G.K1h, PA.I.G.K2, PA.I.G.R1 |
| INS-02 | ✅ [[INS-02 Airspeed markings and V-speeds\|Airspeed markings and V-speeds]] | 1 | INS-01 | PA.I.G.K1h, PA.I.F.R2, PA.V.A.K2c |
| AERO-01 | ✅ [[AERO-01 Four forces and how a wing makes lift\|Four forces and how a wing makes lift]] | 1 | ATM-01 | PA.I.F.K3, PA.VII.B.K1 |
| AERO-02 | ✅ [[AERO-02 Stalls and the critical angle of attack\|Stalls and the critical angle of attack]] | 1 | AERO-01, INS-02 | PA.VII.B.K1, PA.VII.B.K2, PA.VII.B.K4, PA.VII.B.R2, PA.VII.B.R4 |
| AERO-03 | ✅ [[AERO-03 Load factor and turning flight\|Load factor and turning flight]] | 1 | AERO-02 | PA.V.A.K2c, PA.V.A.K2d, PA.VII.B.R5 |
| PERF-01 | ✅ [[PERF-01 Reading takeoff performance data\|Reading takeoff performance data]] | 1 | ATM-02, AERO-01 | PA.I.F.K1, PA.I.F.K2a, PA.I.F.K2d, PA.I.F.R1, PA.I.F.R3, PA.I.F.S2 |
| PERF-02 | ✅ [[PERF-02 The takeoff decision\|The takeoff decision]] | 1 | PERF-01 | PA.I.F.R1, PA.I.F.R3, PA.IV.A.K1 |
| INS-03 | Gyroscopic instruments and the magnetic compass | 2 | INS-01 | PA.I.G.K1h, PA.I.G.K2, PA.VIII |
| AERO-04 | Stability, left-turning tendencies, and spins | 2 | AERO-02 | PA.I.F.K3, PA.VII.D |
| PERF-03 | Landing performance and runway conditions | 2 | PERF-02 | PA.I.F.S2, PA.IV.B, PA.IV.F |
| PERF-04 | Weight and balance | 2 | PERF-01 | PA.I.F.K2e, PA.I.F.K2f, PA.I.F.S1 |
| SYS-01 | Engine, propeller, ignition, and carburetor ice | 2 | ATM-02 | PA.I.G.K1c, PA.II.C |
| SYS-02 | Fuel, oil, and electrical systems | 2 | SYS-01 | PA.I.G.K1e, PA.I.G.K1f, PA.I.G.K2 |
| REG-01 | Pilot certificates, medicals, and privileges | 2 | GS-01 | PA.I.A.K1–K5 |
| REG-02 | Currency, required documents, and logbooks | 2 | REG-01 | PA.I.A.K1, PA.I.A.K4, PA.I.A.R1 |
| REG-03 | Airworthiness: documents, inspections, inoperative equipment | 2 | REG-01 | PA.I.B |
| ADM-01 | Aeronautical decision-making and risk management | 2 | GS-01 | Risk elements across Areas (e.g. PA.I.A.R1, PA.I.F.R3) |
| NAV-01 | Reading the sectional chart | 3 | GS-01 | PA.I.D, PA.I.E |
| APT-01 | Airport signs, markings, and lighting | 3 | — | PA.III.A, PA.II.D |
| APT-02 | Traffic patterns, radio calls, and light signals | 3 | APT-01 | PA.III.A, PA.III.B |
| ASP-01 | Airspace classes | 3 | NAV-01 | PA.I.E.K1 |
| ASP-02 | VFR weather minimums | 3 | ASP-01 | PA.I.E.K1 |
| ASP-03 | Special-use airspace, TFRs, and collision avoidance | 3 | ASP-01 | PA.I.E |
| WX-01 | Stability, clouds, air masses, and fronts | 3 | ATM-01 | PA.I.C.K3a–K3f |
| WX-02 | Weather hazards: thunderstorms, icing, fog, wind shear | 3 | WX-01 | PA.I.C.K3g–K3l |
| WX-03 | METARs and TAFs | 3 | WX-01 | PA.I.C.K2a, PA.I.C.K2c |
| WX-04 | Graphical forecasts, PIREPs, winds aloft, advisories | 3 | WX-03 | PA.I.C.K1, PA.I.C.K2b, PA.I.C.K2d–K2g |
| WX-05 | The weather go/no-go decision | 4 | WX-02, WX-04, ASP-02 | PA.I.C (risk elements) |
| REG-04 | Operating rules: right-of-way, altitudes, fuel, alcohol | 4 | REG-01 | PA.I.H.K2, PA.I.D |
| NAV-02 | Pilotage, dead reckoning, and wind correction | 4 | NAV-01, INS-02 | PA.VI.A, PA.I.D |
| NAV-03 | Electronic navigation: VOR and GPS | 4 | NAV-02 | PA.VI.B |
| NAV-04 | Cross-country planning, diversions, and lost procedures | 4 | NAV-02, PERF-04, WX-05 | PA.I.D, PA.VI.C, PA.VI.D |
| HF-01 | Aeromedical factors and night vision | 4 | ATM-01 | PA.I.H.K1–K3, PA.XI.A |
| MAN-01 | Preflight, takeoffs, landings, and go-arounds to ACS standards | 4 | PERF-03, AERO-04 | PA.II, PA.IV, PA.XII |
| MAN-02 | Slow flight, stalls, steep turns, and ground reference | 4 | AERO-03 | PA.V, PA.VII |
| MAN-03 | Emergency procedures | 4 | SYS-02, AERO-02 | PA.IX |
| CHK-01 | The checkride: oral exam scenarios | 4 | all | All Areas |

## ACS areas and where they're covered

| ACS Area of Operation | Lessons |
|---|---|
| I. Preflight Preparation | GS-01, ATM-01, ATM-02, INS-01–03, AERO-01, PERF-01–04, SYS-01–02, REG-01–04, ADM-01, NAV-01, ASP-01–03, WX-01–05, HF-01 |
| II. Preflight Procedures | SYS-01, APT-01, MAN-01 |
| III. Airport and Seaplane Base Operations | APT-01, APT-02 |
| IV. Takeoffs, Landings, and Go-Arounds | ATM-02, PERF-02, PERF-03, MAN-01 |
| V. Performance and Ground Reference Maneuvers | INS-02, AERO-03, MAN-02 |
| VI. Navigation | NAV-02, NAV-03, NAV-04 |
| VII. Slow Flight and Stalls | AERO-01–04, MAN-02 |
| VIII. Basic Instrument Maneuvers | INS-03 |
| IX. Emergency Operations | MAN-03 |
| X. Multiengine Operations | Not applicable (single-engine land) |
| XI. Night Operations | HF-01 |
| XII. Postflight Procedures | MAN-01 |

Seaplane-only (ASES) and multiengine-only tasks are out of scope.
