const { countSolutions } = require('./solver');

const DIFFICULTY_CONFIG = {
  beginner: { clues: [36, 40] },
  easy:     { clues: [32, 35] },
  medium:   { clues: [28, 31] },
  hard:     { clues: [24, 27] },
  expert:   { clues: [20, 23] }
};

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function digHoles(solution, difficulty) {
  const config = DIFFICULTY_CONFIG[difficulty];
  if (!config) throw new Error(`Unknown difficulty: ${difficulty}`);

  const targetClues = randomInt(config.clues[0], config.clues[1]);
  const targetRemove = 81 - targetClues;

  const puzzle = solution.map(row => [...row]);

  const positions = shuffle(
    Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9])
  );

  let removed = 0;
  for (const [row, col] of positions) {
    if (removed >= targetRemove) break;

    const backup = puzzle[row][col];
    puzzle[row][col] = 0;

    if (countSolutions(puzzle.map(r => [...r])) === 1) {
      removed++;
    } else {
      puzzle[row][col] = backup;
    }
  }

  return puzzle;
}

module.exports = { digHoles, DIFFICULTY_CONFIG };
