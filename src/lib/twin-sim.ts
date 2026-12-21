export const HORIZON = 24 * 60;

export type Op<S extends string = string> = { station: S; arrive: number; start: number; end: number; slot: number };

export class Machines {
  free: number[];
  constructor(n: number) {
    this.free = Array.from({ length: Math.min(n, 64) }, () => 0);
  }
  book(arrive: number, duration: number, blocked?: [number, number]) {
    let slot = 0;
    for (let i = 1; i < this.free.length; i += 1) if (this.free[i] < this.free[slot]) slot = i;
    let start = Math.max(arrive, this.free[slot]);
    if (blocked && start < blocked[1] && start + duration > blocked[0]) start = blocked[1];
    const end = start + duration;
    this.free[slot] = end;
    return { start, end, slot };
  }
}

export function busyShare(ops: Op[], capacity: number, horizon = HORIZON) {
  let busy = 0;
  for (const op of ops) busy += Math.max(0, Math.min(op.end, horizon) - Math.min(op.start, horizon));
  return busy / (horizon * capacity);
}

export function mixRoute(index: number, share: number, salt: number) {
  return ((index * salt) % 100) + 0.5 < share;
}
