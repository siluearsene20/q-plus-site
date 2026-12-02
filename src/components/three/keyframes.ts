/** Interpolation de keyframes avec easing « couture » (smootherstep). */
export type Key<T> = [number, T];

const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

function locate<T>(keys: Key<T>[], t: number): [T, T, number] {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][1], 0];
  const last = keys[keys.length - 1];
  if (t >= last[0]) return [last[1], last[1], 0];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i];
    const [t1, b] = keys[i + 1];
    if (t >= t0 && t <= t1) return [a, b, ease((t - t0) / (t1 - t0))];
  }
  return [last[1], last[1], 0];
}

export function track(keys: Key<number>[], t: number) {
  const [a, b, k] = locate(keys, t);
  return a + (b - a) * k;
}

export function track3(keys: Key<[number, number, number]>[], t: number, out: { set: (x: number, y: number, z: number) => unknown }) {
  const [a, b, k] = locate(keys, t);
  out.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
}

export const range = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
