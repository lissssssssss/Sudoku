import adapter from '../utils/adapter.js';
import { COLORS, FONT, GAME } from '../config.js';
import Board from '../core/Board.js';
import Validator from '../core/Validator.js';
import Timer from '../core/Timer.js';
import HintSystem from '../core/HintSystem.js';
import HistoryStack from '../core/HistoryStack.js';
import StarRating from '../core/StarRating.js';
import BoardRenderer from '../render/BoardRenderer.js';
import KeyboardRenderer from '../render/KeyboardRenderer.js';
import UIRenderer from '../render/UIRenderer.js';

const GameState = {
  IDLE: 'idle',
  PLAYING: 'playing',
  PAUSED: 'paused',
  RESULT: 'result'
};

export default class GameScene {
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
    this.errorCount = 0;
  }

  onEnter(params) {
    this.levelId = params.levelId || 1;
    this.loadLevel(this.levelId);
    this.state = GameState.PLAYING;
    this.timer.start();
    this.selectedRow = -1;
    this.selectedCol = -1;
    this.noteMode = false;
    this.conflicts = new Set();
    this.toast = null;
    this.highlightCells = null;
    this.errorCount = 0;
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

    const save = this.manager.storage.load('save_current');
    if (save && save.levelId === levelId) {
      this.board.restore(save);
      this.timer.setElapsed(save.elapsed || 0);
      if (save.history) this.history.restore(save);
      if (save.hintsUsed) this.hintSystem.hintsUsed = save.hintsUsed;
      if (save.highlightsUsed) this.hintSystem.highlightsUsed = save.highlightsUsed;
      if (save.errChecksUsed) this.hintSystem.errChecksUsed = save.errChecksUsed;
      if (save.errorCount) this.errorCount = save.errorCount;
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
      errorCount: this.errorCount,
      timestamp: Date.now()
    };
    this.manager.storage.save('save_current', data);
  }

  update() {
    if (this.toast && Date.now() > this.toastTimer) {
      this.toast = null;
    }
    if (this.highlightCells && Date.now() > this.highlightTimer) {
      this.highlightCells = null;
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

    // Header: level info + timer
    const difficulty = this.levelId <= GAME.BEGINNER_MAX_LEVEL ? 'beginner' : 'easy';
    this.uiRenderer.drawLevelInfo(this.levelId, difficulty, screenWidth * 0.3, adapter.boardY - px(30));
    this.uiRenderer.drawTimer(this.timer.getSeconds(), screenWidth * 0.75, adapter.boardY - px(30));

    // Hint badge
    this.uiRenderer.drawHintBadge(
      this.manager.userData.data.hintBalance,
      screenWidth * 0.85,
      adapter.boardY - px(30)
    );

    // Keyboard + toolbar
    const activeNum = (this.selectedRow >= 0 && this.selectedCol >= 0) ? this.board.getCell(this.selectedRow, this.selectedCol) : 0;
    this.keyboardRenderer.draw(activeNum, this.noteMode);

    // Pause button
    ctx.font = `${px(28)}px Arial`;
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.toolbarIcon;
    ctx.fillText('⏸', px(16), adapter.boardY - px(30));

    // Toast
    if (this.toast) {
      this.uiRenderer.drawToast(this.toast);
    }
  }

  onTouchStart() {}

  onTouchEnd(x, y) {
    if (this.state !== GameState.PLAYING) return;
    if (!this.board) return;

    const { px } = adapter;

    // Pause button
    if (x < px(60) && y < adapter.boardY) {
      this.timer.pause();
      this.state = GameState.PAUSED;
      this.saveProgress();
      this.manager.switchTo('home');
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
      }
      return;
    }

    // Keyboard/toolbar tap
    const hit = this.keyboardRenderer.hitTest(x, y);
    if (!hit) return;

    if (hit.type === 'number') {
      this.handleNumberInput(hit.value);
    } else if (hit.type === 'tool') {
      this.handleTool(hit.value);
    }
  }

  handleNumberInput(num) {
    if (this.selectedRow < 0 || this.selectedCol < 0) return;
    if (this.board.isFixed(this.selectedRow, this.selectedCol)) return;

    if (this.noteMode) {
      const action = this.board.toggleNote(this.selectedRow, this.selectedCol, num);
      if (action) this.history.push(action);
    } else {
      const prev = this.board.getCell(this.selectedRow, this.selectedCol);
      const result = this.board.setCell(this.selectedRow, this.selectedCol, num);
      if (result) {
        this.history.push({ type: 'set', ...result });
        const correct = this.levelData.solution.charAt(this.selectedRow * 9 + this.selectedCol);
        if (String(num) !== correct) this.errorCount++;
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
    if (this.selectedRow < 0 || this.selectedCol < 0) {
      // No cell selected, try highlight solvable
      const result = this.hintSystem.highlightSolvable();
      if (result.error === 'limit_reached') {
        this.showToast('本局高亮次数已用完');
      } else if (result.cells.length === 0) {
        this.showToast('当前没有可直接确定的格子');
      } else {
        this.highlightCells = result.cells;
        this.highlightTimer = Date.now() + GAME.HIGHLIGHT_DURATION;
      }
      return;
    }

    const result = this.hintSystem.revealCell(this.selectedRow, this.selectedCol);
    if (!result) return;
    if (result.error === 'no_hints') {
      this.showToast('提示次数不足');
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
    const score = StarRating.score(elapsed, this.levelData.baseTime, this.errorCount, this.hintSystem.hintsUsed);

    // Clear save
    this.manager.storage.save('save_current', null);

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

    this.manager.switchTo('result', {
      levelId: this.levelId,
      stars,
      elapsed,
      hintsUsed: this.hintSystem.hintsUsed,
      errorCount: this.errorCount,
      score
    });
  }

  showToast(text) {
    this.toast = text;
    this.toastTimer = Date.now() + GAME.TOAST_DURATION;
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
