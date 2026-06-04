import adapter from '../utils/adapter.js';
import { COLORS, FONT, GAME } from '../config.js';
import { roundRect } from '../utils/drawing.js';

export default class ResultScene {
  constructor() {
    this.manager = null;
    this.levelId = 0;
    this.stars = 0;
    this.elapsed = 0;
    this.hintsUsed = 0;
    this.errorCount = 0;
    this.score = 0;
    this.isFromInvite = false;
    this.buttons = [];
  }

  onEnter(params) {
    this.levelId = params.levelId;
    this.stars = params.stars;
    this.elapsed = params.elapsed;
    this.hintsUsed = params.hintsUsed;
    this.errorCount = params.errorCount || 0;
    this.score = params.score || 0;
    this.isFromInvite = this.manager.isFromInvite || false;
    this.buildButtons();
  }

  onExit() {}

  buildButtons() {
    const { screenWidth, screenHeight, px } = adapter;
    const btnW = px(200);
    const btnH = px(80);
    const gap = px(20);
    const totalW = 3 * btnW + 2 * gap;
    const startX = (screenWidth - totalW) / 2;
    const y = screenHeight * 0.7;

    this.buttons = [
      { text: '重玩', x: startX, y, w: btnW, h: btnH, action: 'replay', primary: false },
      { text: '下一关', x: startX + btnW + gap, y, w: btnW, h: btnH, action: 'next', primary: true },
      { text: '分享', x: startX + (btnW + gap) * 2, y, w: btnW, h: btnH, action: 'share', primary: false },
    ];
  }

  update() {}

  render(ctx) {
    const { screenWidth, screenHeight, px } = adapter;

    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, screenWidth, screenHeight);

    // Title
    ctx.font = `bold ${px(48)}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.textFixed;
    ctx.fillText('恭喜通关！', screenWidth / 2, screenHeight * 0.2);

    // Stars
    const starSize = px(50);
    for (let i = 0; i < 3; i++) {
      ctx.font = `${starSize}px Arial`;
      ctx.fillStyle = i < this.stars ? COLORS.starActive : COLORS.starInactive;
      ctx.fillText('★', screenWidth / 2 - starSize * 1.5 + i * starSize * 1.3, screenHeight * 0.32);
    }

    // Stats
    const min = Math.floor(this.elapsed / 60);
    const sec = this.elapsed % 60;
    ctx.font = `${FONT.body}px Arial`;
    ctx.fillStyle = COLORS.toolbarIcon;
    ctx.fillText(`第 ${this.levelId} 关`, screenWidth / 2, screenHeight * 0.40);
    ctx.fillText(`用时 ${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`, screenWidth / 2, screenHeight * 0.47);
    ctx.fillText(`错误 ${this.errorCount} 次  |  提示 ${this.hintsUsed} 次`, screenWidth / 2, screenHeight * 0.54);

    // Score
    ctx.font = `bold ${px(36)}px Arial`;
    ctx.fillStyle = COLORS.buttonPrimary;
    ctx.fillText(`综合得分：${this.score}`, screenWidth / 2, screenHeight * 0.63);

    // Buttons
    for (const btn of this.buttons) {
      ctx.fillStyle = btn.primary ? COLORS.buttonPrimary : COLORS.keyboardKey;
      roundRect(ctx, btn.x, btn.y, btn.w, btn.h, px(8));
      ctx.fill();

      ctx.font = `bold ${FONT.body}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = btn.primary ? COLORS.buttonText : COLORS.textFixed;
      ctx.fillText(btn.text, btn.x + btn.w / 2, btn.y + btn.h / 2);
    }
  }

  onTouchStart() {}

  onTouchEnd(x, y) {
    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        if (btn.action === 'replay') {
          this.manager.switchTo('game', { levelId: this.levelId });
        } else if (btn.action === 'next') {
          const nextLevel = Math.min(this.levelId + 1, GAME.TOTAL_LEVELS);
          this.manager.switchTo('game', { levelId: nextLevel });
        } else if (btn.action === 'share') {
          this.manager.shareService.share(this.levelId, this.stars, this.elapsed, this.score, this.isFromInvite);
        }
        return;
      }
    }
  }
}
