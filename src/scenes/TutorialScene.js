import adapter from '../utils/adapter.js';
import { COLORS, FONT } from '../config.js';
import { roundRect } from '../utils/drawing.js';

const STEPS = [
  {
    title: '欢迎来到数独！',
    content: '数独的规则很简单：\n每行、每列、每个3×3宫格\n内的数字1-9不能重复',
    highlight: null
  },
  {
    title: '填入数字',
    content: '点击空白格子选中它\n然后点击下方数字键盘填入数字',
    highlight: 'cell'
  },
  {
    title: '错误检查',
    content: '如果填错了数字\n冲突的格子会标红提醒你',
    highlight: 'error'
  },
  {
    title: '提示功能',
    content: '遇到困难？选中格子后\n点击💡按钮获取提示\n每天登录赠送3次提示机会',
    highlight: 'hint'
  }
];

export default class TutorialScene {
  constructor() {
    this.manager = null;
    this.step = 0;
    this.onComplete = null;
  }

  onEnter(params) {
    this.step = 0;
    this.onComplete = params.onComplete || null;
  }

  onExit() {}

  update() {}

  render(ctx) {
    const { screenWidth, screenHeight, px } = adapter;
    const stepData = STEPS[this.step];

    // Overlay
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, screenWidth, screenHeight);

    // Dialog box
    const dw = screenWidth * 0.85;
    const dh = px(320);
    const dx = (screenWidth - dw) / 2;
    const dy = (screenHeight - dh) / 2;

    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, dx, dy, dw, dh, px(16));
    ctx.fill();

    // Step indicator
    ctx.font = `${px(20)}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.toolbarIcon;
    ctx.fillText(`${this.step + 1} / ${STEPS.length}`, dx + dw / 2, dy + px(30));

    // Title
    ctx.font = `bold ${px(32)}px Arial`;
    ctx.fillStyle = COLORS.textFixed;
    ctx.fillText(stepData.title, dx + dw / 2, dy + px(75));

    // Content (multi-line)
    ctx.font = `${px(24)}px Arial`;
    ctx.fillStyle = COLORS.toolbarIcon;
    const lines = stepData.content.split('\n');
    lines.forEach((line, i) => {
      ctx.fillText(line, dx + dw / 2, dy + px(130) + i * px(36));
    });

    // Buttons
    const btnW = px(160);
    const btnH = px(60);
    const btnY = dy + dh - px(85);

    if (this.step < STEPS.length - 1) {
      // Next button
      ctx.fillStyle = COLORS.buttonPrimary;
      const btnX = dx + dw / 2 - btnW / 2;
      roundRect(ctx, btnX, btnY, btnW, btnH, px(8));
      ctx.fill();
      ctx.font = `bold ${px(24)}px Arial`;
      ctx.fillStyle = COLORS.buttonText;
      ctx.fillText('下一步', dx + dw / 2, btnY + btnH / 2);

      // Skip
      ctx.font = `${px(20)}px Arial`;
      ctx.fillStyle = COLORS.toolbarIcon;
      ctx.fillText('跳过引导', dx + dw - px(70), dy + px(30));
    } else {
      // Start button
      ctx.fillStyle = COLORS.buttonPrimary;
      const btnX = dx + dw / 2 - btnW / 2;
      roundRect(ctx, btnX, btnY, btnW, btnH, px(8));
      ctx.fill();
      ctx.font = `bold ${px(24)}px Arial`;
      ctx.fillStyle = COLORS.buttonText;
      ctx.fillText('开始游戏', dx + dw / 2, btnY + btnH / 2);
    }
  }

  onTouchStart() {}

  onTouchEnd(x, y) {
    const { screenWidth, screenHeight, px } = adapter;
    const dw = screenWidth * 0.85;
    const dh = px(320);
    const dx = (screenWidth - dw) / 2;
    const dy = (screenHeight - dh) / 2;

    // Skip button area
    if (this.step < STEPS.length - 1) {
      if (x > dx + dw - px(120) && y < dy + px(50)) {
        this.finish();
        return;
      }
    }

    // Next / Start button
    const btnW = px(160);
    const btnH = px(60);
    const btnY = dy + dh - px(85);
    const btnX = dx + dw / 2 - btnW / 2;

    if (x >= btnX && x <= btnX + btnW && y >= btnY && y <= btnY + btnH) {
      if (this.step < STEPS.length - 1) {
        this.step++;
      } else {
        this.finish();
      }
    }
  }

  finish() {
    this.manager.userData.data.tutorialDone = true;
    this.manager.userData.save();
    if (this.onComplete) {
      this.onComplete();
    } else {
      this.manager.switchTo('game', { levelId: 1 });
    }
  }
}
