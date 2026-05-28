import json from '@rollup/plugin-json';

export default {
  input: 'src/main.js',
  output: {
    file: 'game.js',
    format: 'iife',
    name: 'SudokuGame'
  },
  plugins: [json()]
};
