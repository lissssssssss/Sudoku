import adapter from './utils/adapter.js';
import { initFontSizes } from './config.js';
import SceneManager from './scenes/SceneManager.js';
import HomeScene from './scenes/HomeScene.js';
import LevelSelectScene from './scenes/LevelSelectScene.js';
import GameScene from './scenes/GameScene.js';
import ResultScene from './scenes/ResultScene.js';
import TutorialScene from './scenes/TutorialScene.js';
import Storage from './data/Storage.js';
import UserData from './data/UserData.js';
import CloudSync from './data/CloudSync.js';
import AdService from './services/AdService.js';
import ShareService from './services/ShareService.js';

import beginnerPuzzles from '../assets/puzzles/beginner.json';
import easyPuzzles from '../assets/puzzles/easy.json';

// Init font sizes
initFontSizes(adapter.cellSize, adapter.px);

// Init services
const storage = new Storage();
const userData = new UserData(storage);
userData.load();

const cloudSync = new CloudSync(storage);
const adService = new AdService();
const shareService = new ShareService();
adService.init();

// Setup canvas
const screenCanvas = canvas;
const ctx = screenCanvas.getContext('2d');
screenCanvas.width = adapter.screenWidth * adapter.dpr;
screenCanvas.height = adapter.screenHeight * adapter.dpr;
ctx.scale(adapter.dpr, adapter.dpr);

// Init scene manager
const sceneManager = new SceneManager();
sceneManager.init(ctx);
sceneManager.storage = storage;
sceneManager.userData = userData;
sceneManager.adService = adService;
sceneManager.shareService = shareService;
sceneManager.puzzles = {
  beginner: beginnerPuzzles,
  easy: easyPuzzles
};

// Register scenes
sceneManager.register('home', new HomeScene());
sceneManager.register('levelSelect', new LevelSelectScene());
sceneManager.register('game', new GameScene());
sceneManager.register('result', new ResultScene());
sceneManager.register('tutorial', new TutorialScene());

// Check launch options
const launchOptions = tt.getLaunchOptionsSync();
const inviteInfo = shareService.parseInviteQuery(launchOptions.query);

if (inviteInfo) {
  sceneManager.isFromInvite = true;
  shareService.claimShareReward(inviteInfo.inviterId).then((res) => {
    if (res && res.success) {
      userData.claimShareReward();
    }
  });
} else {
  sceneManager.isFromInvite = false;
}

// Determine start scene
if (!userData.data.tutorialDone) {
  sceneManager.switchTo('tutorial', {
    onComplete: () => sceneManager.switchTo('game', { levelId: 1 })
  });
} else {
  sceneManager.switchTo('home');
}

// Cloud sync on startup
cloudSync.sync();

// Touch events
tt.onTouchStart((e) => {
  const touch = e.touches[0];
  sceneManager.onTouchStart(
    touch.clientX,
    touch.clientY
  );
});

tt.onTouchEnd((e) => {
  const touch = e.changedTouches[0];
  sceneManager.onTouchEnd(
    touch.clientX,
    touch.clientY
  );
});

// Game loop
let lastRenderTime = 0;
const targetFPS = 30;
const frameInterval = 1000 / targetFPS;

function gameLoop(timestamp) {
  if (timestamp - lastRenderTime >= frameInterval) {
    ctx.clearRect(0, 0, adapter.screenWidth, adapter.screenHeight);
    sceneManager.update();
    sceneManager.render();
    lastRenderTime = timestamp;
  }
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);

// Lifecycle
tt.onHide(() => {
  const current = sceneManager.current();
  if (current && current.onPause) current.onPause();
  cloudSync.sync();
});

tt.onShow(() => {
  userData.checkDailyReset();
  const current = sceneManager.current();
  if (current && current.onResume) current.onResume();
});
