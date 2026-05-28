import Storage from './Storage.js';
import { GAME } from '../config.js';

const DEFAULT_USER_DATA = {
  hintBalance: GAME.DAILY_LOGIN_HINTS,
  unlockedLevel: 1,
  skippedLevels: [],
  skipUsedToday: false,
  completedLevels: {},
  dailyRewards: {
    date: '',
    loginClaimed: false,
    adWatched: 0,
    shareCount: 0
  },
  tutorialDone: false,
  lastSyncTime: 0
};

export default class UserData {
  constructor(storage) {
    this.storage = storage;
    this.data = null;
  }

  load() {
    this.data = this.storage.load('user_data') || { ...DEFAULT_USER_DATA };
    this.checkDailyReset();
    this.claimDailyLogin();
  }

  save() {
    this.storage.save('user_data', this.data);
  }

  checkDailyReset() {
    const today = new Date().toISOString().slice(0, 10);
    if (this.data.dailyRewards.date !== today) {
      this.data.dailyRewards = {
        date: today,
        loginClaimed: false,
        adWatched: 0,
        shareCount: 0
      };
      this.data.skipUsedToday = false;
    }
  }

  claimDailyLogin() {
    if (!this.data.dailyRewards.loginClaimed) {
      this.data.dailyRewards.loginClaimed = true;
      this.data.hintBalance = Math.min(GAME.MAX_HINT_BALANCE, this.data.hintBalance + GAME.DAILY_LOGIN_HINTS);
      this.save();
      return true;
    }
    return false;
  }

  canWatchAd() {
    return this.data.dailyRewards.adWatched < GAME.MAX_DAILY_ADS;
  }

  claimAdReward() {
    if (!this.canWatchAd()) return false;
    this.data.dailyRewards.adWatched++;
    this.data.hintBalance = Math.min(GAME.MAX_HINT_BALANCE, this.data.hintBalance + 1);
    this.save();
    return true;
  }

  canShare() {
    return this.data.dailyRewards.shareCount < GAME.MAX_DAILY_SHARES;
  }

  claimShareReward() {
    if (!this.canShare()) return false;
    this.data.dailyRewards.shareCount++;
    this.data.hintBalance = Math.min(GAME.MAX_HINT_BALANCE, this.data.hintBalance + 1);
    this.save();
    return true;
  }

  canSkip() {
    return !this.data.skipUsedToday && this.data.skippedLevels.length < GAME.MAX_SKIPPED_LEVELS;
  }

  skipLevel(levelId) {
    if (!this.canSkip()) return false;
    this.data.skipUsedToday = true;
    this.data.skippedLevels.push(levelId);
    if (levelId >= this.data.unlockedLevel) {
      this.data.unlockedLevel = levelId + 1;
    }
    this.save();
    return true;
  }
}
