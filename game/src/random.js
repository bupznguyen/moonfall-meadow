// A tiny seeded random generator (mulberry32): the same seed always grows
// the same garden, which keeps screenshot scenes and night events repeatable.

export function makeRandom(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random float in [min, max). */
export function range(rand, min, max) {
  return min + rand() * (max - min);
}

/** Random integer in [min, max], both ends included. */
export function intRange(rand, min, max) {
  return min + Math.floor(rand() * (max - min + 1));
}

/** True with probability p. */
export function chance(rand, p) {
  return rand() < p;
}

/** A random element of the array. */
export function pick(rand, items) {
  return items[Math.floor(rand() * items.length)];
}
