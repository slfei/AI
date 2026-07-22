Page({
  data: {
    petals: [],
    displayText: '月亮代表我的心，你代表我的全世界。',
    isPlaying: false,
    musicBtnTop: 80,
  },

  // 配置
  config: {
    petalCount: 50,
    starCount: 200,
    typewriterSpeed: 100,
    loveQuotes: [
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

  // 状态
  quoteIndex: 0,
  charIndex: 0,
  isTyping: false,
  typewriterTimer: null,
  starsCanvas: null,
  starsCtx: null,
  stars: [],
  particlesCanvas: null,
  particlesCtx: null,
  particles: [],
  bgAudio: null,
  systemInfo: null,

  onLoad() {
    this.systemInfo = wx.getSystemInfoSync();
    this.initPetals();
    this.initStarsCanvas();
    this.initParticlesCanvas();
    this.startTypewriter();
    this.adjustMusicBtnPosition();
  },

  adjustMusicBtnPosition() {
    try {
      const menuBtn = wx.getMenuButtonBoundingClientRect();
      this.setData({
        musicBtnTop: menuBtn.bottom + 15,
      });
    } catch (e) {
      const sys = wx.getSystemInfoSync();
      this.setData({
        musicBtnTop: sys.statusBarHeight + 88,
      });
    }
  },

  onReady() {
    // Canvas 需要在 onReady 后才能获取节点
    setTimeout(() => {
      this.setupStarsCanvas();
      this.setupParticlesCanvas();
    }, 100);
  },

  onUnload() {
    if (this.typewriterTimer) clearTimeout(this.typewriterTimer);
    if (this.bgAudio) {
      this.bgAudio.stop();
      this.bgAudio.destroy();
    }
  },

  // ==================== 花瓣 ====================
  initPetals() {
    const petals = [];
    for (let i = 0; i < this.config.petalCount; i++) {
      petals.push({
        emoji: Math.random() > 0.3 ? '🌹' : '🌸',
        left: Math.random() * 750,
        duration: Math.random() * 5 + 5,
        delay: Math.random() * 5,
        size: Math.random() * 20 + 30,
      });
    }
    this.setData({ petals });
  },

  // ==================== 星空 ====================
  initStarsCanvas() {
    const { windowWidth, windowHeight } = this.systemInfo;
    const dpr = this.systemInfo.pixelRatio;
    this.canvasWidth = windowWidth * dpr;
    this.canvasHeight = windowHeight * dpr;
    this.stars = [];
    for (let i = 0; i < this.config.starCount; i++) {
      this.stars.push({
        x: Math.random() * this.canvasWidth,
        y: Math.random() * this.canvasHeight,
        size: (Math.random() * 2 + 0.5) * dpr,
        opacity: Math.random(),
        speed: (Math.random() * 0.02 + 0.01),
      });
    }
  },

  setupStarsCanvas() {
    const query = wx.createSelectorQuery();
    query.select('#starsCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res[0]) return;
        const canvas = res[0].node;
        const ctx = canvas.getContext('2d');
        const dpr = this.systemInfo.pixelRatio;

        canvas.width = this.canvasWidth;
        canvas.height = this.canvasHeight;

        this.starsCanvas = canvas;
        this.starsCtx = ctx;

        this.animateStars();
      });
  },

  animateStars() {
    if (!this.starsCtx) return;
    const ctx = this.starsCtx;

    ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

    for (const star of this.stars) {
      star.opacity += star.speed;
      if (star.opacity > 1 || star.opacity < 0.2) {
        star.speed = -star.speed;
      }

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
      ctx.fill();
    }

    this.starsCanvas.requestAnimationFrame(() => this.animateStars());
  },

  // ==================== 粒子 ====================
  setupParticlesCanvas() {
    const query = wx.createSelectorQuery();
    query.select('#particlesCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res[0]) return;
        const canvas = res[0].node;
        const ctx = canvas.getContext('2d');

        canvas.width = this.canvasWidth;
        canvas.height = this.canvasHeight;

        this.particlesCanvas = canvas;
        this.particlesCtx = ctx;

        this.animateParticles();
      });
  },

  emitParticles(x, y) {
    const dpr = this.systemInfo.pixelRatio;
    for (let i = 0; i < 20; i++) {
      this.particles.push({
        x: x * dpr,
        y: y * dpr,
        vx: (Math.random() - 0.5) * 10 * dpr,
        vy: (Math.random() - 0.5) * 10 * dpr - 5 * dpr,
        size: (Math.random() * 8 + 4) * dpr,
        life: 1,
        decay: Math.random() * 0.02 + 0.02,
      });
    }
  },

  animateParticles() {
    if (!this.particlesCtx) return;
    const ctx = this.particlesCtx;

    ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

    this.particles = this.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.2 * this.systemInfo.pixelRatio;
      p.life -= p.decay;

      if (p.life > 0) {
        this.drawHeart(ctx, p.x, p.y, p.size * p.life, p.life);
        return true;
      }
      return false;
    });

    this.particlesCanvas.requestAnimationFrame(() => this.animateParticles());
  },

  drawHeart(ctx, x, y, size, opacity) {
    const s = size / 20;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.bezierCurveTo(5, -10, 15, -5, 15, 5);
    ctx.bezierCurveTo(15, 15, 0, 25, 0, 25);
    ctx.bezierCurveTo(0, 25, -15, 15, -15, 5);
    ctx.bezierCurveTo(-15, -5, -5, -10, 0, -5);
    ctx.fillStyle = `rgba(255, 105, 180, ${opacity})`;
    ctx.fill();
    ctx.restore();
  },

  // ==================== 打字机 ====================
  startTypewriter() {
    this.isTyping = false;
    this.charIndex = this.config.loveQuotes[0].length;
    this.quoteIndex = 0;
  },

  typeChar() {
    if (this.typewriterTimer) clearTimeout(this.typewriterTimer);

    const quote = this.config.loveQuotes[this.quoteIndex];

    if (this.charIndex < quote.length) {
      this.isTyping = true;
      this.setData({
        displayText: quote.substring(0, this.charIndex + 1),
      });
      this.charIndex++;
      this.typewriterTimer = setTimeout(() => this.typeChar(), this.config.typewriterSpeed);
    } else {
      this.isTyping = false;
    }
  },

  nextQuote() {
    this.quoteIndex = (this.quoteIndex + 1) % this.config.loveQuotes.length;
    this.charIndex = 0;
    this.setData({ displayText: '' });
    setTimeout(() => this.typeChar(), 100);
  },

  // ==================== 音乐 ====================
  toggleMusic() {
    if (!this.bgAudio) {
      this.bgAudio = wx.createInnerAudioContext();
      this.bgAudio.src = '/assets/bgm.mp3';
      this.bgAudio.loop = true;
      this.bgAudio.obeyMuteSwitch = false;

      this.bgAudio.onPlay(() => {
        this.setData({ isPlaying: true });
      });

      this.bgAudio.onPause(() => {
        this.setData({ isPlaying: false });
      });

      this.bgAudio.onError((err) => {
        console.error('音频错误:', err);
        wx.showToast({ title: '音乐加载失败', icon: 'none' });
      });
    }

    if (this.data.isPlaying) {
      this.bgAudio.pause();
    } else {
      this.bgAudio.play();
    }
  },

  // ==================== 交互事件 ====================
  onHeartTap(e) {
    const { x, y } = e.detail;
    this.emitParticles(x, y);
    this.nextQuote();
  },

  onNextTap(e) {
    const { x, y } = e.detail;
    this.emitParticles(x, y);
    this.nextQuote();
  },

  goEdit() {
    wx.navigateTo({ url: '/pages/edit/edit' });
  },
});
