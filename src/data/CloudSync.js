export default class CloudSync {
  constructor(storage) {
    this.storage = storage;
  }

  async sync() {
    try {
      const local = this.getLocalData();
      const remote = await this.pull();

      if (!remote) {
        await this.push(local);
        return;
      }

      const merged = this.merge(local, remote);
      this.setLocalData(merged);
      await this.push(merged);
    } catch (e) {
      console.warn('CloudSync failed:', e);
    }
  }

  async pull() {
    try {
      const res = await tt.cloud.callFunction({ name: 'getUserData', data: {} });
      return res.result && res.result.data ? res.result.data : null;
    } catch (e) {
      return null;
    }
  }

  async push(data) {
    try {
      await tt.cloud.callFunction({
        name: 'syncUserData',
        data: { userData: { ...data, updatedAt: Date.now() } }
      });
    } catch (e) {
      console.warn('Cloud push failed:', e);
    }
  }

  merge(local, remote) {
    const localNewer = (local.lastSyncTime || 0) >= (remote.lastSyncTime || 0);
    const authoritative = localNewer ? local : remote;

    return {
      hintBalance: authoritative.hintBalance || 0,
      unlockedLevel: Math.max(local.unlockedLevel || 1, remote.unlockedLevel || 1),
      skippedLevels: [...new Set([...(local.skippedLevels || []), ...(remote.skippedLevels || [])])],
      completedLevels: this.mergeLevels(local.completedLevels || {}, remote.completedLevels || {}),
      dailyRewards: localNewer ? local.dailyRewards : remote.dailyRewards,
      skipUsedToday: authoritative.skipUsedToday,
      tutorialDone: local.tutorialDone || remote.tutorialDone,
      lastSyncTime: Date.now()
    };
  }

  mergeLevels(localLevels, remoteLevels) {
    const merged = { ...remoteLevels };
    for (const [id, localData] of Object.entries(localLevels)) {
      if (!merged[id] || localData.stars > merged[id].stars) {
        merged[id] = localData;
      } else if (merged[id] && localData.stars === merged[id].stars) {
        merged[id] = {
          ...merged[id],
          bestTime: Math.min(localData.bestTime || Infinity, merged[id].bestTime || Infinity)
        };
      }
    }
    return merged;
  }

  getLocalData() {
    return this.storage.load('user_data') || {};
  }

  setLocalData(data) {
    this.storage.save('user_data', data);
  }
}
