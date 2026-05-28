export default class ShareService {
  share(levelId, stars, elapsed) {
    const min = Math.floor(elapsed / 60);
    const sec = elapsed % 60;
    const timeStr = `${min}分${sec}秒`;

    try {
      tt.shareAppMessage({
        title: `我${stars}星通过了第${levelId}关！用时${timeStr}，来挑战数独吧`,
        query: `inviter=${this.getUserId()}&level=${levelId}`,
        imageUrl: ''
      });
    } catch (e) {
      console.warn('Share failed:', e);
    }
  }

  getUserId() {
    try {
      const info = tt.getStorageSync('user_id');
      return info || 'anonymous';
    } catch (e) {
      return 'anonymous';
    }
  }

  parseInviteQuery(query) {
    if (query && query.inviter) {
      return { inviterId: query.inviter, level: query.level };
    }
    return null;
  }

  async claimShareReward(inviterId) {
    try {
      const res = await tt.cloud.callFunction({
        name: 'claimShareReward',
        data: { inviterId }
      });
      return res.result;
    } catch (e) {
      return { success: false, reason: 'network_error' };
    }
  }
}
