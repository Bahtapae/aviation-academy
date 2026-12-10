# Test Yourself flight model: measured against the Cessna 172S POH

Written by `walkaround/check-ty.mjs`. 2,550 lb, ISA, no wind unless the row says otherwise. A scripted test pilot flies each row through the same controls the student uses.

| Check | Our model | POH / reference | Result | Note |
|---|---|---|---|---|
| Full-throttle static RPM, brakes held | 2359 RPM | 2,300 to 2,400 RPM | pass | POH Section 2, engine limits (static run-up) |
| Idle RPM, throttle closed, on the ground | 654 RPM | about 600 RPM | pass | POH Section 4, Warm Up: "idles (approximately 600 RPM)" |
| Stall speed, flaps up, power off | 54.7 KCAS (50.0 KIAS) | 53 KCAS (48 KIAS) | pass | POH Performance Specifications; QRH 48 KIAS |
| Stall speed, flaps 30, power off | 49.6 KCAS (42.1 KIAS) | 48 KCAS (40 KIAS) | pass | POH Performance Specifications; QRH 40 KIAS |
| Short-field takeoff: ground roll | 976 ft (lift-off 53 KIAS) | 960 ft | pass | POH specs, 2,550 lb, sea level, flaps 10 |
| Short-field takeoff: total over 50 ft | 1860 ft (57 KIAS at 50 ft) | 1,630 ft (56 KIAS) | pass | POH specs and QRH |
| Climb at Vy 74 KIAS, full throttle, sea level | 714 ft/min (74 KIAS, 2446 RPM) | 730 ft/min | pass | POH specs |
| Right rudder the test pilot holds in that climb | 9 % of travel | some right rudder | pass | left-turning tendencies |
| Cruise at 8,500 ft, 75% power | 125 KTAS (132 BHP, 2664 RPM) | 124 KTAS | pass | POH specs |
| Full throttle, level at 8,500 ft | 125 KTAS, 2664 RPM | below 2,700 RPM red line | pass | informational |
| Glide at 68 KIAS, flaps up, throttle closed, no wind | 1.38 nm per 1,000 ft (-921 ft/min, 719 RPM) | POH Fig. 3-1 is a chart (not read as numbers); often quoted as about 1.5 | reported | POH Section 3, Figure 3-1 conditions read: 68 KIAS, propeller windmilling, flaps up, zero wind. Here the engine idles. |
| Short-field landing: ground roll, maximum braking | 592 ft (touchdown 52 KIAS, 323 ft/min) | 575 ft | pass | POH specs, flaps 30, 61 KIAS |
| Short-field landing: total from 50 ft | 1081 ft (58 KIAS at 50 ft) | 1,335 ft | pass | POH specs |
| Roll rate, full aileron at 90 KIAS | 39 deg/s; 0 to 30 deg bank in 0.9 s | no POH figure | reported | reported only |
| Trimmed level (60% throttle, 111 KIAS), then hands off for 60 s | alt within 4 ft; heading -12 deg; bank -2 deg | stays roughly level | pass | trim -55%, yoke before release -0.1% |
| Taxi: speed after 30 s at about 1,000 RPM | 7.6 kt at 1010 RPM (keeps rising) | brakes or less power needed | reported | POH Section 4: 800 to 1,000 RPM recommended for ground operations |
| Taxi: turn with full rudder (nose wheel 10 deg) | circle about 19 m across at 1.1 kt | POH turning diameter not read | reported | nose wheel steering only, no brakes |
| Same 45 s flight at 30, 60 and 144 frames/s | positions differ by 0.0e+0 m | identical (fixed 240 Hz step) | pass | at 60 fps: 58 KIAS, 4 m up, heading 296 |

14 pass, 0 fail, 4 reported only.
