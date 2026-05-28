# 数独小游戏 - 技术方案文档

## 1. 项目结构

```
sudoku/
├── game.json                    # 小游戏全局配置
├── project.config.json          # 开发者工具项目配置
├── src/
│   ├── main.js                  # 入口文件，初始化游戏循环
│   ├── config.js                # 全局常量配置
│   ├── scenes/                  # 场景模块
│   │   ├── SceneManager.js      # 场景调度器
│   │   ├── HomeScene.js         # 首页场景
│   │   ├── LevelSelectScene.js  # 关卡选择场景
│   │   ├── GameScene.js         # 游戏主场景
│   │   └── ResultScene.js       # 通关结算场景
│   ├── core/                    # 游戏核心逻辑
│   │   ├── Board.js             # 棋盘数据模型
│   │   ├── Validator.js         # 校验器（行/列/宫冲突检测）
│   │   ├── Timer.js             # 计时器
│   │   ├── HintSystem.js        # 提示系统
│   │   ├── HistoryStack.js      # 操作历史（撤销/重做）
│   │   └── StarRating.js        # 星级评价计算
│   ├── render/                  # 渲染层
│   │   ├── Renderer.js          # 主渲染器（管理多层 Canvas）
│   │   ├── BoardRenderer.js     # 棋盘渲染
│   │   ├── KeyboardRenderer.js  # 数字键盘渲染
│   │   └── UIRenderer.js        # 通用 UI 渲染（按钮、弹窗、Toast）
│   ├── ui/                      # UI 组件抽象
│   │   ├── Button.js            # 按钮组件
│   │   ├── Dialog.js            # 弹窗组件
│   │   ├── Toast.js             # 轻提示
│   │   └── TouchArea.js         # 触摸热区
│   ├── data/                    # 数据层
│   │   ├── Storage.js           # 本地存储封装
│   │   ├── CloudSync.js         # 云端同步
│   │   └── UserData.js          # 用户数据管理
│   ├── services/                # 外部服务
│   │   ├── AdService.js         # 广告服务封装
│   │   └── ShareService.js      # 分享服务封装
│   └── utils/                   # 工具函数
│       ├── math.js              # 数学工具
│       ├── animation.js         # 补间动画
│       └── adapter.js           # 屏幕适配
├── assets/
│   ├── puzzles/                 # 题库 JSON
│   │   ├── beginner.json        # 入门 1-20 关
│   │   └── easy.json            # 简单 21-50 关
│   ├── images/                  # 图片资源
│   └── audio/                   # 音效资源（可选）
└── tools/
    └── puzzle-generator/        # 题库生成工具（Node.js 脚本，不打包到小游戏）
        ├── generate.js          # 生成入口
        ├── solver.js            # 数独求解器
        └── digger.js            # 挖空策略
```

### 配置文件

**game.json**
```json
{
  "deviceOrientation": "portrait",
  "showStatusBar": false,
  "networkTimeout": {
    "request": 10000
  },
  "subpackages": []
}
```

**project.config.json**
```json
{
  "appid": "ttXXXXXXXX",
  "projectname": "sudoku",
  "setting": {
    "es6": true,
    "minified": true
  }
}
```

---

## 2. 模块架构

```
┌─────────────────────────────────────────────────────┐
│                    main.js (游戏循环)                  │
├─────────────────────────────────────────────────────┤
│                  SceneManager (场景调度)               │
├────────────┬────────────┬───────────┬───────────────┤
│ HomeScene  │ LevelSelect│ GameScene │ ResultScene   │
├────────────┴────────────┴───────────┴───────────────┤
│         Renderer (分层 Canvas 渲染)                    │
├─────────────────────────────────────────────────────┤
│  Board │ Validator │ Timer │ HintSystem │ History   │
├─────────────────────────────────────────────────────┤
│  Storage │ CloudSync │ AdService │ ShareService     │
├─────────────────────────────────────────────────────┤
│              tt.* API (抖音小游戏运行时)                │
└─────────────────────────────────────────────────────┘
```

### 模块职责

| 模块 | 职责 | 对外接口 |
|------|------|---------|
| SceneManager | 场景切换、生命周期管理 | switchTo(scene), current() |
| Board | 棋盘状态、数字填入/清除 | setCell(), getCell(), isComplete() |
| Validator | 实时冲突检测 | validate(row, col, num), getConflicts() |
| Timer | 计时、暂停/恢复 | start(), pause(), resume(), getTime() |
| HintSystem | 提示逻辑、余额管理 | revealCell(), highlightSolvable(), checkErrors() |
| HistoryStack | 操作记录 | push(action), undo(), redo() |
| Renderer | 多层 Canvas 管理、脏区重绘 | render(), markDirty(region) |
| Storage | tt.setStorage/getStorage 封装 | save(key, data), load(key) |
| CloudSync | 云端 CRUD + 冲突合并 | sync(), pull(), push() |

---

## 3. 核心数据结构

### 3.1 关卡数据格式（题库 JSON）

```javascript
// assets/puzzles/beginner.json
{
  "levels": [
    {
      "id": 1,
      "difficulty": "beginner",
      "puzzle": "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
      "solution": "534678912672195348198342567859761423426853791713924856961537284287419635345286179",
      "baseTime": 300  // 基准时间（秒）
    }
  ]
}
```

说明：
- `puzzle` 和 `solution` 均为 81 位字符串，按行展开（第1-9位 = 第1行），`0` 表示空格
- 字符串格式比二维数组节省 ~60% 存储空间

### 3.2 游戏存档结构

```javascript
// 存储 Key: "save_current"
{
  "levelId": 15,
  "board": "530470000600195000098000060800560003400803001700020006060000280000419005000080079",
  "notes": {
    "0,2": [1, 4],       // row,col -> 候选数数组
    "3,5": [7, 9]
  },
  "history": [
    { "type": "set", "row": 0, "col": 2, "value": 4, "prev": 0 },
    { "type": "note", "row": 3, "col": 5, "added": [7, 9], "removed": [] }
  ],
  "historyIndex": 2,     // 当前位于历史栈的位置（支持重做）
  "elapsed": 142,        // 已用时（秒）
  "hintsUsed": 1,        // 已使用提示次数
  "highlightsUsed": 0,   // 已使用区域高亮次数
  "errChecksUsed": 1,    // 已使用错误检查次数
  "timestamp": 1716900000000
}
```

### 3.3 用户数据结构

```javascript
// 存储 Key: "user_data"
{
  "hintBalance": 12,          // 提示余额
  "unlockedLevel": 16,        // 已解锁到第几关
  "skippedLevels": [14],      // 已跳过的关卡 ID
  "skipUsedToday": false,     // 今日是否已使用跳过
  "completedLevels": {
    "1": { "stars": 3, "bestTime": 180, "hintsUsed": 0 },
    "2": { "stars": 2, "bestTime": 420, "hintsUsed": 1 },
    "15": { "stars": 1, "bestTime": 600, "hintsUsed": 3 }
  },
  "dailyRewards": {
    "date": "2026-05-28",     // 上次领取日期
    "loginClaimed": true,     // 今日登录奖励
    "adWatched": 3,           // 今日已看广告次数
    "shareCount": 1           // 今日已分享获取次数
  },
  "tutorialDone": true,       // 新手引导已完成
  "lastSyncTime": 1716900000000
}
```

---

## 4. 渲染架构

### 4.1 分层 Canvas 设计

```
┌─────────────────────────────┐
│      UI Layer (最上层)       │  按钮、弹窗、Toast、工具栏
├─────────────────────────────┤
│    Dynamic Layer (动态层)    │  用户输入数字、选中高亮、错误标红、笔记
├─────────────────────────────┤
│    Static Layer (静态层)     │  网格线、预填数字、宫格背景色
└─────────────────────────────┘
```

| 层级 | 重绘频率 | 内容 |
|------|---------|------|
| Static | 仅初始化时绘制一次 | 9x9 网格线、3x3 宫格加粗线、预填数字（深色）、宫格交替背景 |
| Dynamic | 用户操作时局部重绘 | 用户填入数字（蓝色）、选中格高亮、同行/列/宫浅色高亮、相同数字高亮、错误标红、笔记候选数 |
| UI | 交互时重绘 | 数字键盘、工具栏按钮、计时器显示、弹窗 |

### 4.2 渲染流程

```javascript
class Renderer {
  constructor(canvasWidth, canvasHeight) {
    this.staticCanvas = tt.createCanvas();   // 离屏
    this.dynamicCanvas = tt.createCanvas();  // 离屏
    this.screenCanvas = tt.getSystemInfoSync().screenCanvas; // 主屏
    this.dirty = { static: true, dynamic: false, ui: false };
  }

  // 主循环每帧调用
  render() {
    if (this.dirty.static) {
      this.renderStaticLayer();
      this.dirty.static = false;
    }
    if (this.dirty.dynamic) {
      this.renderDynamicLayer();
      this.dirty.dynamic = false;
    }
    // 合成到主屏
    this.compose();
  }
}
```

### 4.3 屏幕适配方案

```javascript
// adapter.js
const systemInfo = tt.getSystemInfoSync();
const designWidth = 750;  // 设计稿宽度（逻辑像素）
const scale = systemInfo.screenWidth / designWidth;

function px(designPx) {
  return designPx * scale;
}

// 棋盘居中，宽度取屏幕宽度 90%
const boardSize = systemInfo.screenWidth * 0.9;
const cellSize = boardSize / 9;
const boardX = (systemInfo.screenWidth - boardSize) / 2;
const boardY = systemInfo.screenHeight * 0.08; // 顶部留 8% 给计时器
```

### 4.4 性能优化

- **数字纹理缓存**：1-9 的数字预渲染到离屏 Canvas，游戏中直接 drawImage 贴图
- **局部重绘**：Dynamic 层仅清除变更的格子区域，而非整层清除重绘
- **笔记渲染**：候选数使用 3x3 小网格布局，字号为 cellSize / 5
- **帧率控制**：游戏主循环使用 requestAnimationFrame，无操作时不重绘（事件驱动）

---

## 5. 数独算法

### 5.1 终盘生成（回溯法）

```javascript
// tools/puzzle-generator/generate.js
function generateFullBoard() {
  const board = Array(9).fill(null).map(() => Array(9).fill(0));
  
  // 先填对角线上 3 个 3x3 宫（它们互不影响，可随机填充）
  fillDiagonalBoxes(board);
  
  // 回溯法填充剩余格子
  solve(board);
  
  return board;
}

function solve(board) {
  const empty = findEmpty(board);
  if (!empty) return true;
  
  const [row, col] = empty;
  const nums = shuffle([1,2,3,4,5,6,7,8,9]);
  
  for (const num of nums) {
    if (isValid(board, row, col, num)) {
      board[row][col] = num;
      if (solve(board)) return true;
      board[row][col] = 0;
    }
  }
  return false;
}
```

### 5.2 挖空策略

```javascript
// tools/puzzle-generator/digger.js
const DIFFICULTY_CONFIG = {
  beginner: { clues: [36, 40], maxRemoveAttempts: 100 },
  easy:     { clues: [32, 35], maxRemoveAttempts: 200 },
  medium:   { clues: [28, 31], maxRemoveAttempts: 500 },
  hard:     { clues: [24, 27], maxRemoveAttempts: 1000 },
  expert:   { clues: [20, 23], maxRemoveAttempts: 2000 }
};

function digHoles(solution, difficulty) {
  const config = DIFFICULTY_CONFIG[difficulty];
  const targetClues = randomInt(config.clues[0], config.clues[1]);
  const puzzle = solution.map(row => [...row]);
  
  let removed = 0;
  const target = 81 - targetClues;
  const positions = shuffle(allPositions()); // 随机顺序尝试挖空
  
  for (const [row, col] of positions) {
    if (removed >= target) break;
    
    const backup = puzzle[row][col];
    puzzle[row][col] = 0;
    
    // 验证唯一解
    if (countSolutions(puzzle) === 1) {
      removed++;
    } else {
      puzzle[row][col] = backup; // 还原，该位置不能挖
    }
  }
  
  return puzzle;
}
```

### 5.3 唯一解验证

```javascript
// tools/puzzle-generator/solver.js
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
```

### 5.4 题库生成工具使用

```bash
cd tools/puzzle-generator
node generate.js --difficulty beginner --count 20 --output ../../assets/puzzles/beginner.json
node generate.js --difficulty easy --count 30 --output ../../assets/puzzles/easy.json
```

---

## 6. 状态管理

### 6.1 游戏状态机

```
         ┌──────────┐
         │   IDLE   │ ← 进入场景 / 通关后
         └────┬─────┘
              │ startGame()
              ▼
         ┌──────────┐
    ┌───►│ PLAYING  │◄───┐
    │    └────┬─────┘    │
    │         │          │
    │   pause()│    resume()
    │         ▼          │
    │    ┌──────────┐    │
    │    │  PAUSED  │────┘
    │    └──────────┘
    │         
    │    complete()
    │         │
    │         ▼
    │    ┌──────────┐
    └────│  RESULT  │  → 下一关 / 重玩 / 退出
         └──────────┘
```

```javascript
// GameScene.js 中状态管理
const GameState = {
  IDLE: 'idle',
  PLAYING: 'playing',
  PAUSED: 'paused',
  RESULT: 'result'
};
```

### 6.2 操作历史栈

```javascript
// core/HistoryStack.js
class HistoryStack {
  constructor(maxSize = 50) {
    this.stack = [];
    this.index = -1;      // 当前指针
    this.maxSize = maxSize;
  }

  push(action) {
    // 新操作入栈时，丢弃 index 之后的记录（重做分支废弃）
    this.stack = this.stack.slice(0, this.index + 1);
    this.stack.push(action);
    if (this.stack.length > this.maxSize) this.stack.shift();
    this.index = this.stack.length - 1;
  }

  undo() {
    if (this.index < 0) return null;
    return this.stack[this.index--];
  }

  redo() {
    if (this.index >= this.stack.length - 1) return null;
    return this.stack[++this.index];
  }

  canUndo() { return this.index >= 0; }
  canRedo() { return this.index < this.stack.length - 1; }
}
```

Action 类型定义：

```javascript
// 设置数字
{ type: 'set', row, col, value, prev }

// 清除数字
{ type: 'clear', row, col, prev }

// 笔记操作
{ type: 'note', row, col, added: [Number], removed: [Number] }
```

### 6.3 全局数据管理

使用单例模式管理用户数据，所有模块通过 UserData 读写：

```javascript
// data/UserData.js
class UserData {
  static instance = null;
  
  static get() {
    if (!UserData.instance) {
      UserData.instance = new UserData();
      UserData.instance.load();
    }
    return UserData.instance;
  }

  load() {
    this.data = Storage.load('user_data') || DEFAULT_USER_DATA;
    this.checkDailyReset();
  }

  save() {
    Storage.save('user_data', this.data);
  }

  checkDailyReset() {
    const today = new Date().toISOString().slice(0, 10);
    if (this.data.dailyRewards.date !== today) {
      this.data.dailyRewards = { date: today, loginClaimed: false, adWatched: 0, shareCount: 0 };
      this.data.skipUsedToday = false;
    }
  }
}
```

---

## 7. 存储与同步

### 7.1 本地存储 Key 设计

| Key | 内容 | 写入时机 |
|-----|------|---------|
| `user_data` | 用户资产、进度、每日状态 | 资产变更时 |
| `save_current` | 当前关卡游戏存档 | 每次填入/清除/笔记操作 |
| `settings` | 用户设置（音效开关等） | 设置变更时 |

### 7.2 云端数据模型

使用抖音云开发存储，集合设计：

```javascript
// 集合: sudoku_users
{
  "_openid": "user_xxx",        // 自动注入
  "hintBalance": 12,
  "unlockedLevel": 16,
  "skippedLevels": [14],
  "completedLevels": { ... },   // 同本地结构
  "totalStars": 42,             // 冗余字段，用于排行榜排序
  "updatedAt": 1716900000000
}
```

### 7.3 同步策略

```javascript
// data/CloudSync.js
class CloudSync {
  async sync() {
    const local = UserData.get().data;
    const remote = await this.pull();
    
    if (!remote) {
      // 首次同步，上传本地数据
      await this.push(local);
      return;
    }
    
    // 合并策略：取进度更靠前的版本
    const merged = this.merge(local, remote);
    
    UserData.get().data = merged;
    UserData.get().save();
    await this.push(merged);
  }

  merge(local, remote) {
    return {
      hintBalance: Math.max(local.hintBalance, remote.hintBalance),
      unlockedLevel: Math.max(local.unlockedLevel, remote.unlockedLevel),
      skippedLevels: [...new Set([...local.skippedLevels, ...remote.skippedLevels])],
      completedLevels: this.mergeLevels(local.completedLevels, remote.completedLevels),
      dailyRewards: local.dailyRewards, // 每日状态以本地为准
      tutorialDone: local.tutorialDone || remote.tutorialDone
    };
  }

  mergeLevels(localLevels, remoteLevels) {
    const merged = { ...remoteLevels };
    for (const [id, localData] of Object.entries(localLevels)) {
      if (!merged[id] || localData.stars > merged[id].stars) {
        merged[id] = localData;
      }
    }
    return merged;
  }

  async push(data) {
    try {
      await tt.cloud.callFunction({ name: 'syncUserData', data: { userData: data } });
    } catch (e) {
      // 静默失败，下次启动重试
      console.warn('Cloud sync failed:', e);
    }
  }
}
```

**同步触发时机：**
1. 游戏启动时 pull + merge
2. 通关时 push
3. 提示余额变更时 push
4. 切后台时 push（tt.onHide）

---

## 8. 接口封装

### 8.1 广告服务

```javascript
// services/AdService.js
class AdService {
  constructor() {
    this.rewardedAd = null;
    this.bannerAd = null;
    this.interstitialAd = null;
  }

  init() {
    // 激励视频预加载
    this.rewardedAd = tt.createRewardedVideoAd({ adUnitId: 'xxx' });
    this.rewardedAd.load();
    
    // 横幅广告
    this.bannerAd = tt.createBannerAd({
      adUnitId: 'xxx',
      style: { left: 0, top: 0, width: 320 }
    });
    
    // 插屏广告
    this.interstitialAd = tt.createInterstitialAd({ adUnitId: 'xxx' });
  }

  showRewarded(onSuccess, onFail) {
    this.rewardedAd.show().catch(() => {
      this.rewardedAd.load().then(() => this.rewardedAd.show());
    });
    
    this.rewardedAd.onClose((res) => {
      if (res && res.isEnded) {
        onSuccess();
      } else {
        onFail();
      }
      this.rewardedAd.load(); // 预加载下一次
    });
  }

  showInterstitial() {
    this.interstitialAd.show().catch(() => {});
  }

  showBanner() {
    this.bannerAd.show();
  }

  hideBanner() {
    this.bannerAd.hide();
  }
}
```

### 8.2 分享服务

```javascript
// services/ShareService.js
class ShareService {
  share(levelId, stars, time) {
    const userId = this.getUserId();
    tt.shareAppMessage({
      title: `我${stars}星通过了第${levelId}关！来挑战数独吧`,
      query: `inviter=${userId}&level=${levelId}`,
      imageUrl: '' // 通关截图或默认分享图
    });
  }

  parseInviteQuery(query) {
    // 从启动参数解析邀请者 ID
    if (query && query.inviter) {
      return { inviterId: query.inviter, level: query.level };
    }
    return null;
  }

  async claimShareReward(inviterId) {
    // 云函数处理：验证有效性 + 双方发放奖励
    const res = await tt.cloud.callFunction({
      name: 'claimShareReward',
      data: { inviterId }
    });
    return res.result; // { success: true, reason: '' }
  }
}
```

### 8.3 触摸事件处理

```javascript
// 抖音小游戏触摸事件（全局监听）
tt.onTouchStart((e) => {
  const touch = e.touches[0];
  SceneManager.current().onTouchStart(touch.clientX, touch.clientY);
});

tt.onTouchEnd((e) => {
  const touch = e.changedTouches[0];
  SceneManager.current().onTouchEnd(touch.clientX, touch.clientY);
});
```

---

## 9. 游戏主循环

```javascript
// main.js
import { SceneManager } from './scenes/SceneManager';
import { AdService } from './services/AdService';
import { ShareService } from './services/ShareService';
import { UserData } from './data/UserData';
import { CloudSync } from './data/CloudSync';

// 初始化
const userData = UserData.get();
const cloudSync = new CloudSync();
const adService = new AdService();
adService.init();

// 启动同步
cloudSync.sync();

// 检查启动参数（分享链接进入）
const launchOptions = tt.getLaunchOptionsSync();
const inviteInfo = ShareService.parseInviteQuery(launchOptions.query);
if (inviteInfo) {
  // 显示分享落地页场景
  SceneManager.switchTo('landing', inviteInfo);
} else {
  SceneManager.switchTo('home');
}

// 游戏主循环
function gameLoop() {
  SceneManager.current().update();
  SceneManager.current().render();
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);

// 生命周期
tt.onHide(() => {
  SceneManager.current().onPause();
  cloudSync.sync();
});

tt.onShow(() => {
  SceneManager.current().onResume();
});
```

---

## 10. MVP 开发里程碑

| 阶段 | 内容 | 预估耗时 |
|------|------|---------|
| M1 | 题库生成工具 + 50关题库产出 | 1天 |
| M2 | 渲染引擎 + 棋盘绘制 + 触摸输入 | 2天 |
| M3 | 游戏核心逻辑（校验、计时、提示、撤销） | 2天 |
| M4 | 场景系统（首页、关卡选择、结算） | 2天 |
| M5 | 数据存储 + 云端同步 | 1天 |
| M6 | 新手引导 | 1天 |
| M7 | 广告接入 + 分享功能 | 1天 |
| M8 | 联调测试 + 性能优化 | 2天 |

**总计：约 12 个工作日**
