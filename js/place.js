// Where the dish stands. No 3D or camera code here, so it can be tested alone. Units: metres, seconds.
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Waits until the phone reports the same spot of the table for a moment, then gives their average. */
export class SpotFinder {
  constructor({ hold = 0.7, spread = 0.025, min = 5 } = {}) { Object.assign(this, { hold, spread, min }); this.reset(); }
  reset() { this.seen = []; }
  add(point, time) {
    if (this.seen.length && time - this.seen[this.seen.length - 1].time > 1.2) this.reset(); // the table was lost for a while
    this.seen.push({ point: [...point], time });
    while (this.seen.length > this.min && time - this.seen[0].time > this.hold + 0.15) this.seen.shift();
    const s = this.seen, mean = [0, 1, 2].map((k) => s.reduce((t, x) => t + x.point[k], 0) / s.length);
    const ready = s.length >= this.min && time - s[0].time >= this.hold && s.every((x) => gap(x.point, mean) < this.spread);
    return { mean, ready };
  }
}

/** Keeps the dish where it was put. The phone keeps correcting its idea of where the table is:
 *  tiny corrections are ignored, bigger ones are followed slowly so the dish never jumps. */
export class Lock {
  constructor(spot, { ignore = 0.006, speed = 2.5, max = 0.25 } = {}) { this.pos = [...spot]; this.spot = [...spot]; this.gliding = false; Object.assign(this, { ignore, speed, max }); }
  /** anchor = position of the phone's own marker for this spot, or null when it is lost */
  update(anchor, dt) {
    if (!anchor) return this.pos;
    if (!this.offset) this.offset = this.pos.map((v, k) => v - anchor[k]);
    const goal = anchor.map((v, k) => v + this.offset[k]), d = gap(goal, this.pos);
    if (d > this.ignore) this.gliding = true;
    if (d < 0.001) this.gliding = false;
    if (this.gliding) { const f = Math.min(1 - Math.exp(-this.speed * dt), this.max * dt / d); this.pos = this.pos.map((v, k) => v + (goal[k] - v) * f); }
    return this.pos;
  }
}
