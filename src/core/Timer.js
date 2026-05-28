export default class Timer {
  constructor(initialSeconds = 0) {
    this.elapsed = initialSeconds;
    this.running = false;
    this.lastTick = 0;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTick = Date.now();
  }

  pause() {
    if (!this.running) return;
    this.running = false;
    this.elapsed += Math.floor((Date.now() - this.lastTick) / 1000);
  }

  resume() {
    this.start();
  }

  getSeconds() {
    if (this.running) {
      return this.elapsed + Math.floor((Date.now() - this.lastTick) / 1000);
    }
    return this.elapsed;
  }

  reset() {
    this.elapsed = 0;
    this.running = false;
    this.lastTick = 0;
  }

  setElapsed(seconds) {
    this.elapsed = seconds;
  }
}
