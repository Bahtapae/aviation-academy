---
id: reading-performance-tables
title: Reading performance tables
summary: "Know which number you're reading: ground roll or total distance to clear 50 ft. Plan with the 50-ft total when anything is ahead. Interpolate between rows and columns, or round up to the next higher altitude and temperature to be conservative."
lessons: [PERF-01]
acs: [PA.I.F.K1, PA.I.F.S2]
---

# Reading performance tables

- **Ground roll:** brake release to liftoff.
- **Total to clear 50 ft:** brake release until 50 ft up. **Use this when there's anything beyond the runway.**
- **Interpolate:** proportionally between rows (altitude) and columns (temperature). Do one direction, then the other.
- **Round up:** use the next higher altitude and temperature. It's faster and always conservative.

**Interpolation pattern:** value = low + fraction × (high − low), where fraction = how far you are between the two rows or columns (for example, 28 °C between 20 and 30 is 0.8).

Taught in: [[PERF-01 Reading takeoff performance data]]
Related: [[Wind and surface effects]]
Sources: [[02 Source Index#PHAK-11|PHAK 11-20 to 11-22]]

## Review questions

```quiz
id: reading-performance-tables-R1
prompt: "At sea level, a takeoff chart shows a ground roll / total distance of 905 / 1,565 ft at 20 °C and 1,000 / 1,740 ft at 30 °C. What's the interpolated total distance to clear 50 feet at 25 °C?"
choices:
  a: "About 1,650 feet"
  b: "About 950 feet"
  c: "1,740 feet"
answer: a
why:
  a: "Correct. Sea level, 20 °C = 1,565; 30 °C = 1,740. Halfway: (1,565 + 1,740) ÷ 2 ≈ 1,653 feet."
  b: "That's about the ground roll (905 to 1,000), not the total over 50 feet."
  c: "That's the 30 °C figure. It's fine as a conservative round-up, but it isn't the interpolated value."
```

```quiz
id: reading-performance-tables-R2
prompt: "You're short on time and want a quick, safe number from a takeoff table. Today is 2,600 feet pressure altitude and 17 °C. Which row and column do you use?"
choices:
  a: "The 4,000-ft row and the 20 °C column"
  b: "The 2,000-ft row and the 10 °C column"
  c: "The 2,000-ft row and the 20 °C column"
answer: a
why:
  a: "Correct. Rounding up both altitude and temperature always gives a longer, conservative distance."
  b: "Rounding down gives a number shorter than reality. Never round in the optimistic direction."
  c: "Rounding the altitude down makes the result optimistic. Round **both** up."
```
