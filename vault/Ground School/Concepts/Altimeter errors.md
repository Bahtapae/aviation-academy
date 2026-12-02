---
id: altimeter-errors
title: Altimeter errors
summary: "The altimeter is a barometer. Flying toward lower pressure without resetting makes it read too high ('high to low, look out below'). Colder-than-standard air also puts you lower than indicated."
lessons: [INS-01]
acs: [PA.I.G.K1h]
---

# Altimeter errors

- **Pressure:** if you don't update the altimeter setting while flying toward **lower** pressure, the altimeter reads **higher** than your true altitude. About 10 ft per 0.01 inHg.
- **Temperature:** in **colder** than standard air, you're **lower** than indicated, even with the correct setting (PHAK 8-4 to 8-5). In warmer air, higher.
- **Memory aid (PHAK):** "From high to low, or hot to cold, look out below."

Taught in: [[INS-01 The pitot-static instruments]]
Related: [[Pitot-static system]], [[Pressure altitude]]
Sources: [[02 Source Index#PHAK-8|PHAK 8-4, 8-5]]

## Review questions

```quiz
id: altimeter-errors-R1
prompt: "On a much colder-than-standard day, with the correct altimeter setting, your altimeter reads 2,500 feet. Your true altitude is:"
choices:
  a: "Lower than indicated"
  b: "Higher than indicated"
  c: "Exactly as indicated, because the altimeter setting corrects for temperature"
answer: a
why:
  a: "Correct. Cold air is denser, so pressure levels sit closer to the ground. You're lower than the altimeter thinks."
  b: "That's what happens in warmer-than-standard air."
  c: "The altimeter setting corrects for pressure only. Temperature error remains."
```

```quiz
id: altimeter-errors-R2
prompt: "You're flying toward an area of HIGHER pressure and don't update the altimeter setting. Compared with your true altitude, the altimeter reads:"
choices:
  a: "Lower than you really are"
  b: "Higher than you really are"
  c: "Correctly"
answer: a
why:
  a: "Correct. Higher outside pressure makes the altimeter think you've descended. This is the reverse of 'high to low, look out below,' and it's the less dangerous direction."
  b: "That happens when flying toward lower pressure."
  c: "Any change in pressure you haven't dialed in shows up as an altitude error."
```
