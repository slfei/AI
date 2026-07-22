const app = getApp();

Page({
  data: {
    statusBarHeight: 20,
    canvasWidth: 0,
    canvasHeight: 0,
    marginTop: 100,
  },

  cardData: null,
  canvas: null,
  ctx: null,

  // 卡片逻辑尺寸（用于绘制计算）
  cardW: 750,
  cardH: 1200,

  onLoad() {
    const sys = wx.getSystemInfoSync();
    const { windowWidth, windowHeight, statusBarHeight, safeArea } = sys;
    const bottomSafe = safeArea ? (windowHeight - safeArea.bottom) : 20;
    const backBtnBottom = statusBarHeight + 10 + 36;

    this.setData({ statusBarHeight });

    this.cardData = app.globalData.cardData;
    if (!this.cardData) {
      wx.showToast({ title: '请先编辑卡片内容', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
      return;
    }

    // 计算卡片显示尺寸：确保不遮挡返回按钮，且保存按钮不被挤出屏幕
    const ratio = this.cardH / this.cardW;
    const cardPadding = 30;
    const actionsH = 180;
    let displayW = Math.floor(windowWidth * 0.75);
    let displayH = Math.floor(displayW * ratio);

    const maxH = windowHeight - backBtnBottom - cardPadding - actionsH - bottomSafe - 30;
    if (displayH > maxH) {
      displayH = Math.max(maxH, 200);
      displayW = Math.floor(displayH / ratio);
    }

    const marginTop = backBtnBottom + cardPadding;

    this.setData({ canvasWidth: displayW, canvasHeight: displayH, marginTop });
    this.displayW = displayW;
    this.displayH = displayH;
    this.dpr = sys.pixelRatio;
  },

  onReady() {
    setTimeout(() => this.setupCanvas(), 200);
  },

  setupCanvas() {
    const query = wx.createSelectorQuery();
    query.select('#cardCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res[0]) return;
        this.canvas = res[0].node;
        this.ctx = this.canvas.getContext('2d');

        // 设置实际像素尺寸（高清输出）
        const dpr = this.dpr;
        this.canvas.width = this.cardW * dpr;
        this.canvas.height = this.cardH * dpr;
        this.ctx.scale(dpr, dpr);

        this.renderCard();
      });
  },

  // ==================== 卡片渲染 ====================
  renderCard() {
    const ctx = this.ctx;
    const w = this.cardW;
    const h = this.cardH;
    const data = this.cardData;

    // 背景渐变
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#0d0d1a');
    bgGrad.addColorStop(0.5, '#1a1a2e');
    bgGrad.addColorStop(1, '#16213e');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 装饰星星
    this.drawStars(ctx, w, h);

    // 日期
    ctx.save();
    ctx.font = '600 42px sans-serif';
    ctx.fillStyle = '#ffb6c1';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#ff69b4';
    ctx.shadowBlur = 20;
    const dateStr = data.date.replace(/-/g, '.');
    ctx.fillText(dateStr, w / 2, 140);
    ctx.restore();

    // To: 收信人
    ctx.save();
    ctx.font = '32px sans-serif';
    ctx.fillStyle = '#ffb6c1';
    ctx.textAlign = 'center';
    ctx.fillText('To: ' + data.toName, w / 2, 240);
    ctx.restore();

    // 爱心
    this.drawHeartShape(ctx, w / 2, 440, 120);

    // 情话（自动换行）
    ctx.save();
    ctx.font = '30px sans-serif';
    ctx.fillStyle = '#ffb6c1';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(255, 182, 193, 0.5)';
    ctx.shadowBlur = 10;
    this.drawWrappedText(ctx, '「' + data.message + '」', w / 2, 660, w - 120, 50);
    ctx.restore();

    // From: 署名
    ctx.save();
    ctx.font = '32px sans-serif';
    ctx.fillStyle = '#ffb6c1';
    ctx.textAlign = 'center';
    ctx.fillText('From: ' + data.fromName, w / 2, h - 160);
    ctx.restore();

    // 底部装饰线
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 105, 180, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h - 100);
    ctx.lineTo(w * 0.8, h - 100);
    ctx.stroke();
    ctx.restore();
  },

  drawStars(ctx, w, h) {
    ctx.save();
    for (let i = 0; i < 60; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = Math.random() * 2 + 0.5;
      const opacity = Math.random() * 0.6 + 0.2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
      ctx.fill();
    }
    ctx.restore();
  },

  drawHeartShape(ctx, cx, cy, size) {
    ctx.save();
    ctx.translate(cx, cy + size * 0.12);
    ctx.rotate(Math.PI / 4);

    const r = size * 0.5;
    const a = r * 2;

    const grad = ctx.createLinearGradient(-r, -r, r, r);
    grad.addColorStop(0, '#ff69b4');
    grad.addColorStop(0.5, '#ff1493');
    grad.addColorStop(1, '#c71585');
    ctx.fillStyle = grad;

    ctx.shadowColor = 'rgba(255, 20, 147, 0.6)';
    ctx.shadowBlur = 30;

    ctx.beginPath();
    ctx.rect(-r, -r, a, a);
    ctx.arc(-r, 0, r, 0, Math.PI * 2);
    ctx.arc(0, -r, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  drawWrappedText(ctx, text, x, startY, maxWidth, lineHeight) {
    const chars = text.split('');
    let line = '';
    let y = startY;

    for (let i = 0; i < chars.length; i++) {
      const testLine = line + chars[i];
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && line.length > 0) {
        ctx.fillText(line, x, y);
        line = chars[i];
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
    }
  },

  // ==================== 保存到相册 ====================
  saveToAlbum() {
    wx.showLoading({ title: '生成中...' });

    wx.canvasToTempFilePath({
      canvas: this.canvas,
      x: 0,
      y: 0,
      width: this.canvas.width,
      height: this.canvas.height,
      destWidth: this.canvas.width,
      destHeight: this.canvas.height,
      fileType: 'png',
      success: (res) => {
        wx.hideLoading();
        this.doSaveImage(res.tempFilePath);
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '生成图片失败', icon: 'none' });
      },
    });
  },

  doSaveImage(filePath) {
    wx.authorize({
      scope: 'scope.writePhotosAlbum',
      success: () => {
        wx.saveImageToPhotosAlbum({
          filePath,
          success: () => {
            wx.showToast({ title: '已保存到相册', icon: 'success' });
          },
          fail: () => {
            wx.showToast({ title: '保存失败', icon: 'none' });
          },
        });
      },
      fail: () => {
        wx.showModal({
          title: '需要权限',
          content: '请在设置中允许保存图片到相册',
          confirmText: '去设置',
          success: (res) => {
            if (res.confirm) {
              wx.openSetting();
            }
          },
        });
      },
    });
  },

  goBack() {
    wx.navigateBack();
  },
});
