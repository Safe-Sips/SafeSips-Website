// The opening. The drink rises in the eight letters one after the other, like a wave through the word; the last S lets it out into the tube while it is still filling up.
const START = 0.15, STEP = 0.075, RISE = 0.8; // seconds: before the first letter, from letter to letter, and for one letter to fill
const part = (t, from, long) => Math.min(1, Math.max(0, (t - from) / long));

export const FILL = START + 7 * STEP + RISE; // all letters are full
export const LEAD = 2; // the drink sets off this many radii before the end of the last S, where that lies flat

// how full each letter is, t seconds after the opening began: quick at first, then settling
export const level = (t) => Array.from({ length: 8 }, (_, i) => 1 - (1 - part(t, START + i * STEP, RISE)) ** 2);
// how freely the drink runs in the tube, 0..1: it opens up once there is drink at the joint, so the front sets off softly; more slowly if it has far to go (px)
export const flow = (t, far) => { const v = part(t, START + 7 * STEP - 0.04, Math.min(1, Math.max(0.4, far / 1600))); return v * v * (3 - 2 * v); };
