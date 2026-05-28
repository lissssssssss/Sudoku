export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export class Tween {
  constructor(from, to, duration, easingFn = easeOutCubic) {
    this.from = from;
    this.to = to;
    this.duration = duration;
    this.easingFn = easingFn;
    this.startTime = Date.now();
    this.done = false;
  }

  value() {
    const elapsed = Date.now() - this.startTime;
    if (elapsed >= this.duration) {
      this.done = true;
      return this.to;
    }
    const t = this.easingFn(elapsed / this.duration);
    return this.from + (this.to - this.from) * t;
  }
}
