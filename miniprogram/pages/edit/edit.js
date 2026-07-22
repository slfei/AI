const app = getApp();

Page({
  data: {
    statusBarHeight: 20,
    toName: '',
    fromName: '',
    message: '',
    date: '2026-05-20',
    canGenerate: false,
    quotes: [
      '月亮代表我的心，你代表我的全世界。',
      '遇见你，是我今生最美的意外。',
      '愿得一人心，白首不相离。',
      '你是年少的欢喜，喜欢的少年是你。',
      '春风十里不如你，梦里梦外都是你。',
      '执子之手，与子偕老。',
      '山河远阔，人间星河，无一是你，无一不是你。',
      '余生很长，有你足矣。',
      '你是我所有的少女情怀和心之所向。',
      '520，我爱你，一生一世。',
    ],
  },

  onLoad() {
    const sys = wx.getSystemInfoSync();
    this.setData({ statusBarHeight: sys.statusBarHeight });
  },

  goBack() {
    wx.navigateBack();
  },

  onToNameInput(e) {
    this.setData({ toName: e.detail.value });
    this.checkCanGenerate();
  },

  onFromNameInput(e) {
    this.setData({ fromName: e.detail.value });
    this.checkCanGenerate();
  },

  onMessageInput(e) {
    this.setData({ message: e.detail.value });
    this.checkCanGenerate();
  },

  onDateChange(e) {
    this.setData({ date: e.detail.value });
  },

  onQuoteSelect(e) {
    const quote = e.currentTarget.dataset.quote;
    this.setData({ message: quote });
    this.checkCanGenerate();
  },

  checkCanGenerate() {
    const { toName, message } = this.data;
    this.setData({
      canGenerate: toName.trim().length > 0 && message.trim().length > 0,
    });
  },

  onGenerate() {
    const { toName, fromName, message, date } = this.data;

    if (!toName.trim()) {
      wx.showToast({ title: '请输入收信人名字', icon: 'none' });
      return;
    }
    if (!message.trim()) {
      wx.showToast({ title: '请输入情话内容', icon: 'none' });
      return;
    }

    app.globalData.cardData = {
      toName: toName.trim(),
      fromName: fromName.trim() || '匿名',
      message: message.trim(),
      date: date,
    };

    wx.navigateTo({ url: '/pages/preview/preview' });
  },
});
