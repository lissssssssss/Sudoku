import adapter from '../utils/adapter.js';
import { COLORS, FONT } from '../config.js';
import { roundRect } from '../utils/drawing.js';

export default class KeyboardRenderer {
  constructor(ctx) {
    this.ctx = ctx;
    this._layout = null;
    this._toolbarLayout = null;
  }

  getLayout() {
    if (this._layout) return this._layout;

    const { screenWidth, keyboardY, keyboardHeight, px } = adapter;
    const padding = px(12);
    const totalWidth = screenWidth - padding * 2;

    const cols = 5;
    const rows = 2;
    const gap = px(8);
    const keyW = Math.floor((totalWidth - gap * (cols - 1)) / cols);
    const keyH = Math.floor((keyboardHeight * 0.55 - gap) / rows);
    const startX = padding;
    const startY = keyboardY;

    const keys = [];
    for (let i = 1; i <= 9; i++) {
      const row = Math.floor((i - 1) / cols);
      const col = (i - 1) % cols;
      keys.push({
        num: i,
        x: startX + col * (keyW + gap),
        y: startY + row * (keyH + gap),
        w: keyW,
        h: keyH
      });
    }

    this._layout = { keys, keyW, keyH, startX, startY };
    return this._layout;
  }

  getToolbarLayout() {
    if (this._toolbarLayout) return this._toolbarLayout;

    const { screenWidth, px } = adapter;
    const layout = this.getLayout();
    const toolY = layout.startY + layout.keyH * 2 + px(8) * 2 + px(20);
    const toolSize = px(44);
    const gap = px(32);
    const tools = ['undo', 'redo', 'erase', 'note', 'hint'];
    const totalW = tools.length * toolSize + (tools.length - 1) * gap;
    const startX = (screenWidth - totalW) / 2;

    this._toolbarLayout = tools.map((name, i) => ({
      name,
      x: startX + i * (toolSize + gap),
      y: toolY,
      size: toolSize
    }));
    return this._toolbarLayout;
  }

  draw(activeNum, noteMode) {
    const ctx = this.ctx;
    const { keys } = this.getLayout();
    const radius = adapter.px(8);

    for (const key of keys) {
      const isActive = key.num === activeNum;
      ctx.fillStyle = isActive ? COLORS.keyboardKeyActive : COLORS.keyboardKey;
      roundRect(ctx, key.x, key.y, key.w, key.h, radius);
      ctx.fill();

      ctx.font = `bold ${FONT.keyboard}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = COLORS.keyboardText;
      ctx.fillText(String(key.num), key.x + key.w / 2, key.y + key.h / 2);
    }

    const tools = this.getToolbarLayout();
    for (const tool of tools) {
      const isActive = (tool.name === 'note' && noteMode);
      ctx.fillStyle = isActive ? COLORS.toolbarActive : COLORS.toolbarIcon;
      ctx.font = `${Math.floor(tool.size * 0.5)}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const icons = { undo: '↩', redo: '↪', erase: '⌫', note: '✎', hint: '💡' };
      ctx.fillText(icons[tool.name], tool.x + tool.size / 2, tool.y + tool.size / 2);

      ctx.font = `${adapter.px(18)}px Arial`;
      ctx.fillStyle = COLORS.toolbarIcon;
      const labels = { undo: '撤销', redo: '重做', erase: '擦除', note: '笔记', hint: '提示' };
      ctx.fillText(labels[tool.name], tool.x + tool.size / 2, tool.y + tool.size + adapter.px(14));
    }
  }

  hitTest(x, y) {
    const { keys } = this.getLayout();
    for (const key of keys) {
      if (x >= key.x && x <= key.x + key.w && y >= key.y && y <= key.y + key.h) {
        return { type: 'number', value: key.num };
      }
    }

    const tools = this.getToolbarLayout();
    for (const tool of tools) {
      if (x >= tool.x && x <= tool.x + tool.size && y >= tool.y && y <= tool.y + tool.size + adapter.px(20)) {
        return { type: 'tool', value: tool.name };
      }
    }

    return null;
  }
}
