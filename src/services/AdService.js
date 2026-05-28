import { AD_UNITS, GAME } from '../config.js';

export default class AdService {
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
      this.bannerAd = tt.createBannerAd({
        adUnitId: AD_UNITS.banner,
        style: { left: 0, top: 0, width: 320 }
      });
    } catch (e) {
      console.warn('Banner ad init failed:', e);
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

  showBanner() {
    if (this.bannerAd) this.bannerAd.show();
  }

  hideBanner() {
    if (this.bannerAd) this.bannerAd.hide();
  }

  destroy() {
    if (this.rewardedAd) this.rewardedAd.destroy();
    if (this.bannerAd) this.bannerAd.destroy();
    if (this.interstitialAd) this.interstitialAd.destroy();
  }
}
