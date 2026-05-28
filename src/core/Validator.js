export default class Validator {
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
