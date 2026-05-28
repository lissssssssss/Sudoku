function isValid(board, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (board[row][i] === num) return false;
    if (board[i][col] === num) return false;
  }
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (board[r][c] === num) return false;
    }
  }
  return true;
}

function findEmpty(board) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) return [r, c];
    }
  }
  return null;
}

function countSolutions(board, limit = 2) {
  let count = 0;

  function backtrack() {
    if (count >= limit) return;
    const empty = findEmpty(board);
    if (!empty) { count++; return; }

    const [row, col] = empty;
    for (let num = 1; num <= 9; num++) {
      if (isValid(board, row, col, num)) {
        board[row][col] = num;
        backtrack();
        board[row][col] = 0;
      }
    }
  }

  backtrack();
  return count;
}

function solve(board) {
  const empty = findEmpty(board);
  if (!empty) return true;

  const [row, col] = empty;
  for (let num = 1; num <= 9; num++) {
    if (isValid(board, row, col, num)) {
      board[row][col] = num;
      if (solve(board)) return true;
      board[row][col] = 0;
    }
  }
  return false;
}

module.exports = { isValid, findEmpty, countSolutions, solve };
