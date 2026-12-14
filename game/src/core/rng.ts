// Seeded PRNG (mulberry32). Deterministic randomness keeps battles reproducible
// and makes replays / online play possible later.

export function mulberry32Step(state: number): [value: number, next: number] {
  const next = (state + 0x6d2b79f5) | 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

export type Rng = () => number;

/** A standalone generator, e.g. for map generation. */
export function makeRng(seed: number): Rng {
  let s = seed | 0;
  return () => {
    const [v, n] = mulberry32Step(s);
    s = n;
    return v;
  };
}

/** Draw from the RNG stored in the game state (mutates state.rng). */
export function rand(holder: { rng: number }): number {
  const [v, n] = mulberry32Step(holder.rng);
  holder.rng = n;
  return v;
}

export function randInt(r: Rng, min: number, maxInclusive: number): number {
  return min + Math.floor(r() * (maxInclusive - min + 1));
}

export function pick<T>(r: Rng, arr: readonly T[]): T {
  return arr[Math.floor(r() * arr.length)];
}

/** Stable per-tile hash in [0,1) for visual variation. */
export function tileHash(x: number, y: number, salt = 0): number {
  return mulberry32Step((x * 73856093) ^ (y * 19349663) ^ (salt * 83492791))[0];
}
