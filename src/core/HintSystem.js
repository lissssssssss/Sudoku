export default class HintSystem {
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
