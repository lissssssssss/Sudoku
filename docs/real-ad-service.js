// 真实广告服务 - 替换 game.js 中的 mock AdService
// 使用方法：拿到广告位ID后，替换 AD_UNITS 中的值，然后用此类替换 game.js 中的 AdService

/*
步骤：
1. 在抖音开放平台 -> 流量主 -> 创建广告位（激励视频类型）
2. 获取广告位ID
3. 替换 game.js 顶部的 AD_UNITS.rewarded 值
4. 用以下代码替换 game.js 中 "// TODO: 拿到真实广告权限后" 开头的整个 AdService 类
*/

class AdService {
  constructor() {
    this.rewardedAd = null;
    this.bannerAd = null;
    this.interstitialAd = null;
    this.completedLevels = 0;
  }

  init() {
    try {
      this.rewardedAd = tt.createRewardedVideoAd({
        adUnitId: AD_UNITS.rewarded
      });
      this.rewardedAd.load();
    } catch (e) {
      console.warn('Rewarded ad init failed:', e);
    }

    try {
      this.interstitialAd = tt.createInterstitialAd({
        adUnitId: AD_UNITS.interstitial
      });
    } catch (e) {
      console.warn('Interstitial ad init failed:', e);
    }
  }

  showRewarded() {
    return new Promise((resolve, reject) => {
      if (!this.rewardedAd) { reject(new Error('Ad not ready')); return; }

      const onClose = (res) => {
        this.rewardedAd.offClose(onClose);
        if (res && res.isEnded) {
          resolve(true);
        } else {
          reject(new Error('Ad not finished'));
        }
        this.rewardedAd.load();
      };

      this.rewardedAd.onClose(onClose);
      this.rewardedAd.show().catch(() => {
        this.rewardedAd.load().then(() => this.rewardedAd.show()).catch(reject);
      });
    });
  }

  showInterstitial() {
    this.completedLevels++;
    if (this.completedLevels % GAME.INTERSTITIAL_INTERVAL !== 0) return;
    if (!this.interstitialAd) return;
    this.interstitialAd.show().catch(() => {});
  }

  showBanner() {}
  hideBanner() {}

  destroy() {
    if (this.rewardedAd) this.rewardedAd.destroy();
    if (this.interstitialAd) this.interstitialAd.destroy();
  }
}
