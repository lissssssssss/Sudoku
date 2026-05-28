import adapter from '../utils/adapter.js';
import { COLORS, FONT } from '../config.js';
import { roundRect } from '../utils/drawing.js';

export default class HomeScene {
  constructor() {
    this.manager = null;
    this.buttons = [];
  }

  onEnter() {
    this.buildButtons();
  }

  onExit() {}

  buildButtons() {
    const { screenWidth, screenHeight, px } = adapter;
    const btnW = px(400);
    const btnH = px(90);
    const gap = px(30);
    const startY = screenHeight * 0.45;
    const x = (screenWidth - btnW) / 2;

    this.buttons = [
      { text: '开始游戏', x, y: startY, w: btnW, h: btnH, action: 'play' },
      { text: '关卡选择', x, y: startY + btnH + gap, w: btnW, h: btnH, action: 'levels' },
      { text: '每日挑战', x, y: startY + (btnH + gap) * 2, w: btnW, h: btnH, action: 'daily', disabled: true },
    ];
  }

  update() {}

  render(ctx) {
    const { screenWidth, screenHeight, px } = adapter;

    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, screenWidth, screenHeight);

    ctx.font = `bold ${px(56)}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.textFixed;
    ctx.fillText('数独', screenWidth / 2, screenHeight * 0.2);

    ctx.font = `${px(24)}px Arial`;
    ctx.fillStyle = COLORS.toolbarIcon;
    ctx.fillText('经典数独 · 挑战你的逻辑思维', screenWidth / 2, screenHeight * 0.28);

    for (const btn of this.buttons) {
      const radius = px(12);
      if (btn.disabled) {
        ctx.fillStyle = '#E0E0E0';
      } else {
        ctx.fillStyle = btn.action === 'play' ? COLORS.buttonPrimary : COLORS.keyboardKey;
      }
      roundRect(ctx, btn.x, btn.y, btn.w, btn.h, radius);
      ctx.fill();

      ctx.font = `bold ${FONT.body}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = btn.action === 'play' ? COLORS.buttonText : COLORS.textFixed;
      if (btn.disabled) ctx.fillStyle = '#9E9E9E';
      ctx.fillText(btn.text, btn.x + btn.w / 2, btn.y + btn.h / 2);

      if (btn.disabled) {
        ctx.font = `${px(18)}px Arial`;
        ctx.fillStyle = '#9E9E9E';
        ctx.fillText('即将开放', btn.x + btn.w / 2, btn.y + btn.h + px(16));
      }
    }
  }

  onTouchStart() {}

  onTouchEnd(x, y) {
    for (const btn of this.buttons) {
      if (btn.disabled) continue;
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        if (btn.action === 'play') {
          const userData = this.manager.userData;
          this.manager.switchTo('game', { levelId: userData.data.unlockedLevel });
        } else if (btn.action === 'levels') {
          this.manager.switchTo('levelSelect');
        }
        return;
      }
    }
  }
}
