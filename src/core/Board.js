export default class Board {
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
