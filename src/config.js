export const GAME = {
  BEGINNER_MAX_LEVEL: 20,
  TOTAL_LEVELS: 50,
  MAX_HINT_BALANCE: 30,
  DAILY_LOGIN_HINTS: 3,
  MAX_DAILY_ADS: 5,
  MAX_DAILY_SHARES: 3,
  MAX_SKIPPED_LEVELS: 3,
  INTERSTITIAL_INTERVAL: 3,
  TOAST_DURATION: 2000,
  HIGHLIGHT_DURATION: 3000,
};

export const AD_UNITS = {
  rewarded: 'YOUR_REWARDED_AD_UNIT_ID',
  banner: 'YOUR_BANNER_AD_UNIT_ID',
  interstitial: 'YOUR_INTERSTITIAL_AD_UNIT_ID',
};

export const COLORS = {
  background: '#F7F8FC',
  boardBg: '#FFFFFF',
  gridLine: '#BFC6D2',
  gridLineBold: '#344861',
  cellSelected: '#BBDEFB',
  cellHighlight: '#E3F2FD',
  cellSameNumber: '#C8E6C9',
  cellConflict: '#FFCDD2',
  textFixed: '#344861',
  textUser: '#1976D2',
  textError: '#D32F2F',
  textNote: '#78909C',
  keyboardBg: '#FFFFFF',
  keyboardKey: '#F0F4FA',
  keyboardKeyActive: '#BBDEFB',
  keyboardText: '#344861',
  toolbarIcon: '#546E7A',
  toolbarActive: '#1976D2',
  buttonPrimary: '#1976D2',
  buttonText: '#FFFFFF',
  starActive: '#FFC107',
  starInactive: '#E0E0E0',
  toastBg: 'rgba(0,0,0,0.7)',
  toastText: '#FFFFFF',
  dialogOverlay: 'rgba(0,0,0,0.4)'
};

export const FONT = {
  cellNumber: null,   // 动态计算
  noteNumber: null,
  keyboard: null,
  title: null,
  body: null
};

export function initFontSizes(cellSize, px) {
  FONT.cellNumber = Math.floor(cellSize * 0.55);
  FONT.noteNumber = Math.floor(cellSize * 0.22);
  FONT.keyboard = Math.floor(px(44));
  FONT.title = Math.floor(px(40));
  FONT.body = Math.floor(px(28));
}
