export default class Storage {
  save(key, data) {
    try {
      tt.setStorageSync(key, JSON.stringify(data));
    } catch (e) {
      console.warn('Storage save failed:', key, e);
    }
  }

  load(key) {
    try {
      const raw = tt.getStorageSync(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn('Storage load failed:', key, e);
      return null;
    }
  }

  remove(key) {
    try {
      tt.removeStorageSync(key);
    } catch (e) {
      console.warn('Storage remove failed:', key, e);
    }
  }
}
