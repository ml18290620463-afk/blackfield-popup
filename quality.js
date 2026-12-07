// Device tiering plus a one-way frame-time governor. Nothing here changes what the world looks like: it only decides
// how much work the GPU is asked to do, and it never steps back up (a phone that stuttered once keeps the cheaper path).
const coarse = matchMedia('(pointer: coarse)').matches;
const memory = navigator.deviceMemory || 4;
const cores = navigator.hardwareConcurrency || 4;
// iOS reports neither deviceMemory nor a trustworthy core count, and every iPhone that runs WebGL 2 holds the mid tier;
// the governor still steps down if a frame budget is missed.
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const TIERS = [
  { name: 'low',  dpr: 1.25, pixels: 1.1e6, shadow: 512,  blocker: 6,  filter: 8,  msaa: 0, heroLod: 1, edges: 6,  edgeRadius: 5,  shadowEvery: 2, ao: false },
  // Phones render at 2x with 4x MSAA inside the 2M-pixel budget: at 1.5x without MSAA the alpha-cut cards smear on a 3x
  // screen, which reads as noise. The governor trades resolution back if a device cannot hold the frame budget.
  { name: 'mid',  dpr: 2,    pixels: 2.0e6, shadow: 1024, blocker: 8,  filter: 12, msaa: 4, heroLod: 0, edges: 12, edgeRadius: 7,  shadowEvery: 1, ao: true },
  { name: 'high', dpr: 2,    pixels: 3.0e6, shadow: 2048, blocker: 16, filter: 24, msaa: 4, heroLod: 0, edges: 40, edgeRadius: 16, shadowEvery: 1, ao: true },
];

// Cumulative downgrade steps, applied in order by the governor.
const STEPS = [
  (q) => { q.shadowEvery = 2; },
  (q) => { q.dpr *= 0.8; q.pixels *= 0.64; },
  (q) => { q.edges = 0; q.ao = false; },
  (q) => { q.heroLod = 1; },
  (q) => { q.dpr *= 0.8; q.pixels *= 0.64; q.shadow = 512; q.shadowEvery = 3; },
];

export const Q = { coarse, memory, cores, tier: 2, level: 0 };

export function initQuality(force) {
  const tier = force != null ? force : coarse ? (iOS || !(memory <= 3 || cores <= 4) ? 1 : 0) : 2;
  // The field is a single instanced draw call, so its size follows the original composition (9 across on touch, 14 on a
  // mouse) instead of the tier: a slower phone loses resolution and shadows, not flowers. The portrait entry shot looks
  // past the far edge of a square field, so touch devices get a longer pool along z (see the frame cull in scene.js).
  Object.assign(Q, TIERS[tier], { tier, level: 0, poolX: coarse ? 9 : 14, poolZ: coarse ? 20 : 14 });
  return Q;
}

/** Steps the quality down while the average frame time stays above `budget` seconds; never back up. */
export function createGovernor(budget = 1 / 24) {
  let acc = 0, frames = 0, hold = 2;
  return function sample(dt, onStep) {
    if (!(dt > 0) || dt > 0.25) return;
    acc += dt; frames++;
    if (acc < 1.5) return;
    const avg = acc / frames; acc = 0; frames = 0;
    if (hold > 0) { hold--; return; }
    if (avg > budget && Q.level < STEPS.length) { hold = 2; STEPS[Q.level++](Q); onStep(Q, avg); }
  };
}