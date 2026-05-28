export default class HistoryStack {
  constructor(maxSize = 50) {
    this.stack = [];
    this.index = -1;
    this.maxSize = maxSize;
  }

  push(action) {
    this.stack = this.stack.slice(0, this.index + 1);
    this.stack.push(action);
    if (this.stack.length > this.maxSize) this.stack.shift();
    this.index = this.stack.length - 1;
  }

  undo() {
    if (this.index < 0) return null;
    return this.stack[this.index--];
  }

  redo() {
    if (this.index >= this.stack.length - 1) return null;
    return this.stack[++this.index];
  }

  canUndo() { return this.index >= 0; }
  canRedo() { return this.index < this.stack.length - 1; }

  clear() {
    this.stack = [];
    this.index = -1;
  }

  serialize() {
    return { stack: this.stack, index: this.index };
  }

  restore(data) {
    this.stack = data.stack || [];
    this.index = data.index !== undefined ? data.index : -1;
  }
}
