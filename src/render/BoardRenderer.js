import adapter from '../utils/adapter.js';
import { COLORS, FONT } from '../config.js';

export default class BoardRenderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.numberCache = null;
  }

  buildNumberCache() {
    this.numberCache = {};
    for (let n = 1; n <= 9; n++) {
      const c = tt.createCanvas();
      const size = adapter.cellSize * adapter.dpr;
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');
      ctx.scale(adapter.dpr, adapter.dpr);
      ctx.font = `bold ${FONT.cellNumber}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = COLORS.textFixed;
      ctx.fillText(String(n), adapter.cellSize / 2, adapter.cellSize / 2);
      this.numberCache[`fixed_${n}`] = c;

      const c2 = tt.createCanvas();
      c2.width = size;
      c2.height = size;
      const ctx2 = c2.getContext('2d');
      ctx2.scale(adapter.dpr, adapter.dpr);
      ctx2.font = `bold ${FONT.cellNumber}px Arial`;
      ctx2.textAlign = 'center';
      ctx2.textBaseline = 'middle';
      ctx2.fillStyle = COLORS.textUser;
      ctx2.fillText(String(n), adapter.cellSize / 2, adapter.cellSize / 2);
      this.numberCache[`user_${n}`] = c2;

      const c3 = tt.createCanvas();
      c3.width = size;
      c3.height = size;
      const ctx3 = c3.getContext('2d');
      ctx3.scale(adapter.dpr, adapter.dpr);
      ctx3.font = `bold ${FONT.cellNumber}px Arial`;
      ctx3.textAlign = 'center';
      ctx3.textBaseline = 'middle';
      ctx3.fillStyle = COLORS.textError;
      ctx3.fillText(String(n), adapter.cellSize / 2, adapter.cellSize / 2);
      this.numberCache[`error_${n}`] = c3;
    }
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
    if (!this.numberCache) this.buildNumberCache();
    const { boardX, boardY, cellSize } = adapter;

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const num = puzzle[r * 9 + c];
        if (num !== '0' && num !== 0) {
          const x = boardX + c * cellSize;
          const y = boardY + r * cellSize;
          this.ctx.drawImage(this.numberCache[`fixed_${num}`], x, y, cellSize, cellSize);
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
    if (!this.numberCache) this.buildNumberCache();
    const { boardX, boardY, cellSize } = adapter;

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (puzzle[r * 9 + c] !== '0' && puzzle[r * 9 + c] !== 0) continue;
        const num = board[r * 9 + c];
        if (!num || num === 0 || num === '0') continue;

        const isConflict = conflicts && conflicts.has(`${r},${c}`);
        const key = isConflict ? `error_${num}` : `user_${num}`;
        const x = boardX + c * cellSize;
        const y = boardY + r * cellSize;
        this.ctx.drawImage(this.numberCache[key], x, y, cellSize, cellSize);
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
