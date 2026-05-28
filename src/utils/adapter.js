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
const boardY = Math.floor(screenHeight * 0.1);

const keyboardY = boardY + boardActualSize + px(40);
const keyboardHeight = screenHeight - keyboardY - px(30);

export default {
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
