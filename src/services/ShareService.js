export default class ShareService {
  share(levelId, stars, elapsed, score, isFromInvite) {
    const min = Math.floor(elapsed / 60);
    const sec = elapsed % 60;
    const timeStr = `${min}分${sec}秒`;

    let title, query;
    if (isFromInvite) {
      title = `我帮你完成了第${levelId}关！${stars}星，${score}分，用时${timeStr}`;
      query = `inviter=${this.getUserId()}&level=${levelId}&score=${score}&stars=${stars}&elapsed=${elapsed}&result=1`;
    } else {
      title = `我${stars}星通过了第${levelId}关！用时${timeStr}，来挑战数独吧`;
      query = `inviter=${this.getUserId()}&level=${levelId}`;
    }

    try {
      tt.shareAppMessage({ title, query, imageUrl: '' });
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
