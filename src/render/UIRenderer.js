import adapter from '../utils/adapter.js';
import { COLORS, FONT } from '../config.js';
import { roundRect } from '../utils/drawing.js';

export default class UIRenderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  drawTimer(seconds, x, y) {
    const ctx = this.ctx;
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    const text = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;

    ctx.font = `${FONT.body}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.textFixed;
    ctx.fillText(text, x, y);
  }

  drawLevelInfo(levelId, difficulty, x, y) {
    const ctx = this.ctx;
    const diffNames = { beginner: '入门', easy: '简单', medium: '中等', hard: '困难', expert: '专家' };
    const text = `第${levelId}关 · ${diffNames[difficulty] || difficulty}`;

    ctx.font = `bold ${FONT.body}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.textFixed;
    ctx.fillText(text, x, y);
  }

  drawButton(text, x, y, w, h, primary = true) {
    const ctx = this.ctx;
    const radius = adapter.px(8);

    ctx.fillStyle = primary ? COLORS.buttonPrimary : COLORS.keyboardKey;
    roundRect(ctx, x, y, w, h, radius);
    ctx.fill();

    ctx.font = `bold ${FONT.body}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = primary ? COLORS.buttonText : COLORS.textFixed;
    ctx.fillText(text, x + w / 2, y + h / 2);

    return { x, y, w, h };
  }

  drawDialog(title, content, buttons) {
    const ctx = this.ctx;
    const { screenWidth, screenHeight, px } = adapter;

    ctx.fillStyle = COLORS.dialogOverlay;
    ctx.fillRect(0, 0, screenWidth, screenHeight);

    const dw = screenWidth * 0.8;
    const dh = px(300);
    const dx = (screenWidth - dw) / 2;
    const dy = (screenHeight - dh) / 2;

    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, dx, dy, dw, dh, px(16));
    ctx.fill();

    ctx.font = `bold ${FONT.title}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.textFixed;
    ctx.fillText(title, dx + dw / 2, dy + px(50));

    ctx.font = `${FONT.body}px Arial`;
    ctx.fillStyle = COLORS.toolbarIcon;
    ctx.fillText(content, dx + dw / 2, dy + px(120));

    const btnW = px(180);
    const btnH = px(70);
    const btnGap = px(20);
    const totalBtnW = buttons.length * btnW + (buttons.length - 1) * btnGap;
    const btnStartX = dx + (dw - totalBtnW) / 2;
    const btnY = dy + dh - px(100);

    const hitAreas = [];
    buttons.forEach((btn, i) => {
      const bx = btnStartX + i * (btnW + btnGap);
      this.drawButton(btn.text, bx, btnY, btnW, btnH, btn.primary !== false);
      hitAreas.push({ ...btn, x: bx, y: btnY, w: btnW, h: btnH });
    });

    return hitAreas;
  }

  drawToast(text, alpha = 1) {
    const ctx = this.ctx;
    const { screenWidth, screenHeight, px } = adapter;

    ctx.globalAlpha = alpha;
    ctx.font = `${FONT.body}px Arial`;
    const tw = ctx.measureText(text).width + px(40);
    const th = px(60);
    const tx = (screenWidth - tw) / 2;
    const ty = screenHeight * 0.4;

    ctx.fillStyle = COLORS.toastBg;
    roundRect(ctx, tx, ty, tw, th, px(8));
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.toastText;
    ctx.fillText(text, tx + tw / 2, ty + th / 2);

    ctx.globalAlpha = 1;
  }

  drawStars(count, x, y, size) {
    const ctx = this.ctx;
    const gap = size * 0.3;

    for (let i = 0; i < 3; i++) {
      ctx.font = `${size}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = i < count ? COLORS.starActive : COLORS.starInactive;
      ctx.fillText('★', x + i * (size + gap), y);
    }
  }

  drawHintBadge(count, x, y) {
    const ctx = this.ctx;
    const text = `×${count}`;
    ctx.font = `${adapter.px(20)}px Arial`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.toolbarActive;
    ctx.fillText(text, x, y);
  }
}
