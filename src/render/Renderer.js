import adapter from '../utils/adapter.js';

export default class Renderer {
  constructor() {
    this.screenCanvas = canvas;
    this.screenCtx = this.screenCanvas.getContext('2d');

    this.screenCanvas.width = adapter.screenWidth * adapter.dpr;
    this.screenCanvas.height = adapter.screenHeight * adapter.dpr;
    this.screenCtx.scale(adapter.dpr, adapter.dpr);

    this.staticCanvas = tt.createCanvas();
    this.staticCanvas.width = adapter.screenWidth * adapter.dpr;
    this.staticCanvas.height = adapter.screenHeight * adapter.dpr;
    this.staticCtx = this.staticCanvas.getContext('2d');
    this.staticCtx.scale(adapter.dpr, adapter.dpr);

    this.dirty = { static: true, dynamic: true, ui: true };
  }

  markDirty(layer) {
    this.dirty[layer] = true;
  }

  markAllDirty() {
    this.dirty.static = true;
    this.dirty.dynamic = true;
    this.dirty.ui = true;
  }

  clear(ctx, x, y, w, h) {
    ctx.clearRect(x || 0, y || 0, w || adapter.screenWidth, h || adapter.screenHeight);
  }

  compose() {
    this.clear(this.screenCtx);
    this.screenCtx.drawImage(this.staticCanvas, 0, 0, adapter.screenWidth, adapter.screenHeight);
  }
}
