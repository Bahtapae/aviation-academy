---
id: airspeed-types
title: Indicated, calibrated, and true airspeed
summary: "IAS is what the dial shows. CAS is IAS corrected for instrument and installation error. TAS is CAS corrected for altitude and temperature, about +2% per 1,000 ft. Fly by IAS; navigate by TAS."
lessons: [INS-02]
acs: [PA.I.G.K1h]
---

# Indicated, calibrated, and true airspeed

- **IAS:** read directly from the airspeed indicator.
- **CAS:** IAS corrected for instrument and installation error, which is usually largest at low speeds. Use the handbook's table.
- **TAS:** CAS corrected for altitude and non-standard temperature. Your real speed through the air.
- **Rule of thumb (PHAK):** TAS ≈ CAS + 2% per 1,000 ft.

**Why it matters:** the wing and the airspeed indicator both respond to the same air pressure, so **stall and approach speeds stay the same in IAS** at any altitude. True airspeed matters for navigation and for how much runway you use.

Taught in: [[INS-02 Airspeed markings and V-speeds]]
Related: [[Density altitude]]
Sources: [[02 Source Index#PHAK-8|PHAK 8-8, 8-9]]

## Review questions

```quiz
id: airspeed-types-R1
prompt: "Which airspeed is indicated airspeed corrected for instrument and installation error?"
choices:
  a: "Calibrated airspeed (CAS)"
  b: "True airspeed (TAS)"
  c: "Groundspeed"
answer: a
why:
  a: "Correct. CAS removes the errors built into the instrument and how it's installed."
  b: "TAS goes one step further, correcting CAS for altitude and temperature."
  c: "Groundspeed is TAS corrected for wind: your speed over the ground."
```

```quiz
id: airspeed-types-R2
prompt: "At 6,000 feet, you fly the same indicated approach speed you use at sea level. Compared with sea level, your true airspeed is:"
choices:
  a: "About 12% higher"
  b: "The same"
  c: "About 12% lower"
answer: a
why:
  a: "Correct. Using the PHAK's rule of thumb, 2% × 6 = 12%. Same IAS, higher TAS, and a higher groundspeed in calm wind."
  b: "Indicated is the same, but the thinner air means you're moving faster through it."
  c: "True airspeed is higher at altitude for the same indicated airspeed, not lower."
```
