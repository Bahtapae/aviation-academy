// Timing helpers shared by the demo modes: every frame is a pure function of t.
export const clamp01 = (k) => Math.max(0, Math.min(1, k));
export const seg = (t, a, b) => (b <= a ? (t >= a ? 1 : 0) : clamp01((t - a) / (b - a)));
export const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const easeOut = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 3));
export const lerp = (a, b, k) => a + (b - a) * k;
