(function () {
  'use strict';

  const systemInfo = tt.getSystemInfoSync();

  const DESIGN_WIDTH = 750;
  const scale = systemInfo.screenWidth / DESIGN_WIDTH;

  const screenWidth = systemInfo.screenWidth;
  const screenHeight = systemInfo.screenHeight;
  const dpr = systemInfo.pixelRatio;

  function px(designPx) {
    return designPx * scale;
  }

  const boardSize = Math.floor(screenWidth * 0.92);
  const cellSize = Math.floor(boardSize / 9);
  const boardActualSize = cellSize * 9;
  const boardX = Math.floor((screenWidth - boardActualSize) / 2);
  const boardY = Math.floor(screenHeight * 0.22);

  const keyboardY = boardY + boardActualSize + px(20);
  const keyboardHeight = screenHeight - keyboardY - px(10);

  var adapter = {
    screenWidth,
    screenHeight,
    dpr,
    scale,
    px,
    boardSize: boardActualSize,
    cellSize,
    boardX,
    boardY,
    keyboardY,
    keyboardHeight
  };

  const GAME = {
    BEGINNER_MAX_LEVEL: 20,
    TOTAL_LEVELS: 50,
    MAX_HINT_BALANCE: 30,
    DAILY_LOGIN_HINTS: 3,
    MAX_DAILY_ADS: 5,
    MAX_DAILY_SHARES: 3,
    MAX_SKIPPED_LEVELS: 3,
    INTERSTITIAL_INTERVAL: 3,
    TOAST_DURATION: 2000,
    HIGHLIGHT_DURATION: 3000,
  };

  const AD_UNITS = {
    rewarded: 'YOUR_REWARDED_AD_UNIT_ID',
    banner: 'YOUR_BANNER_AD_UNIT_ID',
    interstitial: 'YOUR_INTERSTITIAL_AD_UNIT_ID',
  };

  const COLORS = {
    background: '#F7F8FC',
    boardBg: '#FFFFFF',
    gridLine: '#BFC6D2',
    gridLineBold: '#344861',
    cellSelected: '#BBDEFB',
    cellHighlight: '#E3F2FD',
    cellSameNumber: '#C8E6C9',
    cellConflict: '#FFCDD2',
    textFixed: '#344861',
    textUser: '#1976D2',
    textError: '#D32F2F',
    textNote: '#78909C',
    keyboardKey: '#F0F4FA',
    keyboardKeyActive: '#BBDEFB',
    keyboardText: '#344861',
    toolbarIcon: '#546E7A',
    toolbarActive: '#1976D2',
    buttonPrimary: '#1976D2',
    buttonText: '#FFFFFF',
    starActive: '#FFC107',
    starInactive: '#E0E0E0',
    toastBg: 'rgba(0,0,0,0.7)',
    toastText: '#FFFFFF',
    dialogOverlay: 'rgba(0,0,0,0.4)'
  };

  const FONT = {
    cellNumber: null,   // 动态计算
    noteNumber: null,
    keyboard: null,
    title: null,
    body: null
  };

  function initFontSizes(cellSize, px) {
    FONT.cellNumber = Math.floor(cellSize * 0.55);
    FONT.noteNumber = Math.floor(cellSize * 0.32);
    FONT.keyboard = Math.floor(px(44));
    FONT.title = Math.floor(px(40));
    FONT.body = Math.floor(px(28));
  }

  class SceneManager {
    constructor() {
      this.scenes = {};
      this.currentScene = null;
      this.ctx = null;
    }

    init(ctx) {
      this.ctx = ctx;
    }

    register(name, scene) {
      this.scenes[name] = scene;
      scene.manager = this;
    }

    switchTo(name, params = {}) {
      if (this.currentScene) {
        this.currentScene.onExit();
      }
      this.currentScene = this.scenes[name];
      if (this.currentScene) {
        this.currentScene.onEnter(params);
      }
    }

    current() {
      return this.currentScene;
    }

    update() {
      if (this.currentScene) {
        this.currentScene.update();
      }
    }

    render() {
      if (this.currentScene) {
        this.currentScene.render(this.ctx);
      }
    }

    onTouchStart(x, y) {
      if (this.currentScene) {
        this.currentScene.onTouchStart(x, y);
      }
    }

    onTouchEnd(x, y) {
      if (this.currentScene) {
        this.currentScene.onTouchEnd(x, y);
      }
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  class HomeScene {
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
      ctx.fillText('九宫秘境', screenWidth / 2, screenHeight * 0.2);

      ctx.font = `${px(24)}px Arial`;
      ctx.fillStyle = COLORS.toolbarIcon;
      ctx.fillText('经典数独 · 挑战你的逻辑极限', screenWidth / 2, screenHeight * 0.28);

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
            const levelId = userData.data.unlockedLevel;
            const adNeeded = needsAdForLevel(levelId, userData.data);
            if (adNeeded) {
              this.manager.adService.showRewarded().then(() => {
                if (!userData.data.adUnlockedLevels) userData.data.adUnlockedLevels = [];
                if (!userData.data.adUnlockedLevels.includes(levelId)) {
                  userData.data.adUnlockedLevels.push(levelId);
                }
                userData.save();
                this.manager.switchTo('game', { levelId, fromScene: 'home' });
              }).catch(() => {});
            } else {
              this.manager.switchTo('game', { levelId, fromScene: 'home' });
            }
          } else if (btn.action === 'levels') {
            this.manager.switchTo('levelSelect');
          }
          return;
        }
      }
    }
  }

  class LevelSelectScene {
    constructor() {
      this.manager = null;
      this.scrollY = 0;
      this.touchStartY = 0;
      this.lastTouchY = 0;
      this.velocity = 0;
      this.levels = [];
      this.maxScroll = 0;
    }

    onEnter() {
      this.scrollY = 0;
      this.velocity = 0;
      this.buildLevels();
      const cols = 5;
      const { px } = adapter;
      const rows = Math.ceil(this.levels.length / cols);
      const cellH = px(120);
      const gap = px(16);
      this.maxScroll = Math.max(0, rows * (cellH + gap) - (adapter.screenHeight - px(250)));
    }

    onExit() {}

    buildLevels() {
      const userData = this.manager.userData.data;
      this.levels = [];

      for (let i = 1; i <= GAME.TOTAL_LEVELS; i++) {
        const completed = userData.completedLevels[String(i)];
        const unlocked = i <= 5 || i <= userData.unlockedLevel ||
          (userData.adUnlockedLevels && userData.adUnlockedLevels.includes(i));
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

    update() {
      if (Math.abs(this.velocity) > 0.5) {
        this.scrollY += this.velocity;
        this.velocity *= 0.92;
        this.scrollY = Math.max(0, Math.min(this.maxScroll, this.scrollY));
      } else {
        this.velocity = 0;
      }
    }

    render(ctx) {
      const { screenWidth, screenHeight, px } = adapter;

      ctx.fillStyle = COLORS.background;
      ctx.fillRect(0, 0, screenWidth, screenHeight);

      const headerBottom = px(230);

      // Grid
      const cols = 5;
      const cellW = px(110);
      const cellH = px(120);
      const gap = px(16);
      const totalW = cols * cellW + (cols - 1) * gap;
      const startX = (screenWidth - totalW) / 2;
      const startY = px(250) - this.scrollY;

      for (let i = 0; i < this.levels.length; i++) {
        const level = this.levels[i];
        const row = Math.floor(i / cols);
        const col = i % cols;
        const x = startX + col * (cellW + gap);
        const y = startY + row * (cellH + gap);

        if (y + cellH < headerBottom || y > screenHeight) continue;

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

      // Header overlay (covers scrolled content)
      ctx.fillStyle = COLORS.background;
      ctx.fillRect(0, 0, screenWidth, headerBottom);

      ctx.font = `bold ${px(36)}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = COLORS.textFixed;
      ctx.fillText('关卡选择', screenWidth / 2, px(190));

      // Back button
      const backBtnX = px(16);
      const backBtnY = px(166);
      const backBtnW = px(120);
      const backBtnH = px(56);
      ctx.fillStyle = COLORS.keyboardKey;
      roundRect(ctx, backBtnX, backBtnY, backBtnW, backBtnH, px(28));
      ctx.fill();
      ctx.font = `bold ${px(24)}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = COLORS.textFixed;
      ctx.fillText('← 返回', backBtnX + backBtnW / 2, backBtnY + backBtnH / 2);
    }

    onTouchStart(x, y) {
      this.touchStartY = y;
      this.lastTouchY = y;
      this.velocity = 0;
    }

    onTouchEnd(x, y) {
      const { px } = adapter;
      const dy = y - this.touchStartY;

      // Scroll with velocity
      if (Math.abs(dy) > 10) {
        this.velocity = -(y - this.lastTouchY) * 2;
        this.scrollY = Math.max(0, Math.min(this.maxScroll, this.scrollY - dy));
        return;
      }

      // Back button
      if (x >= px(16) && x <= px(136) && y >= px(166) && y <= px(222)) {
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
      const startY = px(250) - this.scrollY;

      for (let i = 0; i < this.levels.length; i++) {
        const level = this.levels[i];
        const row = Math.floor(i / cols);
        const col = i % cols;
        const lx = startX + col * (cellW + gap);
        const ly = startY + row * (cellH + gap);

        if (x >= lx && x <= lx + cellW && y >= ly && y <= ly + cellH) {
          const levelId = level.id;
          const adNeeded = needsAdForLevel(levelId, this.manager.userData.data);
          if (adNeeded) {
            this.manager.adService.showRewarded().then(() => {
              const ud = this.manager.userData.data;
              if (!ud.adUnlockedLevels) ud.adUnlockedLevels = [];
              if (!ud.adUnlockedLevels.includes(levelId)) {
                ud.adUnlockedLevels.push(levelId);
              }
              this.manager.userData.save();
              this.manager.switchTo('game', { levelId, fromScene: 'levelSelect' });
            }).catch(() => {});
          } else {
            this.manager.switchTo('game', { levelId, fromScene: 'levelSelect' });
          }
          return;
        }
      }
    }
  }

  class Board {
    constructor(puzzleStr, solutionStr) {
      this.puzzle = puzzleStr.split('').map(Number);
      this.solution = solutionStr.split('').map(Number);
      this.cells = [...this.puzzle];
      this.notes = {};
    }

    isFixed(row, col) {
      return this.puzzle[row * 9 + col] !== 0;
    }

    getCell(row, col) {
      return this.cells[row * 9 + col];
    }

    setCell(row, col, value) {
      if (this.isFixed(row, col)) return false;
      const idx = row * 9 + col;
      const prev = this.cells[idx];
      this.cells[idx] = value;
      if (value !== 0) {
        delete this.notes[`${row},${col}`];
      }
      return { row, col, value, prev };
    }

    clearCell(row, col) {
      return this.setCell(row, col, 0);
    }

    getNotes(row, col) {
      return this.notes[`${row},${col}`] || [];
    }

    setNotes(row, col, nums) {
      const key = `${row},${col}`;
      const prev = this.notes[key] ? [...this.notes[key]] : [];
      if (nums.length === 0) {
        delete this.notes[key];
      } else {
        this.notes[key] = [...nums];
      }
      return { row, col, added: nums.filter(n => !prev.includes(n)), removed: prev.filter(n => !nums.includes(n)) };
    }

    toggleNote(row, col, num) {
      if (this.isFixed(row, col)) return null;
      if (this.cells[row * 9 + col] !== 0) return null;

      const key = `${row},${col}`;
      const current = this.notes[key] || [];
      let added = [], removed = [];

      if (current.includes(num)) {
        this.notes[key] = current.filter(n => n !== num);
        removed = [num];
        if (this.notes[key].length === 0) delete this.notes[key];
      } else {
        this.notes[key] = [...current, num].sort();
        added = [num];
      }

      return { type: 'note', row, col, added, removed };
    }

    isComplete() {
      for (let i = 0; i < 81; i++) {
        if (this.cells[i] === 0) return false;
      }
      return true;
    }

    isCorrect() {
      for (let i = 0; i < 81; i++) {
        if (this.cells[i] !== this.solution[i]) return false;
      }
      return true;
    }

    getCorrectValue(row, col) {
      return this.solution[row * 9 + col];
    }

    serialize() {
      return {
        board: this.cells.join(''),
        notes: { ...this.notes }
      };
    }

    restore(data) {
      this.cells = data.board.split('').map(Number);
      this.notes = data.notes || {};
    }
  }

  class Validator {
    getConflicts(cells) {
      const conflicts = new Set();

      for (let r = 0; r < 9; r++) {
        this.checkGroup(cells, this.getRowIndices(r), conflicts);
      }
      for (let c = 0; c < 9; c++) {
        this.checkGroup(cells, this.getColIndices(c), conflicts);
      }
      for (let b = 0; b < 9; b++) {
        this.checkGroup(cells, this.getBoxIndices(b), conflicts);
      }

      return conflicts;
    }

    checkGroup(cells, indices, conflicts) {
      const seen = {};
      for (const idx of indices) {
        const val = cells[idx];
        if (val === 0) continue;
        if (seen[val] !== undefined) {
          const r1 = Math.floor(seen[val] / 9);
          const c1 = seen[val] % 9;
          const r2 = Math.floor(idx / 9);
          const c2 = idx % 9;
          conflicts.add(`${r1},${c1}`);
          conflicts.add(`${r2},${c2}`);
        } else {
          seen[val] = idx;
        }
      }
    }

    getRowIndices(row) {
      return Array.from({ length: 9 }, (_, c) => row * 9 + c);
    }

    getColIndices(col) {
      return Array.from({ length: 9 }, (_, r) => r * 9 + col);
    }

    getBoxIndices(box) {
      const startRow = Math.floor(box / 3) * 3;
      const startCol = (box % 3) * 3;
      const indices = [];
      for (let r = startRow; r < startRow + 3; r++) {
        for (let c = startCol; c < startCol + 3; c++) {
          indices.push(r * 9 + c);
        }
      }
      return indices;
    }

    validate(cells, row, col, num) {
      for (let i = 0; i < 9; i++) {
        if (i !== col && cells[row * 9 + i] === num) return false;
        if (i !== row && cells[i * 9 + col] === num) return false;
      }
      const boxRow = Math.floor(row / 3) * 3;
      const boxCol = Math.floor(col / 3) * 3;
      for (let r = boxRow; r < boxRow + 3; r++) {
        for (let c = boxCol; c < boxCol + 3; c++) {
          if (r === row && c === col) continue;
          if (cells[r * 9 + c] === num) return false;
        }
      }
      return true;
    }
  }

  class Timer {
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

  class HintSystem {
    constructor(board, userData) {
      this.board = board;
      this.userData = userData;
      this.highlightsUsed = 0;
      this.errChecksUsed = 0;
      this.hintsUsed = 0;
      this.maxHighlights = 2;
      this.maxErrChecks = 3;
    }

    revealCell(row, col) {
      if (this.board.isFixed(row, col)) return null;
      if (this.board.getCell(row, col) === this.board.getCorrectValue(row, col)) return null;
      if (this.userData.hintBalance <= 0) return { error: 'no_hints' };

      this.userData.hintBalance--;
      this.hintsUsed++;
      const value = this.board.getCorrectValue(row, col);
      return { value, row, col };
    }

    highlightSolvable() {
      if (this.highlightsUsed >= this.maxHighlights) return { error: 'limit_reached' };

      this.highlightsUsed++;
      const solvable = [];

      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (this.board.isFixed(r, c)) continue;
          if (this.board.getCell(r, c) !== 0) continue;
          if (this.canDetermine(r, c)) {
            solvable.push([r, c]);
          }
        }
      }

      return { cells: solvable };
    }

    checkErrors() {
      if (this.errChecksUsed >= this.maxErrChecks) return { error: 'limit_reached' };

      this.errChecksUsed++;
      const errors = [];

      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (this.board.isFixed(r, c)) continue;
          const val = this.board.getCell(r, c);
          if (val !== 0 && val !== this.board.getCorrectValue(r, c)) {
            errors.push([r, c]);
          }
        }
      }

      return { cells: errors };
    }

    canDetermine(row, col) {
      const used = new Set();

      for (let i = 0; i < 9; i++) {
        const v = this.board.getCell(row, i);
        if (v !== 0) used.add(v);
        const v2 = this.board.getCell(i, col);
        if (v2 !== 0) used.add(v2);
      }

      const boxRow = Math.floor(row / 3) * 3;
      const boxCol = Math.floor(col / 3) * 3;
      for (let r = boxRow; r < boxRow + 3; r++) {
        for (let c = boxCol; c < boxCol + 3; c++) {
          const v = this.board.getCell(r, c);
          if (v !== 0) used.add(v);
        }
      }

      let candidates = 0;
      for (let n = 1; n <= 9; n++) {
        if (!used.has(n)) candidates++;
      }
      return candidates === 1;
    }

    serialize() {
      return {
        highlightsUsed: this.highlightsUsed,
        errChecksUsed: this.errChecksUsed,
        hintsUsed: this.hintsUsed
      };
    }

    restore(data) {
      this.highlightsUsed = data.highlightsUsed || 0;
      this.errChecksUsed = data.errChecksUsed || 0;
      this.hintsUsed = data.hintsUsed || 0;
    }
  }

  class HistoryStack {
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

  class StarRating {
    static calculate(elapsed, baseTime, hintsUsed) {
      if (hintsUsed === 0 && elapsed < baseTime) return 3;
      if (hintsUsed <= 2 && elapsed < baseTime * 2) return 2;
      return 1;
    }
  }

  class BoardRenderer {
    constructor(ctx) {
      this.ctx = ctx;
    }

    drawBackground() {
      const ctx = this.ctx;
      ctx.fillStyle = COLORS.background;
      ctx.fillRect(0, 0, adapter.screenWidth, adapter.screenHeight);

      ctx.fillStyle = COLORS.boardBg;
      ctx.fillRect(adapter.boardX, adapter.boardY, adapter.boardSize, adapter.boardSize);
    }

    drawGrid() {
      const ctx = this.ctx;
      const { boardX, boardY, cellSize, boardSize } = adapter;

      ctx.strokeStyle = COLORS.gridLine;
      ctx.lineWidth = 1;
      for (let i = 0; i <= 9; i++) {
        if (i % 3 === 0) continue;
        const x = boardX + i * cellSize;
        ctx.beginPath();
        ctx.moveTo(x, boardY);
        ctx.lineTo(x, boardY + boardSize);
        ctx.stroke();

        const y = boardY + i * cellSize;
        ctx.beginPath();
        ctx.moveTo(boardX, y);
        ctx.lineTo(boardX + boardSize, y);
        ctx.stroke();
      }

      ctx.strokeStyle = COLORS.gridLineBold;
      ctx.lineWidth = 2;
      for (let i = 0; i <= 3; i++) {
        const x = boardX + i * 3 * cellSize;
        ctx.beginPath();
        ctx.moveTo(x, boardY);
        ctx.lineTo(x, boardY + boardSize);
        ctx.stroke();

        const y = boardY + i * 3 * cellSize;
        ctx.beginPath();
        ctx.moveTo(boardX, y);
        ctx.lineTo(boardX + boardSize, y);
        ctx.stroke();
      }
    }

    drawFixedNumbers(puzzle) {
      const ctx = this.ctx;
      const { boardX, boardY, cellSize } = adapter;

      ctx.font = `bold ${FONT.cellNumber}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = COLORS.textFixed;

      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const num = puzzle[r * 9 + c];
          if (num !== '0' && num !== 0) {
            const x = boardX + c * cellSize + cellSize / 2;
            const y = boardY + r * cellSize + cellSize / 2;
            ctx.fillText(String(num), x, y);
          }
        }
      }
    }

    drawHighlight(selectedRow, selectedCol, board) {
      if (selectedRow < 0 || selectedCol < 0) return;
      const ctx = this.ctx;
      const { boardX, boardY, cellSize } = adapter;

      ctx.fillStyle = COLORS.cellHighlight;
      for (let i = 0; i < 9; i++) {
        if (i !== selectedCol) ctx.fillRect(boardX + i * cellSize, boardY + selectedRow * cellSize, cellSize, cellSize);
        if (i !== selectedRow) ctx.fillRect(boardX + selectedCol * cellSize, boardY + i * cellSize, cellSize, cellSize);
      }

      const boxRow = Math.floor(selectedRow / 3) * 3;
      const boxCol = Math.floor(selectedCol / 3) * 3;
      for (let r = boxRow; r < boxRow + 3; r++) {
        for (let c = boxCol; c < boxCol + 3; c++) {
          if (r !== selectedRow || c !== selectedCol) {
            ctx.fillRect(boardX + c * cellSize, boardY + r * cellSize, cellSize, cellSize);
          }
        }
      }

      ctx.fillStyle = COLORS.cellSelected;
      ctx.fillRect(boardX + selectedCol * cellSize, boardY + selectedRow * cellSize, cellSize, cellSize);

      const selectedNum = board ? board[selectedRow * 9 + selectedCol] : 0;
      if (selectedNum && selectedNum !== 0 && selectedNum !== '0') {
        ctx.fillStyle = COLORS.cellSameNumber;
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            if (r === selectedRow && c === selectedCol) continue;
            if (String(board[r * 9 + c]) === String(selectedNum)) {
              ctx.fillRect(boardX + c * cellSize, boardY + r * cellSize, cellSize, cellSize);
            }
          }
        }
      }
    }

    drawUserNumbers(board, puzzle, conflicts) {
      const ctx = this.ctx;
      const { boardX, boardY, cellSize } = adapter;

      ctx.font = `bold ${FONT.cellNumber}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (puzzle[r * 9 + c] !== '0' && puzzle[r * 9 + c] !== 0) continue;
          const num = board[r * 9 + c];
          if (!num || num === 0 || num === '0') continue;

          const isConflict = conflicts && conflicts.has(`${r},${c}`);
          ctx.fillStyle = isConflict ? COLORS.textError : COLORS.textUser;
          const x = boardX + c * cellSize + cellSize / 2;
          const y = boardY + r * cellSize + cellSize / 2;
          ctx.fillText(String(num), x, y);
        }
      }
    }

    drawNotes(notes) {
      const ctx = this.ctx;
      const { boardX, boardY, cellSize } = adapter;
      const noteSize = Math.floor(cellSize / 3);

      ctx.font = `${FONT.noteNumber}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = COLORS.textNote;

      for (const [key, nums] of Object.entries(notes)) {
        const [r, c] = key.split(',').map(Number);
        for (const n of nums) {
          const nr = Math.floor((n - 1) / 3);
          const nc = (n - 1) % 3;
          const x = boardX + c * cellSize + nc * noteSize + noteSize / 2;
          const y = boardY + r * cellSize + nr * noteSize + noteSize / 2;
          ctx.fillText(String(n), x, y);
        }
      }
    }

    drawConflictCells(conflicts) {
      if (!conflicts || conflicts.size === 0) return;
      const ctx = this.ctx;
      const { boardX, boardY, cellSize } = adapter;

      ctx.fillStyle = COLORS.cellConflict;
      for (const key of conflicts) {
        const [r, c] = key.split(',').map(Number);
        ctx.fillRect(boardX + c * cellSize, boardY + r * cellSize, cellSize, cellSize);
      }
    }
  }

  class KeyboardRenderer {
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

      const { screenWidth, screenHeight, px } = adapter;
      const layout = this.getLayout();
      const toolY = layout.startY + layout.keyH * 2 + px(8) * 2 + px(12);
      const availableH = screenHeight - toolY - px(20);
      const toolSize = Math.min(px(132), availableH);
      const gap = px(10);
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

    draw(activeNum, noteMode, hintBalance) {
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

        if (isActive) {
          ctx.fillStyle = COLORS.keyboardKeyActive;
          roundRect(ctx, tool.x, tool.y, tool.size, tool.size, adapter.px(8));
          ctx.fill();
        }

        ctx.fillStyle = isActive ? COLORS.toolbarActive : COLORS.toolbarIcon;
        ctx.font = `${Math.floor(tool.size * 0.4)}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const icons = { undo: '↩', redo: '↪', erase: '⌫', note: '笔', hint: '💡' };
        ctx.fillText(icons[tool.name], tool.x + tool.size / 2, tool.y + tool.size * 0.35);

        ctx.font = `${adapter.px(22)}px Arial`;
        ctx.fillStyle = isActive ? COLORS.toolbarActive : COLORS.toolbarIcon;

        if (tool.name === 'hint') {
          const hintLabel = hintBalance > 0 ? `提示(${hintBalance})` : '看视频提示';
          ctx.fillStyle = hintBalance > 0 ? COLORS.toolbarIcon : COLORS.toolbarActive;
          ctx.fillText(hintLabel, tool.x + tool.size / 2, tool.y + tool.size * 0.75);
        } else {
          const labels = { undo: '撤销', redo: '重做', erase: '擦除', note: '笔记' };
          ctx.fillText(labels[tool.name], tool.x + tool.size / 2, tool.y + tool.size * 0.75);
        }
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
        if (x >= tool.x && x <= tool.x + tool.size && y >= tool.y && y <= tool.y + tool.size) {
          return { type: 'tool', value: tool.name };
        }
      }

      return null;
    }
  }

  class UIRenderer {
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

  const GameState = {
    IDLE: 'idle',
    PLAYING: 'playing',
    PAUSED: 'paused',
    RESULT: 'result'
  };

  class GameScene {
    constructor() {
      this.manager = null;
      this.state = GameState.IDLE;
      this.board = null;
      this.validator = new Validator();
      this.timer = new Timer();
      this.history = new HistoryStack();
      this.hintSystem = null;

      this.boardRenderer = null;
      this.keyboardRenderer = null;
      this.uiRenderer = null;

      this.selectedRow = -1;
      this.selectedCol = -1;
      this.noteMode = false;
      this.conflicts = new Set();
      this.levelId = 1;
      this.levelData = null;

      this.toast = null;
      this.toastTimer = 0;
      this.highlightCells = null;
      this.highlightTimer = 0;
      this.fingerGuide = null;
      this.consecutiveErrors = 0;
      this.celebration = null;
    }

    onEnter(params) {
      this.levelId = params.levelId || 1;
      this.fromScene = params.fromScene || 'home';
      this.loadLevel(this.levelId);
      if (params.sharedBoard) {
        this.board.cells = params.sharedBoard.split('').map(Number);
      }
      this.state = GameState.PLAYING;
      this.timer.start();
      this.selectedRow = -1;
      this.selectedCol = -1;
      this.noteMode = false;
      this.conflicts = new Set();
      this.toast = null;
      this.highlightCells = null;
      this.fingerGuide = null;

      // First time playing: delayed input guide (only if never filled any number)
      if (!this.manager.userData.data.hasSeenInputGuide && !this.manager.userData.data.hasEverFilled) {
        this.inputGuidePhase = 1;
        this.inputGuideTimer = Date.now() + 5000;
        this.hasInteracted = false;
      } else {
        this.inputGuidePhase = 0;
        this.inputGuideTimer = 0;
        this.hasInteracted = true;
      }
    }

    onExit() {
      this.timer.pause();
      this.saveProgress();
    }

    loadLevel(levelId) {
      const difficulty = levelId <= GAME.BEGINNER_MAX_LEVEL ? 'beginner' : 'easy';
      const puzzles = this.manager.puzzles[difficulty];
      this.levelData = puzzles.levels.find(l => l.id === levelId);

      if (!this.levelData) {
        this.showToast('关卡数据不存在');
        return;
      }

      this.board = new Board(this.levelData.puzzle, this.levelData.solution);
      this.hintSystem = new HintSystem(this.board, this.manager.userData.data);
      this.history.clear();
      this.timer.reset();

      const save = this.manager.storage.load(`save_level_${levelId}`);
      if (save && save.levelId === levelId) {
        this.board.restore(save);
        this.timer.setElapsed(save.elapsed || 0);
        if (save.history) this.history.restore(save);
        if (save.hintsUsed) this.hintSystem.hintsUsed = save.hintsUsed;
        if (save.highlightsUsed) this.hintSystem.highlightsUsed = save.highlightsUsed;
        if (save.errChecksUsed) this.hintSystem.errChecksUsed = save.errChecksUsed;
      }

      this.boardRenderer = new BoardRenderer(this.manager.ctx);
      this.keyboardRenderer = new KeyboardRenderer(this.manager.ctx);
      this.uiRenderer = new UIRenderer(this.manager.ctx);
    }

    saveProgress() {
      if (!this.board || this.state === GameState.RESULT) return;
      const data = {
        levelId: this.levelId,
        ...this.board.serialize(),
        ...this.history.serialize(),
        elapsed: this.timer.getSeconds(),
        ...this.hintSystem.serialize(),
        timestamp: Date.now()
      };
      this.manager.storage.save(`save_level_${this.levelId}`, data);
    }

    update() {
      if (this.toast && Date.now() > this.toastTimer) {
        this.toast = null;
      }
      if (this.highlightCells && Date.now() > this.highlightTimer) {
        this.highlightCells = null;
      }
      // Trigger input guide after 5s of no interaction
      if (this.inputGuideTimer && !this.fingerGuide && !this.hasInteracted && Date.now() > this.inputGuideTimer) {
        this.inputGuideTimer = 0;
        this.manager.userData.data.hasSeenInputGuide = true;
        this.manager.userData.save();
        this.startInputGuidePhase1();
      }
      // Auto-advance after celebration
      if (this.celebration && Date.now() - this.celebration.startTime > 3000) {
        const nextLevel = this.celebration.nextLevel;
        this.celebration = null;
        if (nextLevel > 0) {
          this.manager.switchTo('game', { levelId: nextLevel, fromScene: this.fromScene || 'home' });
        } else {
          this.manager.switchTo('home');
        }
      }
    }

    render(ctx) {
      const { screenWidth, screenHeight, px } = adapter;

      // Background
      ctx.fillStyle = COLORS.background;
      ctx.fillRect(0, 0, screenWidth, screenHeight);

      // Board background
      ctx.fillStyle = COLORS.boardBg;
      ctx.fillRect(adapter.boardX, adapter.boardY, adapter.boardSize, adapter.boardSize);

      // Highlight
      if (this.conflicts.size > 0) {
        this.boardRenderer.drawConflictCells(this.conflicts);
      }
      if (this.highlightCells) {
        ctx.fillStyle = '#FFF9C4';
        for (const [r, c] of this.highlightCells) {
          ctx.fillRect(adapter.boardX + c * adapter.cellSize, adapter.boardY + r * adapter.cellSize, adapter.cellSize, adapter.cellSize);
        }
      }
      this.boardRenderer.drawHighlight(this.selectedRow, this.selectedCol, this.board ? this.board.cells : null);

      // Grid
      this.boardRenderer.drawGrid();

      // Numbers
      if (this.board) {
        this.boardRenderer.drawFixedNumbers(this.levelData.puzzle);
        this.boardRenderer.drawUserNumbers(this.board.cells, this.levelData.puzzle, this.conflicts);
        this.boardRenderer.drawNotes(this.board.notes);
      }

      // Header: level info + timer (same row as buttons)
      const difficulty = this.levelId <= GAME.BEGINNER_MAX_LEVEL ? 'beginner' : 'easy';
      const btnRowY = px(250) + px(28);
      this.uiRenderer.drawLevelInfo(this.levelId, difficulty, screenWidth / 2, btnRowY);
      this.uiRenderer.drawTimer(this.timer.getSeconds(), screenWidth / 2, btnRowY + px(30));

      // Keyboard + toolbar
      const activeNum = (this.selectedRow >= 0 && this.selectedCol >= 0) ? this.board.getCell(this.selectedRow, this.selectedCol) : 0;
      this.keyboardRenderer.draw(activeNum, this.noteMode, this.manager.userData.data.hintBalance);

      // Back button (styled)
      const backBtnX = px(16);
      const backBtnY = px(250);
      const backBtnW = px(120);
      const backBtnH = px(56);
      ctx.fillStyle = COLORS.keyboardKey;
      roundRect(ctx, backBtnX, backBtnY, backBtnW, backBtnH, px(28));
      ctx.fill();
      ctx.font = `bold ${px(24)}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = COLORS.textFixed;
      ctx.fillText('← 返回', backBtnX + backBtnW / 2, backBtnY + backBtnH / 2);

      // Share button (styled)
      const shareBtnW = px(120);
      const shareBtnH = px(56);
      const shareBtnX = screenWidth - shareBtnW - px(16);
      const shareBtnY = px(250);
      ctx.fillStyle = COLORS.buttonPrimary;
      roundRect(ctx, shareBtnX, shareBtnY, shareBtnW, shareBtnH, px(28));
      ctx.fill();
      ctx.font = `bold ${px(24)}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = COLORS.buttonText;
      ctx.fillText('求助', shareBtnX + shareBtnW / 2, shareBtnY + shareBtnH / 2);

      // Toast
      if (this.toast) {
        this.uiRenderer.drawToast(this.toast);
      }

      // Celebration overlay
      if (this.celebration) {
        this.renderCelebration(ctx);
      }

      // Finger guide animation
      this.renderFingerGuide(ctx);
    }

    onTouchStart() {}

    onTouchEnd(x, y) {
      if (this.state !== GameState.PLAYING) return;
      if (!this.board) return;

      // Input guide phase 1: user tapped, check if they hit the target cell
      if (this.fingerGuide && this.fingerGuide.target === 'cell_only') {
        const { boardX, boardY, cellSize } = adapter;
        if (x >= boardX && x < boardX + adapter.boardSize &&
            y >= boardY && y < boardY + adapter.boardSize) {
          const col = Math.floor((x - boardX) / cellSize);
          const row = Math.floor((y - boardY) / cellSize);
          if (row >= 0 && row < 9 && col >= 0 && col < 9 &&
              !this.board.isFixed(row, col) && this.board.getCell(row, col) === 0) {
            this.selectedRow = row;
            this.selectedCol = col;
            // Move to phase 2: point to correct number
            this.inputGuidePhase = 2;
            const correctNum = this.board.getCorrectValue(row, col);
            this.fingerGuide = {
              startTime: Date.now(),
              duration: 99999,
              target: 'number',
              guideRow: row,
              guideCol: col,
              guideNum: correctNum
            };
            return;
          }
        }
        // Tapped elsewhere, dismiss guide and continue normal flow
        this.fingerGuide = null;
        this.inputGuidePhase = 0;
        this.manager.userData.data.hasSeenInputGuide = true;
        this.manager.userData.save();
      }

      // Hint guide: cell_then_hint
      if (this.fingerGuide && this.fingerGuide.target === 'cell_then_hint') {
        if (this.fingerGuide.phase === 'cell') {
          // User needs to tap an empty cell
          const { boardX, boardY, cellSize } = adapter;
          if (x >= boardX && x < boardX + adapter.boardSize &&
              y >= boardY && y < boardY + adapter.boardSize) {
            const col = Math.floor((x - boardX) / cellSize);
            const row = Math.floor((y - boardY) / cellSize);
            if (row >= 0 && row < 9 && col >= 0 && col < 9 &&
                !this.board.isFixed(row, col) && this.board.getCell(row, col) === 0) {
              this.selectedRow = row;
              this.selectedCol = col;
              this.fingerGuide.phase = 'hint';
              this.fingerGuide.phaseStart = Date.now();
              this.fingerGuide.guideRow = row;
              this.fingerGuide.guideCol = col;
              return;
            }
          }
          // Tapped elsewhere, dismiss
          this.fingerGuide = null;
        } else {
          // Phase hint: user needs to tap the hint button
          const toolbarLayout = this.keyboardRenderer.getToolbarLayout();
          const hintTool = toolbarLayout[4];
          if (x >= hintTool.x && x <= hintTool.x + hintTool.size &&
              y >= hintTool.y && y <= hintTool.y + hintTool.size) {
            this.fingerGuide = null;
            this.doHint();
            return;
          }
          // Tapped elsewhere, dismiss
          this.fingerGuide = null;
        }
      }

      // Dismiss share guide on any tap (don't block)
      if (this.fingerGuide && this.fingerGuide.target === 'share_btn') {
        this.fingerGuide = null;
      }

      // Dismiss number guide
      if (this.fingerGuide && this.inputGuidePhase === 2) {
        const kbLayout = this.keyboardRenderer.getLayout();
        const keyIndex = (this.fingerGuide.guideNum || 1) - 1;
        const targetKey = kbLayout.keys[keyIndex];
        if (x >= targetKey.x && x <= targetKey.x + targetKey.w &&
            y >= targetKey.y && y <= targetKey.y + targetKey.h) {
          const num = this.fingerGuide.guideNum;
          this.fingerGuide = null;
          this.inputGuidePhase = 0;
          this.manager.userData.data.hasSeenInputGuide = true;
          this.manager.userData.save();
          this.handleNumberInput(num);
          return;
        }
        // Tapped elsewhere, dismiss
        this.fingerGuide = null;
        this.inputGuidePhase = 0;
        this.manager.userData.data.hasSeenInputGuide = true;
        this.manager.userData.save();
      }

      const { px } = adapter;

      // Back button hit area
      if (x >= px(16) && x <= px(136) && y >= px(250) && y <= px(306)) {
        this.timer.pause();
        this.state = GameState.PAUSED;
        this.saveProgress();
        this.manager.switchTo(this.fromScene || 'home');
        return;
      }

      // Share button hit area
      const { screenWidth } = adapter;
      const shareBtnX = screenWidth - px(136);
      if (x >= shareBtnX && x <= screenWidth - px(16) && y >= px(250) && y <= px(306)) {
        this.manager.shareService.shareProgress(this.levelId, this.board);
        return;
      }

      // Board tap
      if (x >= adapter.boardX && x < adapter.boardX + adapter.boardSize &&
          y >= adapter.boardY && y < adapter.boardY + adapter.boardSize) {
        const col = Math.floor((x - adapter.boardX) / adapter.cellSize);
        const row = Math.floor((y - adapter.boardY) / adapter.cellSize);
        if (row >= 0 && row < 9 && col >= 0 && col < 9) {
          this.selectedRow = row;
          this.selectedCol = col;
          this.hasInteracted = true;
        }
        return;
      }

      // Keyboard/toolbar tap
      const hit = this.keyboardRenderer.hitTest(x, y);
      if (!hit) return;

      this.hasInteracted = true;

      if (hit.type === 'number') {
        this.handleNumberInput(hit.value);
      } else if (hit.type === 'tool') {
        this.handleTool(hit.value);
      }
    }

    handleNumberInput(num) {
      if (this.selectedRow < 0 || this.selectedCol < 0) return;
      if (this.board.isFixed(this.selectedRow, this.selectedCol)) return;

      // Mark that user has filled a number, cancel input guide forever
      if (!this.manager.userData.data.hasEverFilled) {
        this.manager.userData.data.hasEverFilled = true;
        this.manager.userData.data.hasSeenInputGuide = true;
        this.manager.userData.save();
        this.inputGuideTimer = 0;
        this.inputGuidePhase = 0;
      }

      if (this.noteMode) {
        const action = this.board.toggleNote(this.selectedRow, this.selectedCol, num);
        if (action) this.history.push(action);
      } else {
        const correctValue = this.board.getCorrectValue(this.selectedRow, this.selectedCol);
        const result = this.board.setCell(this.selectedRow, this.selectedCol, num);
        if (result) {
          this.history.push({ type: 'set', ...result });
          if (num === correctValue) {
            this.consecutiveErrors = 0;
          } else {
            this.manager.soundService.playError();
            this.consecutiveErrors = (this.consecutiveErrors || 0) + 1;
            if (this.consecutiveErrors >= 3) {
              this.consecutiveErrors = 0;
              this.startShareGuide();
            }
          }
        }
      }

      this.conflicts = this.validator.getConflicts(this.board.cells);
      this.saveProgress();
      this.checkComplete();
    }

    handleTool(tool) {
      switch (tool) {
        case 'undo': this.doUndo(); break;
        case 'redo': this.doRedo(); break;
        case 'erase': this.doErase(); break;
        case 'note': this.noteMode = !this.noteMode; break;
        case 'hint': this.doHint(); break;
      }
    }

    doUndo() {
      const action = this.history.undo();
      if (!action) return;

      if (action.type === 'set' || action.type === 'clear') {
        this.board.cells[action.row * 9 + action.col] = action.prev;
      } else if (action.type === 'note') {
        const key = `${action.row},${action.col}`;
        const current = this.board.notes[key] || [];
        let updated = current.filter(n => !action.added.includes(n));
        updated = [...updated, ...action.removed].sort();
        if (updated.length === 0) delete this.board.notes[key];
        else this.board.notes[key] = updated;
      }

      this.conflicts = this.validator.getConflicts(this.board.cells);
      this.saveProgress();
    }

    doRedo() {
      const action = this.history.redo();
      if (!action) return;

      if (action.type === 'set') {
        this.board.cells[action.row * 9 + action.col] = action.value;
      } else if (action.type === 'clear') {
        this.board.cells[action.row * 9 + action.col] = 0;
      } else if (action.type === 'note') {
        const key = `${action.row},${action.col}`;
        const current = this.board.notes[key] || [];
        let updated = current.filter(n => !action.removed.includes(n));
        updated = [...updated, ...action.added].sort();
        if (updated.length === 0) delete this.board.notes[key];
        else this.board.notes[key] = updated;
      }

      this.conflicts = this.validator.getConflicts(this.board.cells);
      this.saveProgress();
    }

    doErase() {
      if (this.selectedRow < 0 || this.selectedCol < 0) return;
      if (this.board.isFixed(this.selectedRow, this.selectedCol)) return;

      const prev = this.board.getCell(this.selectedRow, this.selectedCol);
      if (prev === 0) return;

      this.board.clearCell(this.selectedRow, this.selectedCol);
      this.history.push({ type: 'clear', row: this.selectedRow, col: this.selectedCol, prev });
      this.conflicts = this.validator.getConflicts(this.board.cells);
      this.saveProgress();
    }

    doHint() {
      if (this.selectedRow < 0 || this.selectedCol < 0 ||
          this.board.isFixed(this.selectedRow, this.selectedCol) ||
          this.board.getCell(this.selectedRow, this.selectedCol) !== 0) {
        this.startFingerGuide();
        return;
      }

      const result = this.hintSystem.revealCell(this.selectedRow, this.selectedCol);
      if (!result) return;
      if (result.error === 'no_hints') {
        this.manager.adService.showRewarded().then(() => {
          this.manager.userData.claimAdReward();
          this.showToast('获得1次提示');
          const retry = this.hintSystem.revealCell(this.selectedRow, this.selectedCol);
          if (retry && !retry.error) {
            const prev = this.board.getCell(retry.row, retry.col);
            this.board.setCell(retry.row, retry.col, retry.value);
            this.history.push({ type: 'set', row: retry.row, col: retry.col, value: retry.value, prev });
            this.conflicts = this.validator.getConflicts(this.board.cells);
            this.manager.userData.save();
            this.saveProgress();
            this.checkComplete();
          }
        }).catch(() => {
          this.showToast('暂无可用广告，请稍后再试');
        });
        return;
      }

      const prev = this.board.getCell(result.row, result.col);
      this.board.setCell(result.row, result.col, result.value);
      this.history.push({ type: 'set', row: result.row, col: result.col, value: result.value, prev });
      this.conflicts = this.validator.getConflicts(this.board.cells);
      this.manager.userData.save();
      this.saveProgress();
      this.checkComplete();
    }

    checkComplete() {
      if (!this.board.isComplete()) return;
      if (!this.board.isCorrect()) return;

      this.timer.pause();
      this.state = GameState.RESULT;

      const elapsed = this.timer.getSeconds();
      const stars = StarRating.calculate(elapsed, this.levelData.baseTime, this.hintSystem.hintsUsed);

      // Clear save for this level
      this.manager.storage.save(`save_level_${this.levelId}`, null);

      // Update user data
      const userData = this.manager.userData.data;
      const prev = userData.completedLevels[String(this.levelId)];
      if (!prev || stars > prev.stars) {
        userData.completedLevels[String(this.levelId)] = {
          stars,
          bestTime: prev ? Math.min(prev.bestTime, elapsed) : elapsed,
          hintsUsed: this.hintSystem.hintsUsed
        };
      }

      if (this.levelId >= userData.unlockedLevel && this.levelId < GAME.TOTAL_LEVELS) {
        userData.unlockedLevel = this.levelId + 1;
      }

      // 3-star bonus
      if (stars === 3 && userData.hintBalance < GAME.MAX_HINT_BALANCE) {
        userData.hintBalance++;
      }

      this.manager.userData.save();

      // Play celebration sound
      this.manager.soundService.playCorrect();

      // Show celebration overlay and auto-advance
      this.celebration = {
        startTime: Date.now(),
        stars,
        elapsed,
        nextLevel: this.levelId < GAME.TOTAL_LEVELS ? this.levelId + 1 : 0
      };
    }

    showToast(text) {
      this.toast = text;
      this.toastTimer = Date.now() + GAME.TOAST_DURATION;
    }

    renderCelebration(ctx) {
      const { screenWidth, screenHeight, px } = adapter;
      const elapsed = Date.now() - this.celebration.startTime;
      const progress = Math.min(1, elapsed / 1000);

      // Overlay fade in
      ctx.fillStyle = `rgba(0,0,0,${0.5 * progress})`;
      ctx.fillRect(0, 0, screenWidth, screenHeight);

      // Confetti particles
      const numParticles = 30;
      const confettiColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#FFEB3B', '#E040FB'];
      for (let i = 0; i < numParticles; i++) {
        const seed = i * 137.508;
        const px0 = (Math.sin(seed) * 0.5 + 0.5) * screenWidth;
        const speed = 0.5 + (i % 5) * 0.3;
        const py = -px(20) + (elapsed / 1000) * screenHeight * speed * 0.4;
        const rotation = elapsed / 200 + seed;
        const size = px(8 + (i % 4) * 3);

        if (py > screenHeight) continue;

        ctx.save();
        ctx.translate(px0, py);
        ctx.rotate(rotation);
        ctx.fillStyle = confettiColors[i % confettiColors.length];
        ctx.fillRect(-size / 2, -size / 4, size, size / 2);
        ctx.restore();
      }

      // Scale bounce animation
      const scale = progress < 0.5 ? 0.5 + progress : 1.0;
      const centerY = screenHeight * 0.4;

      // Title
      ctx.font = `bold ${px(56) * scale}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('恭喜通关！', screenWidth / 2, centerY - px(40));

      // Stars
      const starSize = px(45);
      for (let i = 0; i < 3; i++) {
        ctx.font = `${starSize}px Arial`;
        ctx.fillStyle = i < this.celebration.stars ? COLORS.starActive : COLORS.starInactive;
        ctx.fillText('★', screenWidth / 2 - starSize * 1.3 + i * starSize * 1.3, centerY + px(30));
      }

      // Time
      const min = Math.floor(this.celebration.elapsed / 60);
      const sec = this.celebration.elapsed % 60;
      ctx.font = `${px(28)}px Arial`;
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillText(`用时 ${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`, screenWidth / 2, centerY + px(80));

      // Next level hint
      if (elapsed > 1500) {
        ctx.font = `${px(24)}px Arial`;
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillText('即将进入下一关...', screenWidth / 2, centerY + px(130));
      }
    }

    startFingerGuide() {
      // Find an empty cell that can be determined (only one candidate)
      let guideRow = -1, guideCol = -1;
      if (this.board) {
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            if (this.board.isFixed(r, c) || this.board.getCell(r, c) !== 0) continue;
            const used = new Set();
            for (let i = 0; i < 9; i++) {
              const rv = this.board.getCell(r, i); if (rv) used.add(rv);
              const cv = this.board.getCell(i, c); if (cv) used.add(cv);
            }
            const boxR = Math.floor(r / 3) * 3, boxC = Math.floor(c / 3) * 3;
            for (let br = boxR; br < boxR + 3; br++) {
              for (let bc = boxC; bc < boxC + 3; bc++) {
                const bv = this.board.getCell(br, bc); if (bv) used.add(bv);
              }
            }
            let candidates = 0;
            for (let n = 1; n <= 9; n++) { if (!used.has(n)) candidates++; }
            if (candidates === 1) {
              guideRow = r; guideCol = c;
              break;
            }
          }
          if (guideRow >= 0) break;
        }
        // Fallback: first empty cell
        if (guideRow < 0) {
          for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
              if (!this.board.isFixed(r, c) && this.board.getCell(r, c) === 0) {
                guideRow = r; guideCol = c;
                r = 9; break;
              }
            }
          }
        }
      }
      this.fingerGuide = {
        startTime: Date.now(),
        duration: 99999,
        target: 'cell_then_hint',
        guideRow,
        guideCol,
        phase: 'cell'
      };
    }

    startShareGuide() {
      this.fingerGuide = {
        startTime: Date.now(),
        duration: 4000,
        target: 'share_btn'
      };
    }

    startInputGuidePhase1() {
      // Phase 1: point to an empty cell that can be determined
      let guideRow = -1, guideCol = -1, guideNum = 0;
      if (this.board) {
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            if (this.board.isFixed(r, c) || this.board.getCell(r, c) !== 0) continue;
            const used = new Set();
            for (let i = 0; i < 9; i++) {
              const rv = this.board.getCell(r, i); if (rv) used.add(rv);
              const cv = this.board.getCell(i, c); if (cv) used.add(cv);
            }
            const boxR = Math.floor(r / 3) * 3, boxC = Math.floor(c / 3) * 3;
            for (let br = boxR; br < boxR + 3; br++) {
              for (let bc = boxC; bc < boxC + 3; bc++) {
                const bv = this.board.getCell(br, bc); if (bv) used.add(bv);
              }
            }
            const candidates = [];
            for (let n = 1; n <= 9; n++) { if (!used.has(n)) candidates.push(n); }
            if (candidates.length === 1) {
              guideRow = r; guideCol = c; guideNum = candidates[0];
              break;
            }
          }
          if (guideRow >= 0) break;
        }
        if (guideRow < 0) {
          for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
              if (!this.board.isFixed(r, c) && this.board.getCell(r, c) === 0) {
                guideRow = r; guideCol = c;
                guideNum = this.board.getCorrectValue(r, c);
                r = 9; break;
              }
            }
          }
        }
      }
      this.guideTargetRow = guideRow;
      this.guideTargetCol = guideCol;
      this.guideTargetNum = guideNum;
      this.fingerGuide = {
        startTime: Date.now(),
        duration: 99999,
        target: 'cell_only',
        guideRow,
        guideCol,
        guideNum
      };
    }

    renderFingerGuide(ctx) {
      if (!this.fingerGuide) return;
      const elapsed = Date.now() - this.fingerGuide.startTime;
      if (elapsed > this.fingerGuide.duration) {
        this.fingerGuide = null;
        return;
      }

      const { boardX, boardY, cellSize, px, screenWidth, screenHeight } = adapter;
      const animDuration = 4000;
      const progress = Math.min(1, elapsed / animDuration);

      // Find target cell
      let targetRow, targetCol;
      if (this.fingerGuide.guideRow >= 0) {
        targetRow = this.fingerGuide.guideRow;
        targetCol = this.fingerGuide.guideCol;
      } else {
        targetRow = 4; targetCol = 4;
        if (this.board) {
          for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
              if (!this.board.isFixed(r, c) && this.board.getCell(r, c) === 0) {
                targetRow = r; targetCol = c;
                r = 9; break;
              }
            }
          }
        }
      }

      const cellCenterX = boardX + targetCol * cellSize + cellSize / 2;
      const cellCenterY = boardY + targetRow * cellSize + cellSize / 2;

      // cell_only mode: finger stays on cell, looping pulse
      if (this.fingerGuide.target === 'cell_only') {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(0, 0, screenWidth, screenHeight);

        ctx.strokeStyle = '#FFEB3B';
        ctx.lineWidth = 3;
        ctx.strokeRect(boardX + targetCol * cellSize, boardY + targetRow * cellSize, cellSize, cellSize);

        const pulse = Math.sin(elapsed / 500 * Math.PI) * px(5);
        ctx.font = `${px(90)}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('👆', cellCenterX, cellCenterY + px(35) + pulse);

        ctx.font = `bold ${px(40)}px Arial`;
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText('点击这个空格子', screenWidth / 2, px(200));
        return;
      }

      // cell_then_hint mode: two phases
      if (this.fingerGuide.target === 'cell_then_hint') {
        const toolbarLayout = this.keyboardRenderer.getToolbarLayout();
        const hintTool = toolbarLayout[4];
        const hintX = hintTool.x + hintTool.size / 2;
        const hintY = hintTool.y + hintTool.size / 2;

        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(0, 0, screenWidth, screenHeight);

        if (this.fingerGuide.phase === 'cell') {
          // Phase: point to empty cell, wait for tap
          ctx.strokeStyle = '#FFEB3B';
          ctx.lineWidth = 3;
          ctx.strokeRect(boardX + targetCol * cellSize, boardY + targetRow * cellSize, cellSize, cellSize);

          const pulse = Math.sin(elapsed / 500 * Math.PI) * px(5);
          ctx.font = `${px(90)}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText('👆', cellCenterX, cellCenterY + px(35) + pulse);

          ctx.font = `bold ${px(40)}px Arial`;
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.fillText('先点击一个空格子', screenWidth / 2, px(200));
        } else {
          // Phase: move to hint button
          const phaseElapsed = Date.now() - this.fingerGuide.phaseStart;
          const t = Math.min(1, phaseElapsed / 2000);
          const easeT = t * t * (3 - 2 * t);

          const cpX = (cellCenterX + hintX) / 2 + px(20);
          const cpY = (cellCenterY + hintY) / 2;
          const omt = 1 - easeT;
          const fingerX = omt * omt * cellCenterX + 2 * omt * easeT * cpX + easeT * easeT * hintX;
          const fingerY = omt * omt * cellCenterY + 2 * omt * easeT * cpY + easeT * easeT * hintY;

          ctx.strokeStyle = '#FFEB3B';
          ctx.lineWidth = 3;
          roundRect(ctx, hintTool.x, hintTool.y, hintTool.size, hintTool.size, px(8));
          ctx.stroke();

          ctx.font = `${px(90)}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText('👆', fingerX, fingerY + px(35));

          ctx.font = `bold ${px(40)}px Arial`;
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.fillText('再点击提示按钮', screenWidth / 2, px(200));
        }
        return;
      }

      // share_btn mode: finger points to share/求助 button
      if (this.fingerGuide.target === 'share_btn') {
        const shareBtnW = px(120);
        const shareBtnX = screenWidth - shareBtnW - px(16);
        const shareBtnY = px(250);
        const shareCenterX = shareBtnX + shareBtnW / 2;
        const shareCenterY = shareBtnY + px(28);

        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(0, 0, screenWidth, screenHeight);

        ctx.strokeStyle = '#FFEB3B';
        ctx.lineWidth = 3;
        roundRect(ctx, shareBtnX, shareBtnY, shareBtnW, px(56), px(28));
        ctx.stroke();

        const pulse = Math.sin(elapsed / 500 * Math.PI) * px(5);
        ctx.font = `${px(90)}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('👆', shareCenterX, shareCenterY + px(60) + pulse);

        ctx.font = `bold ${px(40)}px Arial`;
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText('试试让朋友帮你', screenWidth / 2, px(200));
        return;
      }

      // Determine end target
      let endX, endY, endText;
      if (this.fingerGuide.target === 'hint') {
        const toolbarLayout = this.keyboardRenderer.getToolbarLayout();
        const hintTool = toolbarLayout[4];
        endX = hintTool.x + hintTool.size / 2;
        endY = hintTool.y + hintTool.size / 2;
        endText = '再点击提示按钮';
      } else {
        const kbLayout = this.keyboardRenderer.getLayout();
        const keyIndex = (this.fingerGuide.guideNum || 1) - 1;
        const targetKey = kbLayout.keys[keyIndex];
        endX = targetKey.x + targetKey.w / 2;
        endY = targetKey.y + targetKey.h / 2;
        endText = '再点击数字填入';
      }

      // Natural curve control point
      const cpX = (cellCenterX + endX) / 2 + px(20);
      const cpY = (cellCenterY + endY) / 2;

      let fingerX, fingerY;
      let text;

      if (progress < 0.35) {
        const pulse = Math.sin(progress / 0.35 * Math.PI * 2) * px(5);
        fingerX = cellCenterX;
        fingerY = cellCenterY + pulse;
        text = '先点击一个空格子';
      } else if (progress < 0.75) {
        const t = (progress - 0.35) / 0.4;
        const easeT = t * t * (3 - 2 * t);
        const omt = 1 - easeT;
        fingerX = omt * omt * cellCenterX + 2 * omt * easeT * cpX + easeT * easeT * endX;
        fingerY = omt * omt * cellCenterY + 2 * omt * easeT * cpY + easeT * easeT * endY;
        text = endText;
      } else {
        fingerX = endX;
        fingerY = endY;
        text = endText;
      }

      // Overlay
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(0, 0, screenWidth, screenHeight);

      // Highlight cell
      if (progress < 0.75) {
        ctx.strokeStyle = '#FFEB3B';
        ctx.lineWidth = 3;
        ctx.strokeRect(boardX + targetCol * cellSize, boardY + targetRow * cellSize, cellSize, cellSize);
      }

      // Highlight end target
      if (progress >= 0.35) {
        ctx.strokeStyle = '#FFEB3B';
        ctx.lineWidth = 3;
        if (this.fingerGuide.target === 'hint') {
          const toolbarLayout = this.keyboardRenderer.getToolbarLayout();
          const hintTool = toolbarLayout[4];
          roundRect(ctx, hintTool.x, hintTool.y, hintTool.size, hintTool.size, px(8));
          ctx.stroke();
        } else {
          const kbLayout = this.keyboardRenderer.getLayout();
          const keyIndex = (this.fingerGuide.guideNum || 1) - 1;
          const targetKey = kbLayout.keys[keyIndex];
          roundRect(ctx, targetKey.x, targetKey.y, targetKey.w, targetKey.h, px(8));
          ctx.stroke();
        }
      }

      // Finger
      ctx.font = `${px(90)}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('👆', fingerX, fingerY + px(35));

      // Text
      ctx.font = `bold ${px(40)}px Arial`;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(text, screenWidth / 2, px(200));
    }

    onPause() {
      this.timer.pause();
      this.saveProgress();
    }

    onResume() {
      if (this.state === GameState.PLAYING) {
        this.timer.resume();
      }
    }
  }

  class ResultScene {
    constructor() {
      this.manager = null;
      this.levelId = 0;
      this.stars = 0;
      this.elapsed = 0;
      this.hintsUsed = 0;
      this.buttons = [];
    }

    onEnter(params) {
      this.levelId = params.levelId;
      this.stars = params.stars;
      this.elapsed = params.elapsed;
      this.hintsUsed = params.hintsUsed;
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
      ctx.fillText(`用时 ${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`, screenWidth / 2, screenHeight * 0.44);
      ctx.fillText(`使用提示 ${this.hintsUsed} 次`, screenWidth / 2, screenHeight * 0.52);
      ctx.fillText(`第 ${this.levelId} 关`, screenWidth / 2, screenHeight * 0.60);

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
            this.manager.shareService.share(this.levelId, this.stars, this.elapsed);
          }
          return;
        }
      }
    }
  }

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

  class TutorialScene {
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

  class Storage {
    save(key, data) {
      try {
        tt.setStorageSync(key, JSON.stringify(data));
      } catch (e) {
        console.warn('Storage save failed:', key, e);
      }
    }

    load(key) {
      try {
        const raw = tt.getStorageSync(key);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        console.warn('Storage load failed:', key, e);
        return null;
      }
    }

    remove(key) {
      try {
        tt.removeStorageSync(key);
      } catch (e) {
        console.warn('Storage remove failed:', key, e);
      }
    }
  }

  const DEFAULT_USER_DATA = {
    hintBalance: GAME.DAILY_LOGIN_HINTS,
    unlockedLevel: 1,
    skippedLevels: [],
    skipUsedToday: false,
    completedLevels: {},
    adUnlockedLevels: [],
    dailyRewards: {
      date: '',
      loginClaimed: false,
      adWatched: 0,
      shareCount: 0
    },
    tutorialDone: false,
    hasSeenInputGuide: false,
    hasEverFilled: false,
    lastSyncTime: 0
  };

  class UserData {
    constructor(storage) {
      this.storage = storage;
      this.data = null;
    }

    load() {
      this.data = this.storage.load('user_data') || { ...DEFAULT_USER_DATA };
      this.checkDailyReset();
      this.claimDailyLogin();
    }

    save() {
      this.storage.save('user_data', this.data);
    }

    checkDailyReset() {
      const today = new Date().toISOString().slice(0, 10);
      if (this.data.dailyRewards.date !== today) {
        this.data.dailyRewards = {
          date: today,
          loginClaimed: false,
          adWatched: 0,
          shareCount: 0
        };
        this.data.skipUsedToday = false;
        this.data.hintBalance = GAME.DAILY_LOGIN_HINTS;
      }
    }

    claimDailyLogin() {
      if (!this.data.dailyRewards.loginClaimed) {
        this.data.dailyRewards.loginClaimed = true;
        this.save();
        return true;
      }
      return false;
    }

    canWatchAd() {
      return this.data.dailyRewards.adWatched < GAME.MAX_DAILY_ADS;
    }

    claimAdReward() {
      if (!this.canWatchAd()) return false;
      this.data.dailyRewards.adWatched++;
      this.data.hintBalance = Math.min(GAME.MAX_HINT_BALANCE, this.data.hintBalance + 1);
      this.save();
      return true;
    }

    canShare() {
      return this.data.dailyRewards.shareCount < GAME.MAX_DAILY_SHARES;
    }

    claimShareReward() {
      if (!this.canShare()) return false;
      this.data.dailyRewards.shareCount++;
      this.data.hintBalance = Math.min(GAME.MAX_HINT_BALANCE, this.data.hintBalance + 1);
      this.save();
      return true;
    }

    canSkip() {
      return !this.data.skipUsedToday && this.data.skippedLevels.length < GAME.MAX_SKIPPED_LEVELS;
    }

    skipLevel(levelId) {
      if (!this.canSkip()) return false;
      this.data.skipUsedToday = true;
      this.data.skippedLevels.push(levelId);
      if (levelId >= this.data.unlockedLevel) {
        this.data.unlockedLevel = levelId + 1;
      }
      this.save();
      return true;
    }
  }

  class CloudSync {
    constructor(storage) {
      this.storage = storage;
    }

    async sync() {
      try {
        const local = this.getLocalData();
        const remote = await this.pull();

        if (!remote) {
          await this.push(local);
          return;
        }

        const merged = this.merge(local, remote);
        this.setLocalData(merged);
        await this.push(merged);
      } catch (e) {
        console.warn('CloudSync failed:', e);
      }
    }

    async pull() {
      try {
        if (!tt.cloud || !tt.cloud.callFunction) return null;
        const res = await tt.cloud.callFunction({ name: 'getUserData', data: {} });
        return res.result && res.result.data ? res.result.data : null;
      } catch (e) {
        return null;
      }
    }

    async push(data) {
      try {
        if (!tt.cloud || !tt.cloud.callFunction) return;
        await tt.cloud.callFunction({
          name: 'syncUserData',
          data: { userData: { ...data, updatedAt: Date.now() } }
        });
      } catch (e) {
        console.warn('Cloud push failed:', e);
      }
    }

    merge(local, remote) {
      const localNewer = (local.lastSyncTime || 0) >= (remote.lastSyncTime || 0);
      const authoritative = localNewer ? local : remote;

      return {
        hintBalance: authoritative.hintBalance || 0,
        unlockedLevel: Math.max(local.unlockedLevel || 1, remote.unlockedLevel || 1),
        skippedLevels: [...new Set([...(local.skippedLevels || []), ...(remote.skippedLevels || [])])],
        completedLevels: this.mergeLevels(local.completedLevels || {}, remote.completedLevels || {}),
        dailyRewards: localNewer ? local.dailyRewards : remote.dailyRewards,
        skipUsedToday: authoritative.skipUsedToday,
        tutorialDone: local.tutorialDone || remote.tutorialDone,
        lastSyncTime: Date.now()
      };
    }

    mergeLevels(localLevels, remoteLevels) {
      const merged = { ...remoteLevels };
      for (const [id, localData] of Object.entries(localLevels)) {
        if (!merged[id] || localData.stars > merged[id].stars) {
          merged[id] = localData;
        } else if (merged[id] && localData.stars === merged[id].stars) {
          merged[id] = {
            ...merged[id],
            bestTime: Math.min(localData.bestTime || Infinity, merged[id].bestTime || Infinity)
          };
        }
      }
      return merged;
    }

    getLocalData() {
      return this.storage.load('user_data') || {};
    }

    setLocalData(data) {
      this.storage.save('user_data', data);
    }
  }

  // TODO: 拿到真实广告权限后，将此 mock 替换为真实 AdService
  class AdService {
    constructor() {
      this.completedLevels = 0;
    }

    init() {}

    showRewarded() {
      return new Promise((resolve, reject) => {
        tt.showModal({
          title: '观看广告',
          content: '观看一段视频广告以获取奖励（当前为测试模式）',
          confirmText: '已观看',
          cancelText: '取消',
          success(res) {
            if (res.confirm) {
              resolve(true);
            } else {
              reject(new Error('用户取消'));
            }
          },
          fail() {
            reject(new Error('弹窗失败'));
          }
        });
      });
    }

    showInterstitial() {
      this.completedLevels++;
      if (this.completedLevels % GAME.INTERSTITIAL_INTERVAL !== 0) return;
      tt.showModal({
        title: '广告',
        content: '插屏广告位（测试模式）',
        showCancel: false
      });
    }

    showBanner() {}
    hideBanner() {}
    destroy() {}
  }

  class SoundService {
    constructor() {
      this.correctSound = null;
      this.errorSound = null;
      this.celebrateSound = null;
      this.init();
    }

    init() {
      try {
        this.correctSound = tt.createInnerAudioContext();
        this.correctSound.src = 'assets/correct.wav';
        this.errorSound = tt.createInnerAudioContext();
        this.errorSound.src = 'assets/error.wav';
        this.celebrateSound = tt.createInnerAudioContext();
        this.celebrateSound.src = 'assets/celebrate.wav';
      } catch (e) {
        console.warn('Sound init failed:', e);
      }
    }

    playCorrect() {
      try {
        if (this.celebrateSound) {
          this.celebrateSound.stop();
          this.celebrateSound.play();
        }
      } catch (e) {}
    }

    playError() {
      try {
        if (this.errorSound) {
          this.errorSound.stop();
          this.errorSound.play();
        }
        tt.vibrateShort({ type: 'light' });
      } catch (e) {}
    }
  }

  function needsAdForLevel(levelId, userData) {
    if (levelId <= 5) return false;
    if (userData.completedLevels[String(levelId)]) return false;
    if (userData.adUnlockedLevels && userData.adUnlockedLevels.includes(levelId)) return false;

    const completedIds = Object.keys(userData.completedLevels).map(Number);
    const highestCompleted = completedIds.length > 0 ? Math.max(...completedIds) : 0;

    // 通过第n关后，第n+1关自动解锁
    if (levelId <= highestCompleted + 1) return false;

    // 更远的关卡每次需要看广告
    return 'always';
  }

  class ShareService {
    getUserId() {
      try {
        return tt.getStorageSync('user_id') || 'anonymous';
      } catch (e) {
        return 'anonymous';
      }
    }

    share(levelId, stars, elapsed) {
      const min = Math.floor(elapsed / 60);
      const sec = elapsed % 60;
      const timeStr = `${min}分${sec}秒`;

      try {
        tt.shareAppMessage({
          title: `我${stars}星通过了第${levelId}关！用时${timeStr}，来挑战九宫秘境吧`,
          query: `inviter=${this.getUserId()}&level=${levelId}`,
          imageUrl: ''
        });
      } catch (e) {
        console.warn('Share failed:', e);
      }
    }

    shareProgress(levelId, board) {
      const boardStr = board.cells.join('');
      try {
        tt.shareAppMessage({
          title: `第${levelId}关我卡住了，帮我接着做吧！`,
          query: `type=progress&level=${levelId}&board=${boardStr}`,
          imageUrl: ''
        });
      } catch (e) {
        console.warn('Share progress failed:', e);
      }
    }

    parseQuery(query) {
      if (!query) return null;
      if (query.type === 'progress') {
        return { type: 'progress', levelId: Number(query.level), board: query.board };
      }
      if (query.inviter) {
        return { type: 'invite', inviterId: query.inviter, level: query.level };
      }
      return null;
    }

    async claimShareReward(inviterId) {
      try {
        const res = await tt.cloud.callFunction({
          name: 'claimShareReward',
          data: { inviterId }
        });
        return res.result;
      } catch (e) {
        return { success: false, reason: 'network_error' };
      }
    }
  }

  var levels$1 = [
  	{
  		id: 1,
  		difficulty: "beginner",
  		puzzle: "425136700637489210198572346354067891286914573971358462812793654563841927049625138",
  		solution: "425136789637489215198572346354267891286914573971358462812793654563841927749625138",
  		baseTime: 300
  	},
  	{
  		id: 2,
  		difficulty: "beginner",
  		puzzle: "360004000810000200542789030204003700038057400701042053420090001900030028000070945",
  		solution: "369124587817365294542789136254813769638957412791642853426598371975431628183276945",
  		baseTime: 300
  	},
  	{
  		id: 3,
  		difficulty: "beginner",
  		puzzle: "000020678008007000675009020040000789500300010020900500932706800061803950854200360",
  		solution: "493125678218637495675489123346512789589374216127968534932756841761843952854291367",
  		baseTime: 300
  	},
  	{
  		id: 4,
  		difficulty: "beginner",
  		puzzle: "975310068821407305040000000004000056360745080090000234206008500000024000400001803",
  		solution: "975312468821467395643859172184293756362745981597186234216938547738524619459671823",
  		baseTime: 300
  	},
  	{
  		id: 5,
  		difficulty: "beginner",
  		puzzle: "200030800760940100900265003000073986587006001306801040630000000800009004451600090",
  		solution: "245137869763948152918265473124573986587496231396821745639714528872359614451682397",
  		baseTime: 300
  	},
  	{
  		id: 6,
  		difficulty: "beginner",
  		puzzle: "400200590090583014000097000048009000056720900007045382009870026800002070021004035",
  		solution: "473216598692583714185497263248139657356728941917645382539871426864352179721964835",
  		baseTime: 300
  	},
  	{
  		id: 7,
  		difficulty: "beginner",
  		puzzle: "000007860000008005038009100273090000100004000095006380357612940004000603002043507",
  		solution: "521437869749168235638529174273891456186354792495276381357612948914785623862943517",
  		baseTime: 300
  	},
  	{
  		id: 8,
  		difficulty: "beginner",
  		puzzle: "380000570000079206007500304508007002700050431000612800000095008409803000005040690",
  		solution: "386124579154379286297586314518437962762958431943612857631295748479863125825741693",
  		baseTime: 300
  	},
  	{
  		id: 9,
  		difficulty: "beginner",
  		puzzle: "075200068081050230020069105040008356700305000508604020060042917090700000000031602",
  		solution: "975213468681457239324869175249178356716325894538694721863542917192786543457931682",
  		baseTime: 300
  	},
  	{
  		id: 10,
  		difficulty: "beginner",
  		puzzle: "090132087807050900000700003019804305376029000580003020001007090028001506003205108",
  		solution: "495132687837456912162798453219874365376529841584613729651387294728941536943265178",
  		baseTime: 300
  	},
  	{
  		id: 11,
  		difficulty: "beginner",
  		puzzle: "760200090301400607000360140007000000020004001940020500419800053005930814280040700",
  		solution: "764215398351498627892367145137659482526784931948123576419876253675932814283541769",
  		baseTime: 300
  	},
  	{
  		id: 12,
  		difficulty: "beginner",
  		puzzle: "000003704082045030030080000200500076810060023600830501450076000078904602000050407",
  		solution: "569123784782645139134789265243591876815467923697832541451276398378914652926358417",
  		baseTime: 300
  	},
  	{
  		id: 13,
  		difficulty: "beginner",
  		puzzle: "079103406002600100608574903000050700790340800800097600007900000900705040251408097",
  		solution: "579123486342689175618574923124856739796341852835297614487932561963715248251468397",
  		baseTime: 300
  	},
  	{
  		id: 14,
  		difficulty: "beginner",
  		puzzle: "401230970000010320000890064200100000178600500009308207904562700005001609700003850",
  		solution: "461235978897416325532897164253179486178624593649358217984562731325781649716943852",
  		baseTime: 300
  	},
  	{
  		id: 15,
  		difficulty: "beginner",
  		puzzle: "920040786060038194004090300230019040008360002009000500491000078070000401300071009",
  		solution: "923145786567238194814796325236519847758364912149827563491653278675982431382471659",
  		baseTime: 300
  	},
  	{
  		id: 16,
  		difficulty: "beginner",
  		puzzle: "000010000024500100500890024006179458085264000479350006000020800803605900902080001",
  		solution: "398412567724536189561897324236179458185264793479358216647921835813645972952783641",
  		baseTime: 300
  	},
  	{
  		id: 17,
  		difficulty: "beginner",
  		puzzle: "000003009000108472284609000035000708400701930007430260050810094000020000340090026",
  		solution: "571243689963158472284679513135962748426781935897435261752816394619324857348597126",
  		baseTime: 300
  	},
  	{
  		id: 18,
  		difficulty: "beginner",
  		puzzle: "800000600900307200762809040104908060200070050030024890300091520420753006500400100",
  		solution: "813245679945367218762819345154938762289176453637524891378691524421753986596482137",
  		baseTime: 300
  	},
  	{
  		id: 19,
  		difficulty: "beginner",
  		puzzle: "900040078086309020050087000167400900009021800030050040871003094620004087304802000",
  		solution: "913245678786319425452687139167438952549721863238956741871563294625194387394872516",
  		baseTime: 300
  	},
  	{
  		id: 20,
  		difficulty: "beginner",
  		puzzle: "007000900100296470069080000300000090078069030005023704824057009950030640706941050",
  		solution: "247315968183296475569784123312478596478569231695123784824657319951832647736941852",
  		baseTime: 300
  	}
  ];
  var beginnerPuzzles = {
  	levels: levels$1
  };

  var levels = [
  	{
  		id: 21,
  		difficulty: "easy",
  		puzzle: "007043080603000001810000200100089007000510008582000000005901000291008005068352140",
  		solution: "927143586653827491814695273146289357379514628582736914435971862291468735768352149",
  		baseTime: 480
  	},
  	{
  		id: 22,
  		difficulty: "easy",
  		puzzle: "005000800080306507206080000007060005000400302903810000500040708810032004004950030",
  		solution: "375124869481396527296587143147263985658479312923815476532641798819732654764958231",
  		baseTime: 480
  	},
  	{
  		id: 23,
  		difficulty: "easy",
  		puzzle: "000106000060287000000000203520000007380760000079020316100000908634900100892000005",
  		solution: "245136789963287451718594263526413897381769524479825316157642938634958172892371645",
  		baseTime: 480
  	},
  	{
  		id: 24,
  		difficulty: "easy",
  		puzzle: "100000090063207150070000320204069500000300400080050960015600709096700001400000600",
  		solution: "142536897963287154578914326234169578659378412781452963815623749396745281427891635",
  		baseTime: 480
  	},
  	{
  		id: 25,
  		difficulty: "easy",
  		puzzle: "300005690061030078000007001235700064000000007019020083000080009900306020050090006",
  		solution: "378145692561239478492867351235718964846953217719624583623581749984376125157492836",
  		baseTime: 480
  	},
  	{
  		id: 26,
  		difficulty: "easy",
  		puzzle: "305040009006109200008005410257368041063700000400020006000000080870050300092003070",
  		solution: "315247869746189253928635417257368941163794528489521736634972185871456392592813674",
  		baseTime: 480
  	},
  	{
  		id: 27,
  		difficulty: "easy",
  		puzzle: "000035680000000945000000032000401300170060004035800001500002498810504706002706010",
  		solution: "294135687381627945756948132628451379179263854435879261567312498813594726942786513",
  		baseTime: 480
  	},
  	{
  		id: 28,
  		difficulty: "easy",
  		puzzle: "003000008040070000500091024000008057005740836080600400400000200608500009930400085",
  		solution: "193254678842376591576891324364128957215749836789635412451987263628513749937462185",
  		baseTime: 480
  	},
  	{
  		id: 29,
  		difficulty: "easy",
  		puzzle: "100006058500398010600007200016080005090700080000000002201050300900600500730001064",
  		solution: "173246958524398617689517243316482795492735186857169432261854379948673521735921864",
  		baseTime: 480
  	},
  	{
  		id: 30,
  		difficulty: "easy",
  		puzzle: "500020604000600100631048205100006000070590800068200041200900000700804010000000908",
  		solution: "597123684842659173631748295125486739374591826968237541283915467759864312416372958",
  		baseTime: 480
  	},
  	{
  		id: 31,
  		difficulty: "easy",
  		puzzle: "000000007010069038009050240340805076050610024100000000930000400001036080670082300",
  		solution: "583124697214769538769358241342895176857613924196247853938571462421936785675482319",
  		baseTime: 480
  	},
  	{
  		id: 32,
  		difficulty: "easy",
  		puzzle: "400206089090007062000009143030010000059000000701803000003002050002350017500060208",
  		solution: "415236789398147562627589143236715894859624371741893625183472956962358417574961238",
  		baseTime: 480
  	},
  	{
  		id: 33,
  		difficulty: "easy",
  		puzzle: "040000000003009001000070230326541980019800020005000310060300870007905042004028600",
  		solution: "248153769673289451591476238326541987419837526785692314962314875837965142154728693",
  		baseTime: 480
  	},
  	{
  		id: 34,
  		difficulty: "easy",
  		puzzle: "930000756000060140006500098160090007700380900000057002072000830800005001040230570",
  		solution: "938124756257869143416573298165492387724381965389657412572916834893745621641238579",
  		baseTime: 480
  	},
  	{
  		id: 35,
  		difficulty: "easy",
  		puzzle: "805020300010000008000030000506910070070003010108270400723860009900347006000000001",
  		solution: "845126397317459628269738154536914872472683915198275463723861549951347286684592731",
  		baseTime: 480
  	},
  	{
  		id: 36,
  		difficulty: "easy",
  		puzzle: "800206000029107580000000013050600000030504061604081025080700040471062000060000002",
  		solution: "815236497329147586746895213157629834238574961694381725582713649471962358963458172",
  		baseTime: 480
  	},
  	{
  		id: 37,
  		difficulty: "easy",
  		puzzle: "870030005025179000943500000000002507060953010250008900307800000000091030490320000",
  		solution: "871234695625179348943586172139642587768953214254718963317865429582491736496327851",
  		baseTime: 480
  	},
  	{
  		id: 38,
  		difficulty: "easy",
  		puzzle: "016005008490000005000009300125000006630891570700060013000910800001758030900300004",
  		solution: "316245798497183265852679341125437986634891572789562413563914827241758639978326154",
  		baseTime: 480
  	},
  	{
  		id: 39,
  		difficulty: "easy",
  		puzzle: "080102060410096003620078050050001098008000000004007010042600300800200900900700001",
  		solution: "589132467417596823623478159256341798178925634394867512742619385831254976965783241",
  		baseTime: 480
  	},
  	{
  		id: 40,
  		difficulty: "easy",
  		puzzle: "042517600079200100010430000103006024408072010260090300780000000000005030600000490",
  		solution: "342517689579268143816439275193856724458372916267194358784923561921645837635781492",
  		baseTime: 480
  	},
  	{
  		id: 41,
  		difficulty: "easy",
  		puzzle: "800210470004008023010670090100007080007406031002050047900002004001805009600001000",
  		solution: "859213476764598123213674598146327985597486231382159647935762814421835769678941352",
  		baseTime: 480
  	},
  	{
  		id: 42,
  		difficulty: "easy",
  		puzzle: "000002000006304005007000134192746000360500709080000002050017000008200300201003596",
  		solution: "439152687816374925527869134192746853364528719785931462953617248648295371271483596",
  		baseTime: 480
  	},
  	{
  		id: 43,
  		difficulty: "easy",
  		puzzle: "253004070000000000900253406084032090365000000700060103400906851000540069006000020",
  		solution: "253614978641879532978253416184732695365198247729465183437926851812547369596381724",
  		baseTime: 480
  	},
  	{
  		id: 44,
  		difficulty: "easy",
  		puzzle: "000100007017089204009000063104200980900008400000400002751030609300000000008062305",
  		solution: "543126897617389254289547163174253986925678431836491572751834629362915748498762315",
  		baseTime: 480
  	},
  	{
  		id: 45,
  		difficulty: "easy",
  		puzzle: "120000097005081306007309000231540070089130000500200000058600000002000000090812753",
  		solution: "123465897945781326867329145231546978489137562576298431358674219712953684694812753",
  		baseTime: 480
  	},
  	{
  		id: 46,
  		difficulty: "easy",
  		puzzle: "000305009000008206080690050029510408570400600400007000002043060000051804800902010",
  		solution: "146325789935178246287694153329516478571489632468237591712843965693751824854962317",
  		baseTime: 480
  	},
  	{
  		id: 47,
  		difficulty: "easy",
  		puzzle: "100203000000000005006008304080900540500000800690800020019706002805490173700001060",
  		solution: "158243697437169285926578314283917546571624839694835721319786452865492173742351968",
  		baseTime: 480
  	},
  	{
  		id: 48,
  		difficulty: "easy",
  		puzzle: "650203890020080000301079504100007302007160900005002700000508430540000008800000059",
  		solution: "654213897729485163381679524168957342237164985495832716976528431542391678813746259",
  		baseTime: 480
  	},
  	{
  		id: 49,
  		difficulty: "easy",
  		puzzle: "304012078006400009000608043060000307100000502005000080003751000050000800429830000",
  		solution: "394512678816473259572698143268145397147389562935267481683751924751924836429836715",
  		baseTime: 480
  	},
  	{
  		id: 50,
  		difficulty: "easy",
  		puzzle: "000040008500370160007000004306008900000690000009037000060050041718964200030700890",
  		solution: "623149578584372169197586324346218957271695483859437612962853741718964235435721896",
  		baseTime: 480
  	}
  ];
  var easyPuzzles = {
  	levels: levels
  };

  // Init font sizes
  initFontSizes(adapter.cellSize, adapter.px);

  // Init services
  const storage = new Storage();
  const userData = new UserData(storage);
  userData.load();

  const cloudSync = new CloudSync(storage);
  const adService = new AdService();
  const shareService = new ShareService();
  const soundService = new SoundService();
  adService.init();

  // Setup canvas
  let screenCanvas;
  if (typeof canvas !== 'undefined') {
    screenCanvas = canvas;
  } else {
    screenCanvas = tt.createCanvas();
  }
  const ctx = screenCanvas.getContext('2d');
  screenCanvas.width = adapter.screenWidth * adapter.dpr;
  screenCanvas.height = adapter.screenHeight * adapter.dpr;
  ctx.scale(adapter.dpr, adapter.dpr);

  // Init scene manager
  const sceneManager = new SceneManager();
  sceneManager.init(ctx);
  sceneManager.storage = storage;
  sceneManager.userData = userData;
  sceneManager.adService = adService;
  sceneManager.shareService = shareService;
  sceneManager.soundService = soundService;
  sceneManager.puzzles = {
    beginner: beginnerPuzzles,
    easy: easyPuzzles
  };

  // Register scenes
  sceneManager.register('home', new HomeScene());
  sceneManager.register('levelSelect', new LevelSelectScene());
  sceneManager.register('game', new GameScene());
  sceneManager.register('result', new ResultScene());
  sceneManager.register('tutorial', new TutorialScene());

  // Check launch options
  const launchOptions = tt.getLaunchOptionsSync();
  const launchInfo = shareService.parseQuery(launchOptions.query);

  if (launchInfo && launchInfo.type === 'progress') {
    // Unlock the shared level for the helper
    const levelId = launchInfo.levelId;
    if (levelId > userData.data.unlockedLevel) {
      userData.data.unlockedLevel = levelId;
    }
    if (!userData.data.adUnlockedLevels) userData.data.adUnlockedLevels = [];
    if (!userData.data.adUnlockedLevels.includes(levelId)) {
      userData.data.adUnlockedLevels.push(levelId);
    }
    userData.save();
    sceneManager.switchTo('game', { levelId, sharedBoard: launchInfo.board, fromScene: 'home' });
  } else if (launchInfo && launchInfo.type === 'invite') {
    shareService.claimShareReward(launchInfo.inviterId).then((res) => {
      if (res && res.success) {
        userData.claimShareReward();
      }
    });
    sceneManager.switchTo('home');
  } else {
    // Start at home screen directly
    sceneManager.switchTo('home');
  }

  // Cloud sync on startup
  cloudSync.sync();

  // Touch events
  tt.onTouchStart((e) => {
    const touch = e.touches[0];
    sceneManager.onTouchStart(
      touch.clientX,
      touch.clientY
    );
  });

  tt.onTouchEnd((e) => {
    const touch = e.changedTouches[0];
    sceneManager.onTouchEnd(
      touch.clientX,
      touch.clientY
    );
  });

  // Game loop
  let lastRenderTime = 0;
  const targetFPS = 30;
  const frameInterval = 1000 / targetFPS;

  function gameLoop(timestamp) {
    if (timestamp - lastRenderTime >= frameInterval) {
      ctx.clearRect(0, 0, adapter.screenWidth, adapter.screenHeight);
      sceneManager.update();
      sceneManager.render();
      lastRenderTime = timestamp;
    }
    requestAnimationFrame(gameLoop);
  }
  requestAnimationFrame(gameLoop);

  // Lifecycle
  tt.onHide(() => {
    const current = sceneManager.current();
    if (current && current.onPause) current.onPause();
    cloudSync.sync();
  });

  tt.onShow(() => {
    userData.checkDailyReset();
    const current = sceneManager.current();
    if (current && current.onResume) current.onResume();
  });

})();
