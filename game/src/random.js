// Seeded random numbers (mulberry32). Every run of the game is fixed by
// its seed, so a screenshot of seed N always shows the same pass.

// A small string/number hash, so a seed typed as text still works.
export function hashSeed(seed) {
  const s = String(seed);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(a) {
  let t = a >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// A tiny helper bundle so the world builder reads like plain English.
export function makeRng(seed) {
  const rand = mulberry32(hashSeed(seed));
  return {
    next: rand,
    int(min, max) {
      return min + Math.floor(rand() * (max - min + 1));
    },
    pick(arr) {
      return arr[Math.floor(rand() * arr.length)];
    },
    chance(p) {
      return rand() < p;
    },
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
}
