import adapter from '../utils/adapter.js';
import { COLORS, FONT, GAME } from '../config.js';
import { roundRect } from '../utils/drawing.js';

export default class LevelSelectScene {
  constructor() {
    this.manager = null;
    this.scrollY = 0;
    this.touchStartY = 0;
    this.levels = [];
  }

  onEnter() {
    this.scrollY = 0;
    this.buildLevels();
  }

  onExit() {}

  buildLevels() {
    const userData = this.manager.userData.data;
    this.levels = [];

    for (let i = 1; i <= GAME.TOTAL_LEVELS; i++) {
      const completed = userData.completedLevels[String(i)];
      const unlocked = i <= userData.unlockedLevel;
      const skipped = userData.skippedLevels.includes(i);

      this.levels.push({
        id: i,
        unlocked,
        skipped,
        stars: completed ? completed.stars : 0,
        difficulty: i <= GAME.BEGINNER_MAX_LEVEL ? 'beginner' : 'easy'
      });
    }
  }

  update() {}

  render(ctx) {
    const { screenWidth, screenHeight, px } = adapter;

    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, screenWidth, screenHeight);

    // Header
    ctx.font = `bold ${px(36)}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.textFixed;
    ctx.fillText('关卡选择', screenWidth / 2, px(50));

    // Back button
    ctx.font = `${px(32)}px Arial`;
    ctx.textAlign = 'left';
    ctx.fillText('←', px(20), px(50));

    // Grid
    const cols = 5;
    const cellW = px(110);
    const cellH = px(120);
    const gap = px(16);
    const totalW = cols * cellW + (cols - 1) * gap;
    const startX = (screenWidth - totalW) / 2;
    const startY = px(100) - this.scrollY;

    for (let i = 0; i < this.levels.length; i++) {
      const level = this.levels[i];
      const row = Math.floor(i / cols);
      const col = i % cols;
      const x = startX + col * (cellW + gap);
      const y = startY + row * (cellH + gap);

      if (y + cellH < 0 || y > screenHeight) continue;

      // Cell background
      if (!level.unlocked) {
        ctx.fillStyle = '#E8E8E8';
      } else if (level.stars > 0) {
        ctx.fillStyle = '#E8F5E9';
      } else if (level.skipped) {
        ctx.fillStyle = '#FFF3E0';
      } else {
        ctx.fillStyle = '#FFFFFF';
      }
      roundRect(ctx, x, y, cellW, cellH, px(8));
      ctx.fill();
      ctx.strokeStyle = COLORS.gridLine;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Level number
      ctx.font = `bold ${px(28)}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = level.unlocked ? COLORS.textFixed : '#BDBDBD';
      ctx.fillText(String(level.id), x + cellW / 2, y + cellH * 0.4);

      // Stars
      if (level.stars > 0) {
        ctx.font = `${px(16)}px Arial`;
        for (let s = 0; s < 3; s++) {
          ctx.fillStyle = s < level.stars ? COLORS.starActive : COLORS.starInactive;
          ctx.fillText('★', x + cellW * 0.3 + s * px(18), y + cellH * 0.75);
        }
      } else if (!level.unlocked) {
        ctx.font = `${px(20)}px Arial`;
        ctx.fillStyle = '#BDBDBD';
        ctx.fillText('🔒', x + cellW / 2, y + cellH * 0.75);
      }
    }
  }

  onTouchStart(x, y) {
    this.touchStartY = y;
  }

  onTouchEnd(x, y) {
    const { px } = adapter;
    const dy = y - this.touchStartY;

    // Scroll
    if (Math.abs(dy) > 10) {
      this.scrollY = Math.max(0, this.scrollY - dy);
      return;
    }

    // Back button
    if (x < px(80) && y < px(80)) {
      this.manager.switchTo('home');
      return;
    }

    // Level tap
    const cols = 5;
    const cellW = px(110);
    const cellH = px(120);
    const gap = px(16);
    const { screenWidth } = adapter;
    const totalW = cols * cellW + (cols - 1) * gap;
    const startX = (screenWidth - totalW) / 2;
    const startY = px(100) - this.scrollY;

    for (let i = 0; i < this.levels.length; i++) {
      const level = this.levels[i];
      if (!level.unlocked) continue;
      const row = Math.floor(i / cols);
      const col = i % cols;
      const lx = startX + col * (cellW + gap);
      const ly = startY + row * (cellH + gap);

      if (x >= lx && x <= lx + cellW && y >= ly && y <= ly + cellH) {
        this.manager.switchTo('game', { levelId: level.id });
        return;
      }
    }
  }
}
