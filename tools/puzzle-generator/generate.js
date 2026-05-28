const { isValid, solve } = require('./solver');
const { digHoles } = require('./digger');
const fs = require('fs');
const path = require('path');

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function fillDiagonalBoxes(board) {
  for (let box = 0; box < 3; box++) {
    const startRow = box * 3;
    const startCol = box * 3;
    const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    let idx = 0;
    for (let r = startRow; r < startRow + 3; r++) {
      for (let c = startCol; c < startCol + 3; c++) {
        board[r][c] = nums[idx++];
      }
    }
  }
}

function generateFullBoard() {
  const board = Array.from({ length: 9 }, () => Array(9).fill(0));
  fillDiagonalBoxes(board);
  solve(board);
  return board;
}

function boardToString(board) {
  return board.map(row => row.join('')).join('');
}

const BASE_TIMES = {
  beginner: 300,
  easy: 480,
  medium: 900,
  hard: 1500,
  expert: 2400
};

function generatePuzzles(difficulty, count) {
  const levels = [];

  for (let i = 0; i < count; i++) {
    const solution = generateFullBoard();
    const puzzle = digHoles(solution, difficulty);

    levels.push({
      id: i + 1,
      difficulty,
      puzzle: boardToString(puzzle),
      solution: boardToString(solution),
      baseTime: BASE_TIMES[difficulty]
    });

    process.stdout.write(`\r  Generating ${difficulty}: ${i + 1}/${count}`);
  }
  process.stdout.write('\n');

  return { levels };
}

function main() {
  const args = process.argv.slice(2);
  let difficulty = 'beginner';
  let count = 20;
  let output = '';
  let startId = 1;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--difficulty' || args[i] === '-d') difficulty = args[++i];
    else if (args[i] === '--count' || args[i] === '-c') count = parseInt(args[++i]);
    else if (args[i] === '--output' || args[i] === '-o') output = args[++i];
    else if (args[i] === '--start-id') startId = parseInt(args[++i]);
  }

  if (!output) {
    output = path.resolve(__dirname, `../../assets/puzzles/${difficulty}.json`);
  } else if (!path.isAbsolute(output)) {
    output = path.resolve(process.cwd(), output);
  }

  console.log(`Generating ${count} ${difficulty} puzzles...`);
  const data = generatePuzzles(difficulty, count);

  data.levels.forEach((level, i) => {
    level.id = startId + i;
  });

  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(data, null, 2));
  console.log(`Written to ${output}`);
}

main();
