/* ==========================================================================
   PHOTOREALISTIC 3D STUDIO ENGINE (v4 — Exact Mathematical Object Targeting)
   Every station specifies the TRUE normalized (ox, oy) coordinates of the
   real object on the photograph, desired zoom scale, and target screen spot
   (screenX, screenY). Exact pixel translations are calculated dynamically
   from live viewport & photo dimensions and clamped strictly to photo bounds
   so EVERY object (Clapperboard, Camera, Desk, Screen) centers dead-on with
   zero guesswork and zero black borders!
   ========================================================================== */

(function () {
  'use strict';

  const VIDEOS = Array.isArray(window.IVONA_VIDEOS) ? window.IVONA_VIDEOS : [];
  const MOBILE_MQ = window.matchMedia('(max-width: 860px)');
  const isMobile = () => MOBILE_MQ.matches;

  // Desktop 16:9 focal points measured directly on studio-desktop.jpg
  // drawerSide: 'right' keeps left 64% open (target screenX ~0.32);
  //             'left'  keeps right 64% open (target screenX ~0.69) for the right-side Desk!
  const TARGETS_DESKTOP = {
    entry:  { ox: 0.50,  oy: 0.50,  scale: 1.00, screenX: 0.50, screenY: 0.50, rx: 0,    ry: 0,    drawerSide: 'right' },
    center: { ox: 0.50,  oy: 0.50,  scale: 1.02, screenX: 0.50, screenY: 0.50, rx: 0,    ry: 0,    drawerSide: 'right' },
    screen: { ox: 0.598, oy: 0.433, scale: 1.66, screenX: 0.34, screenY: 0.49, rx: 0.8,  ry: -1.6, drawerSide: 'right' },
    camera: { ox: 0.195, oy: 0.450, scale: 1.78, screenX: 0.31, screenY: 0.50, rx: -0.6, ry: 2.8,  drawerSide: 'right' },
    desk:   { ox: 0.865, oy: 0.550, scale: 1.76, screenX: 0.69, screenY: 0.51, rx: -0.6, ry: -2.8, drawerSide: 'left'  },
    slate:  { ox: 0.275, oy: 0.720, scale: 1.92, screenX: 0.31, screenY: 0.51, rx: -1.0, ry: 2.6,  drawerSide: 'right' }
  };

  // Mobile 9:16 focal points measured directly on studio-mobile.jpg
  // Always centers the clicked object in the TOP OPEN HALF (screenY = 0.27) above the bottom sheet!
  const TARGETS_MOBILE = {
    entry:  { ox: 0.50,  oy: 0.50,  scale: 1.00, screenX: 0.50, screenY: 0.50, rx: 0, ry: 0, drawerSide: 'right' },
    center: { ox: 0.50,  oy: 0.50,  scale: 1.00, screenX: 0.50, screenY: 0.50, rx: 0, ry: 0, drawerSide: 'right' },
    screen: { ox: 0.766, oy: 0.457, scale: 1.55, screenX: 0.50, screenY: 0.27, rx: 0, ry: 0, drawerSide: 'right' },
    camera: { ox: 0.210, oy: 0.450, scale: 1.78, screenX: 0.50, screenY: 0.28, rx: 0, ry: 0, drawerSide: 'right' },
    desk:   { ox: 0.880, oy: 0.555, scale: 1.78, screenX: 0.52, screenY: 0.28, rx: 0, ry: 0, drawerSide: 'right' },
    slate:  { ox: 0.275, oy: 0.630, scale: 1.94, screenX: 0.50, screenY: 0.28, rx: 0, ry: 0, drawerSide: 'right' }
  };

  const STATION_ORDER = ['center', 'screen', 'camera', 'desk', 'slate'];

  const I18N = {
    bg: {
      'entry.kicker': 'STUDIO 01 // 3D VIDEO SPACE',
      'entry.copy': 'Влез в студиото за видео монтаж и социални мрежи. Огледай се и избери кино екрана, камерата, монтажния пулт или клапата.',
      'entry.cta': 'ВЛЕЗ В СТУДИОТО',
      'status.center': 'ЦЕНТЪР НА СТУДИОТО · ОГЛЕДАЙ СЕ',
      'status.screen': '01 // КИНО ЕКРАН · ПОРТФОЛИО',
      'status.camera': '02 // КИНО КАМЕРА · УСЛУГИ',
      'status.desk': '03 // МОНТАЖЕН ПУЛТ · ЗА МЕН',
      'status.slate': '04 // КЛАПА · КОНТАКТИ',
      'pin.screen': 'ЕКРАН · ПОРТФОЛИО',
      'pin.camera': 'КАМЕРА · УСЛУГИ',
      'pin.desk': 'ПУЛТ · ЗА МЕН',
      'pin.slate': 'КЛАПА · КОНТАКТИ',
      'dock.center': 'Стая',
      'dock.screen': 'Екран',
      'dock.camera': 'Камера',
      'dock.desk': 'За мен',
      'dock.slate': 'Контакт',
      'drawer.back': 'ОБРАТНО В СТАЯТА',
      'hint.nav': 'ДВИЖИ МИШКАТА ЗА ДА СЕ ОГЛЕДАШ · КЛИКНИ ОБЕКТ В СТАЯТА ИЛИ СКРОЛНИ',
      'sheet.peek': 'ВИЖ СТАЯТА',
      'sheet.expand': 'РАЗГЪНИ',
      'sheet.half': 'ПОЛОВИНА',
      'mnav.center': '3D Студио Стая',
      'mnav.centerSub': 'Пълен изглед и оглеждане',
      'mnav.screen': 'Портфолио & Showreel',
      'mnav.screenSub': 'Видеа на кино екрана',
      'mnav.camera': 'Услуги & Продукция',
      'mnav.cameraSub': 'Reels, TikTok, YouTube, Субтитри',
      'mnav.desk': 'За Ивона Тонева',
      'mnav.deskSub': '2+ год. опит · 50+ проекта',
      'mnav.slate': 'Контакти & Запитване',
      'mnav.call': 'ОБАДИ СЕ ↗',
      'missing.title': 'Запази снимките на студиото до index.html',
      'missing.desc': 'Сложи studio-desktop.jpg (16:9) и studio-mobile.jpg (9:16) в папката, или избери снимка сега:',
      'missing.pick': 'ИЗБЕРИ СНИМКА',
      'portal.back': '← ОБРАТНО В СТУДИОТО'
    },
    en: {
      'entry.kicker': 'STUDIO 01 // 3D VIDEO SPACE',
      'entry.copy': 'Step inside the video editing studio. Look around and select the cinema screen, camera rig, editing desk, or clapperboard.',
      'entry.cta': 'ENTER THE STUDIO',
      'status.center': 'STUDIO CENTER · LOOK AROUND',
      'status.screen': '01 // CINEMA SCREEN · PORTFOLIO',
      'status.camera': '02 // CAMERA RIG · SERVICES',
      'status.desk': '03 // EDITING DESK · ABOUT ME',
      'status.slate': '04 // CLAPPERBOARD · CONTACT',
      'pin.screen': 'SCREEN · WORK',
      'pin.camera': 'CAMERA · SERVICES',
      'pin.desk': 'DESK · ABOUT',
      'pin.slate': 'SLATE · CONTACT',
      'dock.center': 'Room',
      'dock.screen': 'Screen',
      'dock.camera': 'Camera',
      'dock.desk': 'About',
      'dock.slate': 'Contact',
      'drawer.back': 'BACK TO ROOM',
      'hint.nav': 'MOVE MOUSE TO LOOK AROUND · CLICK ANY OBJECT OR SCROLL',
      'sheet.peek': 'VIEW ROOM',
      'sheet.expand': 'EXPAND',
      'sheet.half': 'SPLIT VIEW',
      'mnav.center': '3D Studio Room',
      'mnav.centerSub': 'Full spatial overview',
      'mnav.screen': 'Portfolio & Showreel',
      'mnav.screenSub': 'Watch reels on cinema screen',
      'mnav.camera': 'Services & Production',
      'mnav.cameraSub': 'Reels, TikTok, YouTube, Captions',
      'mnav.desk': 'About Ivona Toneva',
      'mnav.deskSub': '2+ years exp · 50+ projects',
      'mnav.slate': 'Contact & Booking',
      'mnav.call': 'CALL NOW ↗',
      'missing.title': 'Place studio photos next to index.html',
      'missing.desc': 'Save studio-desktop.jpg (16:9) & studio-mobile.jpg (9:16) in this folder, or pick an image now:',
      'missing.pick': 'PICK IMAGE',
      'portal.back': '← BACK TO STUDIO'
    }
  };

  function extractYouTubeId(input) {
    if (!input || typeof input !== 'string') return '';
    const trimmed = input.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const patterns = [
      /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
      /youtu\.be\/([a-zA-Z0-9_-]{11})/,
      /[?&]v=([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/
    ];
    for (const re of patterns) {
      const m = trimmed.match(re);
      if (m && m[1]) return m[1];
    }
    return '';
  }

  // Subtle Web Audio Foley (UI ticks + wooden slate clap)
  class StudioSFX {
    constructor() { this.on = false; this.ctx = null; }
    toggle() {
      this.on = !this.on;
      if (this.on && !this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.on && this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      if (this.on) this.tick(520);
      return this.on;
    }
    tick(freq = 440) {
      if (!this.on || !this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.32, this.ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.045, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.06);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.065);
      } catch (e) {}
    }
    clap() {
      if (!this.on || !this.ctx) return;
      try {
        const len = Math.floor(this.ctx.sampleRate * 0.07);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.value = 1450;
        const g = this.ctx.createGain();
        g.gain.value = 0.22;
        src.connect(flt); flt.connect(g); g.connect(this.ctx.destination);
        src.start();
      } catch (e) {}
    }
    whoosh() {
      if (!this.on || !this.ctx) return;
      try {
        const len = Math.floor(this.ctx.sampleRate * 0.28);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(2400, this.ctx.currentTime);
        flt.frequency.exponentialRampToValueAtTime(280, this.ctx.currentTime + 0.26);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.05, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.28);
        src.connect(flt); flt.connect(g); g.connect(this.ctx.destination);
        src.start();
      } catch (e) {}
    }
  }

  const sfx = new StudioSFX();

  // DOM References
  const dom = {
    viewport: document.getElementById('viewport'),
    world: document.getElementById('studio-world'),
    photo: document.getElementById('studio-photo'),
    vignette: document.getElementById('focus-vignette'),
    missingBanner: document.getElementById('missing-photo-banner'),
    photoPicker: document.getElementById('studio-photo-picker'),
    entry: document.getElementById('entry-overlay'),
    btnEnter: document.getElementById('btn-enter'),
    btnHome: document.getElementById('btn-home'),
    btnSound: document.getElementById('btn-sound'),
    soundText: document.getElementById('sound-text'),
    btnSoundMobile: document.getElementById('btn-sound-mobile'),
    soundTextMobile: document.getElementById('sound-text-mobile'),
    btnMobileMenu: document.getElementById('btn-mobile-menu'),
    mobileNavDrawer: document.getElementById('mobile-nav-drawer'),
    mndBackdrop: document.getElementById('mnd-backdrop'),
    btnCloseMnav: document.getElementById('btn-close-mnav'),
    statusLabel: document.getElementById('status-label'),
    hotspots: document.getElementById('hotspots-layer'),
    drawer: document.getElementById('drawer'),
    sheetHandleZone: document.getElementById('sheet-handle-zone'),
    btnSheetSnap: document.getElementById('btn-sheet-snap'),
    snapBtnLabel: document.getElementById('snap-btn-label'),
    drawerKicker: document.getElementById('drawer-kicker'),
    drawerContent: document.getElementById('drawer-content'),
    btnBackRoom: document.getElementById('btn-back-room'),
    wallScreen: document.getElementById('wall-screen'),
    wallIdleCanvas: document.getElementById('wall-idle-canvas'),
    wallMp4: document.getElementById('wall-mp4'),
    wallYtSlot: document.getElementById('wall-yt-slot'),
    screenGlow: document.getElementById('screen-glow'),
    mspWrap: document.getElementById('mobile-stage-player'),
    mspIdleCanvas: document.getElementById('msp-idle-canvas'),
    mspMp4: document.getElementById('msp-mp4'),
    mspYtSlot: document.getElementById('msp-yt-slot'),
    mspBadge: document.getElementById('msp-badge'),
    mspExpand: document.getElementById('msp-expand'),
    atmoCanvas: document.getElementById('atmosphere-canvas'),
    portalFlash: document.getElementById('portal-flash'),
    portalRoom: document.getElementById('portal-room'),
    portalBg: document.getElementById('portal-bg'),
    portalBgVideo: document.getElementById('portal-bg-video'),
    portalAtmo: document.getElementById('portal-atmo'),
    portalBack: document.getElementById('portal-back'),
    portalClose: document.getElementById('portal-close'),
    portalPrev: document.getElementById('portal-prev'),
    portalNext: document.getElementById('portal-next'),
    portalFrame: document.getElementById('portal-frame'),
    portalPlayer: document.getElementById('portal-player'),
    portalCaption: document.getElementById('portal-caption'),
    localMp4Picker: document.getElementById('local-mp4-picker')
  };

  // ------------------------------------------------------------------------
  // 1. RESPONSIVE STUDIO PHOTO LOADER
  // ------------------------------------------------------------------------
  let customPhotoUrl = null;
  let fallbackStep = 0;

  function applyResponsiveStudioPhoto() {
    if (customPhotoUrl) return;
    fallbackStep = 0;
    const primary = isMobile() ? 'studio-mobile.jpg' : 'studio-desktop.jpg';
    if (!dom.photo.getAttribute('src') || !dom.photo.getAttribute('src').endsWith(primary)) {
      dom.photo.src = primary;
    }
  }

  dom.photo.addEventListener('error', () => {
    if (customPhotoUrl) return;
    const fallbacks = isMobile()
      ? ['studio-desktop.jpg', 'studio-room.jpg']
      : ['studio-room.jpg', 'studio-mobile.jpg'];
    if (fallbackStep < fallbacks.length) {
      dom.photo.src = fallbacks[fallbackStep++];
    } else {
      dom.missingBanner.classList.remove('hidden');
    }
  });

  dom.photo.addEventListener('load', () => {
    dom.missingBanner.classList.add('hidden');
  });

  dom.photoPicker.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    customPhotoUrl = URL.createObjectURL(file);
    dom.photo.src = customPhotoUrl;
    dom.missingBanner.classList.add('hidden');
  });

  // ------------------------------------------------------------------------
  // 2. EXACT PIXEL-ACCURATE CAMERA FOCUS MATH
  //    Computes exact (txPx, tyPx) to place object (ox, oy) directly at
  //    (screenX, screenY), clamped strictly inside image bounds!
  // ------------------------------------------------------------------------
  let lang = 'bg';
  let entered = false;
  let currentStation = 'entry';
  let activeVideoIdx = 0;
  let videoArmed = false;
  let sheetSnap = 'half';

  function getTargetConfig(id) {
    if (id === 'slate' && isMobile()) return mobileSlateTarget();
    const map = isMobile() ? TARGETS_MOBILE : TARGETS_DESKTOP;
    return map[id] || map.center;
  }

  // Mobile clapper: the phone number sits on the lower half of the board.
  // Raise the zoom only while the whole board still fits between the header
  // and the half sheet. A full sheet leaves no such gap, so contacts stay at half.
  function mobileSlateTarget() {
    const base = TARGETS_MOBILE.slate;
    const vw = window.innerWidth || 390;
    const vh = window.innerHeight || 844;
    const W = dom.world.offsetWidth || vw;
    const H = dom.world.offsetHeight || vw * (16 / 9);
    if (!H || !vh) return base;

    const hud = 76;
    const dock = document.querySelector('.room-dock');
    const dockH = dock ? dock.offsetHeight : 64;
    const sheetTop = vh - dockH - vh * 0.42;
    const bandBottom = sheetTop - 16;
    if (bandBottom < hud + 90) return base;

    const topF = 0.582;
    const botF = 0.743;
    let s = (vh - bandBottom) / ((1 - botF) * H);
    const yTop = vh - (1 - topF) * H * s;
    if (yTop < hud) s = (vh - hud) / ((1 - topF) * H);
    s = Math.max(1.2, Math.min(s, 2.7));

    const oy = (topF + botF) / 2;
    const screenY = (vh - (1 - oy) * H * s) / vh;
    return {
      ox: 0.263,
      oy,
      scale: s,
      screenX: 0.5,
      screenY,
      rx: 0,
      ry: 0,
      drawerSide: 'right'
    };
  }

  function computeCameraPixels(cfg) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Unscaled CSS dimensions of .studio-world
    const W = dom.world.offsetWidth || vw;
    const H = dom.world.offsetHeight || vh;
    const s = cfg.scale;

    const maxTx = Math.max(0, (W * s - vw) / 2);
    const maxTy = Math.max(0, (H * s - vh) / 2);

    // Exact offset so image point (ox, oy) lands at viewport point (screenX, screenY)
    const reqTx = (cfg.screenX - 0.5) * vw - (cfg.ox - 0.5) * W * s;
    const reqTy = (cfg.screenY - 0.5) * vh - (cfg.oy - 0.5) * H * s;

    const tx = Math.max(-maxTx, Math.min(maxTx, reqTx));
    const ty = Math.max(-maxTy, Math.min(maxTy, reqTy));

    return { tx, ty, scale: s, rx: cfg.rx, ry: cfg.ry, maxTx, maxTy };
  }

  const cam = {
    cur: { tx: 0, ty: 0, scale: 1.0, rx: 0, ry: 0 },
    tgt: { tx: 0, ty: 0, scale: 1.0, rx: 0, ry: 0, maxTx: 0, maxTy: 0 },
    mouse: { x: 0, y: 0 },
    mouseSmooth: { x: 0, y: 0 },
    dragPx: 0,
    dragPxTarget: 0
  };

  function recalcCameraTarget() {
    cam.tgt = computeCameraPixels(getTargetConfig(currentStation));
  }

  window.addEventListener('resize', () => {
    recalcCameraTarget();
    resizeAtmo();
  });

  MOBILE_MQ.addEventListener('change', () => {
    applyResponsiveStudioPhoto();
    recalcCameraTarget();
    if (entered) syncMobileStagePlayer();
  });

  applyResponsiveStudioPhoto();
  recalcCameraTarget();

  // ------------------------------------------------------------------------
  // 3. LIVE WALL SCREEN + MOBILE TOP-HALF STAGE VIDEO PLAYER
  // ------------------------------------------------------------------------
  const wallCtx = dom.wallIdleCanvas.getContext('2d');
  dom.wallIdleCanvas.width = 640;
  dom.wallIdleCanvas.height = 360;

  const mspCtx = dom.mspIdleCanvas.getContext('2d');
  dom.mspIdleCanvas.width = 640;
  dom.mspIdleCanvas.height = 360;

  function drawReelCanvas(ctx, w, h, t) {
    const v = VIDEOS[0] || { badge: { bg: 'SHOWREEL 2026', en: 'SHOWREEL 2026' }, accent: '#ff5a2c' };
    const accent = '#ff5a2c';

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#070910');
    bg.addColorStop(0.55, '#131827');
    bg.addColorStop(1, '#05060b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const gx = w * (0.5 + 0.3 * Math.sin(t * 0.7));
    const gy = h * (0.5 + 0.2 * Math.cos(t * 0.5));
    const grad = ctx.createRadialGradient(gx, gy, 10, gx, gy, 240);
    grad.addColorStop(0, accent);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, 240, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const bars = 34;
    const bw = (w - 110) / bars;
    for (let i = 0; i < bars; i++) {
      const amp = 10 + 34 * Math.abs(Math.sin(t * 3.8 + i * 0.45));
      ctx.fillStyle = i % 5 === 0 ? accent : 'rgba(255,255,255,0.4)';
      ctx.fillRect(55 + i * bw, h * 0.73 - amp / 2, bw - 4, amp);
    }

    const title = (v.badge && v.badge[lang]) || 'SHOWREEL 2026';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let titlePx = 32;
    ctx.font = `800 ${titlePx}px Syne, sans-serif`;
    const titleMax = w * 0.9;
    while (titlePx > 16 && ctx.measureText(title).width > titleMax) {
      titlePx -= 1;
      ctx.font = `800 ${titlePx}px Syne, sans-serif`;
    }
    ctx.fillText(title, w / 2, h * 0.42);

    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    const s = Math.floor(t) % 60;
    const f = Math.floor((t % 1) * 24);
    ctx.fillText(`REC  00:0${Math.floor(t) % 9}:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}  //  IVONA TONEVA`, w / 2, h * 0.16);
  }

  function drawScreenPrompt(ctx, w, h, t) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#07080b';
    ctx.fillRect(0, 0, w, h);

    const pulse = reducedMotion ? 0.7 : (0.55 + 0.45 * Math.sin(t * 2.1));
    const glow = ctx.createRadialGradient(w / 2, h * 0.4, 8, w / 2, h * 0.4, w * 0.42);
    glow.addColorStop(0, `rgba(255, 90, 44, ${0.16 + pulse * 0.14})`);
    glow.addColorStop(1, 'rgba(255, 90, 44, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h * 0.38;
    ctx.beginPath();
    ctx.arc(cx, cy, 48 + pulse * 3, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 90, 44, ${0.55 + pulse * 0.4})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - 16);
    ctx.lineTo(cx + 18, cy);
    ctx.lineTo(cx - 11, cy + 16);
    ctx.closePath();
    ctx.fillStyle = '#f5f6fa';
    ctx.fill();

    const copy = lang === 'bg'
      ? ['КЛИКНИ ТУК', 'ВЛЕЗ В СТАЯТА']
      : ['CLICK HERE', 'ENTER THE ROOM'];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f5f6fa';
    ctx.font = '700 46px Syne, sans-serif';
    ctx.fillText(copy[0], cx, h * 0.66);
    ctx.fillStyle = `rgba(255, 90, 44, ${0.72 + pulse * 0.28})`;
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText(copy[1], cx, h * 0.80);
  }

  function syncMobileStagePlayer() {
    const showMsp = isMobile() && currentStation === 'screen' && sheetSnap !== 'full';
    dom.mspWrap.classList.toggle('hidden', !showMsp);
    dom.mspWrap.setAttribute('aria-hidden', String(!showMsp));
    if (!showMsp) {
      dom.mspMp4.pause();
      dom.mspYtSlot.innerHTML = '';
    } else {
      loadVideoIntoPlayers(activeVideoIdx);
    }
  }

  function loadVideoIntoPlayers(idx) {
    if (VIDEOS[idx]) activeVideoIdx = idx;
    dom.screenGlow.style.background = 'radial-gradient(circle, rgba(255, 90, 44, 0.22), transparent 70%)';
    dom.mspBadge.textContent = lang === 'bg' ? 'КЛИКНИ ТУК · ВЛЕЗ В СТАЯТА' : 'CLICK HERE · ENTER THE ROOM';
    [dom.wallMp4, dom.mspMp4].forEach((el) => {
      el.pause();
      el.removeAttribute('src');
      el.classList.add('hidden');
    });
    [dom.wallYtSlot, dom.mspYtSlot].forEach((el) => {
      el.innerHTML = '';
      el.classList.add('hidden');
    });
  }

  const portal = {
    phase: 'idle',
    t0: 0,
    from: null,
    to: null,
    hold: null,
    flashed: false,
    videoIdx: 0,
    timer: 0
  };
  const portalCtx = dom.portalAtmo.getContext('2d');
  const portalMotes = Array.from({ length: 48 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 2.2,
    v: 0.15 + Math.random() * 0.55,
    a: 0.15 + Math.random() * 0.45
  }));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function portalEase(t) {
    const x1 = 0.7, y1 = 0, x2 = 0.2, y2 = 1;
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sampleX = (u) => ((ax * u + bx) * u + cx) * u;
    const sampleY = (u) => ((ay * u + by) * u + cy) * u;
    const sampleDX = (u) => (3 * ax * u + 2 * bx) * u + cx;
    let u = t;
    for (let i = 0; i < 6; i++) {
      const dx = sampleDX(u);
      if (Math.abs(dx) < 1e-5) break;
      u -= (sampleX(u) - t) / dx;
    }
    return sampleY(Math.max(0, Math.min(1, u)));
  }

  function screenDiveConfig() {
    const ox = isMobile() ? 0.766 : 0.598;
    const oy = isMobile() ? 0.457 : 0.433;
    return { ox, oy, scale: 3.4, screenX: 0.5, screenY: 0.5, rx: 0, ry: 0 };
  }

  function triggerPortalFlash() {
    dom.portalFlash.classList.remove('burn');
    void dom.portalFlash.offsetWidth;
    dom.portalFlash.classList.add('burn');
  }

  function mountPortalMedia(idx) {
    const v = VIDEOS[idx];
    if (!v) return;
    activeVideoIdx = idx;
    portal.videoIdx = idx;
    const theme = v.portalTheme || (v.format === '9:16' ? 'neon-set' : 'podcast-studio');
    dom.portalRoom.classList.remove('neon-set', 'podcast-studio', 'minimal-cinema', 'has-plate');
    dom.portalRoom.classList.add(theme);
    dom.portalFrame.classList.toggle('vertical', v.format === '9:16');
    dom.portalCaption.textContent = `${v.badge[lang]} · ${v.title[lang]}`;
    dom.portalPlayer.innerHTML = '';
    dom.portalBg.style.backgroundImage = '';
    dom.portalBgVideo.pause();
    dom.portalBgVideo.removeAttribute('src');
    dom.portalBgVideo.classList.add('hidden');

    const plate = (v.portalBg || '').trim();
    if (plate) {
      dom.portalRoom.classList.add('has-plate');
      if (/\.(mp4|webm|mov)(\?.*)?$/i.test(plate)) {
        dom.portalBgVideo.src = plate;
        dom.portalBgVideo.classList.remove('hidden');
        dom.portalBgVideo.play().catch(() => {});
      } else {
        dom.portalBg.style.backgroundImage = `url("${plate}")`;
        dom.portalBg.style.backgroundSize = 'cover';
        dom.portalBg.style.backgroundPosition = 'center';
      }
    }

    const ytId = extractYouTubeId(v.youtube);
    const isFileProtocol = window.location.protocol === 'file:';
    if (v.mp4) {
      const vid = document.createElement('video');
      vid.src = v.mp4;
      vid.controls = true;
      vid.autoplay = true;
      vid.playsInline = true;
      dom.portalPlayer.appendChild(vid);
    } else if (ytId && !isFileProtocol) {
      dom.portalPlayer.innerHTML = `
        <iframe
          src="https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1&playsinline=1"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        ></iframe>`;
    } else if (ytId) {
      dom.portalPlayer.innerHTML = `
        <div class="portal-fallback">
          <p>${lang === 'bg'
            ? 'YouTube блокира вградените плеъри при отваряне директно от файл (file://). На Vercel тръгва директно в сайта. За локален тест отвори в YouTube:'
            : 'YouTube blocks embedded iframes over file://. Once deployed on Vercel it plays inline. For local testing, open on YouTube:'}</p>
          <a href="https://www.youtube.com/watch?v=${ytId}" target="_blank" rel="noopener">YOUTUBE ↗</a>
        </div>`;
    } else {
      dom.portalPlayer.innerHTML = `
        <div class="portal-fallback">
          <p>${lang === 'bg'
            ? 'Няма зададен YouTube линк или .mp4 за този клип.'
            : 'No YouTube link or .mp4 is configured for this clip.'}</p>
        </div>`;
    }
  }

  function revealPortalRoom() {
    if (portal.phase === 'inside') return;
    clearTimeout(portal.timer);
    mountPortalMedia(portal.videoIdx);
    dom.portalAtmo.width = window.innerWidth;
    dom.portalAtmo.height = window.innerHeight;
    dom.portalRoom.classList.add('open');
    dom.portalRoom.setAttribute('aria-hidden', 'false');
    portal.phase = 'inside';
    portal.hold = portal.to || portal.hold;
  }

  function openPortal(idx) {
    if (!VIDEOS[idx] || portal.phase !== 'idle') return;
    activeVideoIdx = idx;
    portal.videoIdx = idx;
    dom.wallMp4.pause();
    dom.mspMp4.pause();
    document.body.classList.add('portal-lock');
    sfx.whoosh();

    if (reducedMotion) {
      const hold = computeCameraPixels(screenDiveConfig());
      cam.cur.tx = hold.tx; cam.cur.ty = hold.ty; cam.cur.scale = hold.scale;
      cam.cur.rx = 0; cam.cur.ry = 0;
      portal.hold = hold;
      revealPortalRoom();
      return;
    }

    portal.phase = 'dive';
    portal.t0 = performance.now();
    portal.flashed = false;
    portal.from = { tx: cam.cur.tx, ty: cam.cur.ty, scale: cam.cur.scale, rx: cam.cur.rx, ry: cam.cur.ry };
    portal.to = computeCameraPixels(screenDiveConfig());
    clearTimeout(portal.timer);
    portal.timer = setTimeout(() => {
      if (portal.phase === 'dive') revealPortalRoom();
    }, 560);
  }

  function closePortal() {
    if (portal.phase !== 'inside') return;
    clearTimeout(portal.timer);
    const idx = Number.isInteger(portal.videoIdx) ? portal.videoIdx : activeVideoIdx;
    dom.portalPlayer.innerHTML = '';
    dom.portalBgVideo.pause();
    dom.portalRoom.classList.remove('open');
    dom.portalRoom.setAttribute('aria-hidden', 'true');
    sfx.whoosh();
    loadVideoIntoPlayers(idx);
    if (currentStation === 'screen') renderDrawer('screen');

    if (reducedMotion) {
      portal.phase = 'idle';
      document.body.classList.remove('portal-lock');
      cam.tgt = computeCameraPixels(getTargetConfig('screen'));
      cam.cur.tx = cam.tgt.tx; cam.cur.ty = cam.tgt.ty; cam.cur.scale = cam.tgt.scale;
      return;
    }

    triggerPortalFlash();
    portal.phase = 'warpout';
    portal.t0 = performance.now();
    portal.from = { tx: cam.cur.tx, ty: cam.cur.ty, scale: cam.cur.scale, rx: cam.cur.rx, ry: cam.cur.ry };
    portal.to = computeCameraPixels(getTargetConfig('screen'));
  }

  function stepPortal(dir) {
    if (portal.phase !== 'inside' || !VIDEOS.length) return;
    const next = (activeVideoIdx + dir + VIDEOS.length) % VIDEOS.length;
    mountPortalMedia(next);
    sfx.tick(480 + next * 12);
  }

  dom.portalBack.addEventListener('click', closePortal);
  dom.portalClose.addEventListener('click', closePortal);
  dom.portalPrev.addEventListener('click', () => stepPortal(-1));
  dom.portalNext.addEventListener('click', () => stepPortal(1));
  dom.mspExpand.addEventListener('click', () => openPortal(activeVideoIdx));

  dom.localMp4Picker.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !VIDEOS[activeVideoIdx]) return;
    VIDEOS[activeVideoIdx].mp4 = URL.createObjectURL(file);
    if (portal.phase === 'inside') mountPortalMedia(activeVideoIdx);
    else loadVideoIntoPlayers(activeVideoIdx);
    if (currentStation === 'screen') renderDrawer('screen');
  });

  // ------------------------------------------------------------------------
  // 4. MOBILE DRAGGABLE 3-SNAP BOTTOM SHEET (PEEK / HALF / FULL)
  // ------------------------------------------------------------------------
  function setSheetSnap(snap) {
    sheetSnap = snap;
    dom.drawer.classList.remove('snap-peek', 'snap-half', 'snap-full');
    dom.drawer.classList.add('snap-' + snap);
    dom.drawer.style.height = '';

    if (snap === 'peek') dom.snapBtnLabel.textContent = I18N[lang]['sheet.expand'];
    else if (snap === 'half') dom.snapBtnLabel.textContent = I18N[lang]['sheet.peek'];
    else dom.snapBtnLabel.textContent = I18N[lang]['sheet.half'];

    if (isMobile() && currentStation !== 'center') {
      dom.hotspots.classList.toggle('dimmed', snap !== 'peek');
    }
    syncMobileStagePlayer();
  }

  dom.btnSheetSnap.addEventListener('click', () => {
    setSheetSnap(sheetSnap === 'half' ? 'peek' : 'half');
    sfx.tick(480);
  });

  let sheetDragActive = false, sheetStartY = 0, sheetStartH = 0;

  dom.sheetHandleZone.addEventListener('pointerdown', (e) => {
    if (!isMobile()) return;
    sheetDragActive = true;
    sheetStartY = e.clientY;
    sheetStartH = dom.drawer.getBoundingClientRect().height;
    dom.drawer.classList.add('dragging');
    dom.sheetHandleZone.setPointerCapture(e.pointerId);
  });

  dom.sheetHandleZone.addEventListener('pointermove', (e) => {
    if (!sheetDragActive) return;
    const dy = sheetStartY - e.clientY;
    const vh = window.innerHeight;
    dom.drawer.style.height = Math.max(70, Math.min(vh * 0.84, sheetStartH + dy)) + 'px';
  });

  function finishSheetDrag() {
    if (!sheetDragActive) return;
    sheetDragActive = false;
    dom.drawer.classList.remove('dragging');
    const ratio = dom.drawer.getBoundingClientRect().height / window.innerHeight;
    if (ratio < 0.22) setSheetSnap('peek');
    else if (ratio > 0.60) setSheetSnap('full');
    else setSheetSnap('half');
  }

  dom.sheetHandleZone.addEventListener('pointerup', finishSheetDrag);
  dom.sheetHandleZone.addEventListener('pointercancel', finishSheetDrag);

  // ------------------------------------------------------------------------
  // 5. MODERN MOBILE HAMBURGER MENU DRAWER
  // ------------------------------------------------------------------------
  function setMobileMenu(open) {
    dom.mobileNavDrawer.classList.toggle('open', open);
    dom.mobileNavDrawer.setAttribute('aria-hidden', String(!open));
    dom.btnMobileMenu.classList.toggle('open', open);
    dom.btnMobileMenu.setAttribute('aria-expanded', String(open));
    if (open) sfx.tick(500);
  }

  dom.btnMobileMenu.addEventListener('click', () => setMobileMenu(!dom.mobileNavDrawer.classList.contains('open')));
  dom.btnCloseMnav.addEventListener('click', () => setMobileMenu(false));
  dom.mndBackdrop.addEventListener('click', () => setMobileMenu(false));

  document.querySelectorAll('[data-mnav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setMobileMenu(false);
      goToStation(btn.dataset.mnav);
    });
  });

  // ------------------------------------------------------------------------
  // 6. STATION DRAWER CONTENT RENDERERS
  // ------------------------------------------------------------------------
  function renderDrawer(stationId) {
    const bg = lang === 'bg';

    if (stationId === 'screen') {
      dom.drawerKicker.textContent = bg ? '01 // КИНО ЕКРАН · ПОРТФОЛИО' : '01 // CINEMA SCREEN · PORTFOLIO';
      const cards = VIDEOS.map((v, i) => `
        <button class="vid-card ${videoArmed && i === activeVideoIdx ? 'active' : ''}" data-vidx="${i}">
          <div>
            <span class="vid-badge">${v.badge[lang]} · ${v.format}</span>
            <div class="vid-title">${v.title[lang]}</div>
            <div class="vid-desc">${v.desc[lang]}</div>
          </div>
          <span class="vid-play-pill">${videoArmed && i === activeVideoIdx ? (bg ? 'АКТИВНО' : 'PLAYING') : '▶'}</span>
        </button>
      `).join('');

      dom.drawerContent.innerHTML = `
        <h2 class="dr-h2">${bg ? 'Видеа, които спират скролването' : 'Videos That Stop The Scroll'}</h2>
        <p class="dr-p">${bg
          ? 'Избери клип — камерата влиза през екрана в стаята на видеото.'
          : 'Pick a clip — the camera dives through the screen into that video’s room.'}</p>
        <div class="vid-toolbar">
          <button class="btn-outline" id="btn-open-theater">⛶ ${bg ? 'ВЛЕЗ В КЛИПА' : 'ENTER THE CLIP'}</button>
          <button class="btn-outline" id="btn-test-mp4">+ ${bg ? 'ТЕСТВАЙ .MP4' : 'LOAD .MP4'}</button>
        </div>
        <div class="vid-list">${cards}</div>
        <div class="dr-note">${bg
          ? '14 проекта · вертикални Reels и широки YouTube кадри. Клипът отваря собствена стая.'
          : '14 projects · vertical Reels and widescreen YouTube films. A clip opens its own room.'}</div>
        <button class="btn-full" data-jump="slate">${bg ? 'ДА ОБСЪДИМ ИДЕЯТА ТИ →' : 'DISCUSS YOUR IDEA →'}</button>
      `;

      dom.drawerContent.querySelectorAll('[data-vidx]').forEach((el) => {
        el.addEventListener('click', () => {
          activeVideoIdx = Number(el.dataset.vidx);
          videoArmed = true;
          sfx.tick(460 + activeVideoIdx * 18);
          renderDrawer('screen');
        });
      });

      document.getElementById('btn-open-theater').addEventListener('click', () => openPortal(activeVideoIdx));
      document.getElementById('btn-test-mp4').addEventListener('click', () => dom.localMp4Picker.click());
    } else if (stationId === 'camera') {
      dom.drawerKicker.textContent = bg ? '02 // КИНО КАМЕРА · УСЛУГИ' : '02 // CAMERA RIG · SERVICES';
      dom.drawerContent.innerHTML = `
        <h2 class="dr-h2">${bg ? 'Как мога да помогна?' : 'How Can I Help?'}</h2>
        <p class="dr-p">${bg
          ? 'Viral монтаж за социалните мрежи с перфектен ритъм, трендови ефекти и субтитри, които се четат.'
          : 'Viral social editing with crisp pacing, modern effects, and readable captions.'}</p>
        <div class="srv-stack">
          <div class="srv-box">
            <div class="srv-k">01 // REELS · TIKTOK · SHORTS</div>
            <h3>${bg ? 'Съдържание за социални мрежи' : 'Social Media Content'}</h3>
            <p>${bg ? 'Ангажиращи Reels, TikTok и Shorts видеа, които увеличават обхвата и носят последователи.' : 'Engaging Reels, TikTok, and Shorts built to expand reach and grow followers.'}</p>
          </div>
          <div class="srv-box">
            <div class="srv-k">02 // HORMOZI STYLE</div>
            <h3>${bg ? 'Динамични субтитри' : 'Dynamic Subtitles'}</h3>
            <p>${bg ? 'Анимирани надписи в стил Hormozi, които задържат вниманието дори без звук.' : 'Animated Hormozi-style captions that hold attention even when muted.'}</p>
          </div>
          <div class="srv-box">
            <div class="srv-k">03 // LONG-FORM 4K</div>
            <h3>${bg ? 'YouTube продукция' : 'YouTube Production'}</h3>
            <p>${bg ? 'Цялостен монтаж за влогове и подкасти — рязане, B-roll и цветови корекции.' : 'End-to-end editing for vlogs and podcasts — cuts, B-roll, and color grading.'}</p>
          </div>
          <div class="srv-box">
            <div class="srv-k">04 // GROWTH</div>
            <h3>${bg ? 'Управление на социални мрежи' : 'Social Media Management'}</h3>
            <p>${bg ? 'Стратегическо присъствие в TikTok, Facebook и Instagram — планиране и ангажираност.' : 'Strategic management on TikTok, Facebook, and Instagram — planning and engagement.'}</p>
          </div>
        </div>
        <button class="btn-full" data-jump="slate">${bg ? 'ЗАПАЗИ ПРОЕКТ →' : 'START A PROJECT →'}</button>
      `;
    } else if (stationId === 'desk') {
      dom.drawerKicker.textContent = bg ? '03 // МОНТАЖЕН ПУЛТ · ЗА МЕН' : '03 // EDITING DESK · ABOUT ME';
      dom.drawerContent.innerHTML = `
        <h2 class="dr-h2">${bg ? 'Здравей! Аз съм Ивона Тонева.' : 'Hi! I am Ivona Toneva.'}</h2>
        <p class="dr-p">${bg
          ? 'В света на бързото скролване имаш по-малко от 3 секунди, за да грабнеш вниманието. Моята работа не е просто да „сглобявам кадри“ — създавам ритъм, емоция и история, която алгоритмите обичат, а хората споделят.'
          : 'In a fast-scrolling feed you have under 3 seconds to grab attention. I build rhythm, emotion, and stories that algorithms push and people share.'}</p>
        <div class="stats-grid">
          <div class="stat-box"><strong>2+</strong><span>${bg ? 'ГОДИНИ ОПИТ' : 'YEARS EXP'}</span></div>
          <div class="stat-box"><strong>50+</strong><span>${bg ? 'УСПЕШНИ ПРОЕКТА' : 'PROJECTS'}</span></div>
          <div class="stat-box"><strong>&lt; 3s</strong><span>${bg ? 'ВИЗУАЛНА КУКА' : 'HOOK WINDOW'}</span></div>
          <div class="stat-box"><strong>24–48h</strong><span>${bg ? 'БЪРЗА ДОСТАВКА' : 'TURNAROUND'}</span></div>
        </div>
        <button class="btn-full" data-jump="screen">${bg ? 'ВИЖ ПОРТФОЛИОТО →' : 'WATCH PORTFOLIO →'}</button>
      `;
    } else if (stationId === 'slate') {
      dom.drawerKicker.textContent = bg ? '04 // КЛАПА · КОНТАКТИ' : '04 // CLAPPERBOARD · CONTACT';
      dom.drawerContent.innerHTML = `
        <h2 class="dr-h2">${bg ? 'Готов ли си за действие?' : 'Ready For Action?'}</h2>
        <p class="dr-p">${bg
          ? 'Нека превърнем суровите кадри в шедьовър. Обади се или пиши директно.'
          : 'Let us turn raw footage into a masterpiece. Call or email directly.'}</p>
        <a class="contact-link" href="tel:+359884093195">
          <div>
            <span class="cl-k">${bg ? 'ТЕЛЕФОН // ДИРЕКТНО' : 'PHONE // DIRECT'}</span>
            <span class="cl-v">0884 093 195</span>
          </div>
          <span>↗</span>
        </a>
        <a class="contact-link" href="mailto:ivonatoneva2006@gmail.com">
          <div>
            <span class="cl-k">${bg ? 'ИМЕЙЛ // ЗАПИТВАНИЯ' : 'EMAIL // INQUIRIES'}</span>
            <span class="cl-v">ivonatoneva2006@gmail.com</span>
          </div>
          <span>↗</span>
        </a>
        <a class="contact-link" href="https://www.facebook.com/ivona.toneva.7" target="_blank" rel="noopener noreferrer">
          <div>
            <span class="cl-k">${bg ? 'ФЕЙСБУК' : 'FACEBOOK'}</span>
            <span class="cl-v">ivona.toneva.7</span>
          </div>
          <span>↗</span>
        </a>
        <a class="contact-link" href="https://www.instagram.com/ivonatoneva.official" target="_blank" rel="noopener noreferrer">
          <div>
            <span class="cl-k">${bg ? 'ИНСТАГРАМ' : 'INSTAGRAM'}</span>
            <span class="cl-v">ivonatoneva.official</span>
          </div>
          <span>↗</span>
        </a>
        <a class="contact-link" href="https://www.tiktok.com/@ivonatoneva.official" target="_blank" rel="noopener noreferrer">
          <div>
            <span class="cl-k">${bg ? 'ТИКТОК' : 'TIKTOK'}</span>
            <span class="cl-v">@ivonatoneva.official</span>
          </div>
          <span>↗</span>
        </a>
        <div class="dr-note">© 2026 Ивона Тонева · Ruse / Global</div>
      `;
    }

    dom.drawerContent.querySelectorAll('[data-jump]').forEach((b) => {
      b.addEventListener('click', () => goToStation(b.dataset.jump));
    });
  }

  // ------------------------------------------------------------------------
  // 7. STATION NAVIGATION (With Automatic Left/Right Drawer Flip + Spotlight!)
  // ------------------------------------------------------------------------
  function enterStudio() {
    if (entered) return;
    entered = true;
    dom.entry.classList.add('done');
    goToStation('center');
  }

  function goToStation(id) {
    if (portal.phase !== 'idle') return;
    if (!entered) {
      entered = true;
      dom.entry.classList.add('done');
    }
    currentStation = id;
    const cfg = getTargetConfig(id);
    cam.tgt = computeCameraPixels(cfg);
    if (id !== 'center') cam.dragPxTarget = 0;

    if (id === 'slate') sfx.clap();
    else sfx.tick(id === 'center' ? 320 : 480);

    document.querySelectorAll('.dock-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.station === id);
    });

    const sk = 'status.' + id;
    if (I18N[lang][sk]) dom.statusLabel.textContent = I18N[lang][sk];

    // Update focus vignette spotlight direction
    dom.vignette.classList.remove('focused-left', 'focused-right');

    if (id === 'center') {
      dom.drawer.classList.remove('open', 'align-left');
      dom.drawer.setAttribute('aria-hidden', 'true');
      dom.hotspots.classList.remove('dimmed');
      syncMobileStagePlayer();
    } else {
      // On desktop, dock drawer on the OPPOSITE side of the focused 3D object!
      const dockLeft = !isMobile() && cfg.drawerSide === 'left';
      dom.drawer.classList.toggle('align-left', dockLeft);
      dom.vignette.classList.add(dockLeft ? 'focused-right' : 'focused-left');

      renderDrawer(id);
      setSheetSnap('half');
      dom.drawer.classList.add('open');
      dom.drawer.setAttribute('aria-hidden', 'false');
      dom.hotspots.classList.add('dimmed');
      if (id === 'screen') loadVideoIntoPlayers(activeVideoIdx);
      syncMobileStagePlayer();
    }
  }

  // ------------------------------------------------------------------------
  // 8. ATMOSPHERIC DUST MOTES CANVAS
  // ------------------------------------------------------------------------
  const aCtx = dom.atmoCanvas.getContext('2d');
  let aw = 0, ah = 0;
  const motes = [];

  function resizeAtmo() {
    aw = dom.atmoCanvas.width = window.innerWidth;
    ah = dom.atmoCanvas.height = window.innerHeight;
  }
  resizeAtmo();

  for (let i = 0; i < 32; i++) {
    motes.push({
      x: Math.random() * aw,
      y: Math.random() * ah,
      r: 0.7 + Math.random() * 1.5,
      vx: (Math.random() - 0.35) * 0.18,
      vy: -0.07 - Math.random() * 0.16,
      a: 0.1 + Math.random() * 0.25
    });
  }

  function drawPortalAtmo(t) {
    const w = dom.portalAtmo.width;
    const h = dom.portalAtmo.height;
    const theme = dom.portalRoom.classList.contains('podcast-studio')
      ? 'amber'
      : (dom.portalRoom.classList.contains('minimal-cinema') ? 'cinema' : 'neon');
    portalCtx.clearRect(0, 0, w, h);
    for (const m of portalMotes) {
      m.y -= m.v * 0.004;
      m.x += Math.sin(t + m.y * 12) * 0.0008;
      if (m.y < 0) m.y = 1;
      const px = m.x * w;
      const py = m.y * h;
      const color = theme === 'amber'
        ? `rgba(255, 196, 140, ${m.a * 0.62})`
        : theme === 'cinema'
          ? `rgba(245, 246, 250, ${m.a * 0.28})`
          : (m.r > 1.8 ? `rgba(255, 90, 44, ${m.a * 0.7})` : `rgba(255, 228, 196, ${m.a * 0.4})`);
      portalCtx.fillStyle = color;
      portalCtx.beginPath();
      portalCtx.arc(px, py, m.r, 0, Math.PI * 2);
      portalCtx.fill();
    }
  }

  function drawAtmosphere() {
    aCtx.clearRect(0, 0, aw, ah);
    for (const m of motes) {
      m.x += m.vx;
      m.y += m.vy;
      if (m.y < -10) { m.y = ah + 10; m.x = Math.random() * aw; }
      if (m.x > aw + 10) m.x = -10;
      if (m.x < -10) m.x = aw + 10;
      aCtx.fillStyle = `rgba(255, 228, 196, ${m.a})`;
      aCtx.beginPath();
      aCtx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      aCtx.fill();
    }
  }

  // ------------------------------------------------------------------------
  // 9. EVENTS & CONTROLS
  // ------------------------------------------------------------------------
  dom.btnEnter.addEventListener('click', enterStudio);
  dom.btnHome.addEventListener('click', () => goToStation('center'));
  dom.btnBackRoom.addEventListener('click', () => goToStation('center'));

  document.querySelectorAll('[data-station]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.dataset.station;
      if (id === 'screen' && currentStation === 'screen' && entered && portal.phase === 'idle' && el.classList.contains('hs-screen')) {
        if (videoArmed) openPortal(activeVideoIdx);
        return;
      }
      goToStation(id);
    });
  });

  function enterArmedVideo() {
    if (!entered || portal.phase !== 'idle') return;
    if (!videoArmed) {
      if (currentStation !== 'screen') goToStation('screen');
      return;
    }
    if (currentStation !== 'screen') goToStation('screen');
    openPortal(activeVideoIdx);
  }
  dom.wallScreen.addEventListener('click', enterArmedVideo);
  dom.mspWrap.addEventListener('click', (e) => {
    if (e.target.closest('#msp-expand')) return;
    enterArmedVideo();
  });

  window.addEventListener('mousemove', (e) => {
    cam.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    cam.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  // Touch / Mouse Pan in Center Room (clamped to actual image bounds!)
  let dragging = false, startX = 0, startDrag = 0;
  dom.viewport.addEventListener('pointerdown', (e) => {
    if (!entered || currentStation !== 'center') return;
    if (e.target.closest('button')) return;
    dragging = true;
    startX = e.clientX;
    startDrag = cam.dragPxTarget;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const limit = Math.max(24, cam.tgt.maxTx);
    const dx = (e.clientX - startX) * 0.45;
    cam.dragPxTarget = Math.max(-limit, Math.min(limit, startDrag + dx));
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  // Desktop Scroll Wheel Station Navigation
  let wheelLock = false;
  window.addEventListener('wheel', (e) => {
    if (!entered || wheelLock || portal.phase !== 'idle') return;
    if (dom.drawer.classList.contains('open') && dom.drawer.contains(e.target)) return;
    if (Math.abs(e.deltaY) < 18) return;
    wheelLock = true;
    const idx = STATION_ORDER.indexOf(currentStation);
    const next = e.deltaY > 0
      ? (idx + 1) % STATION_ORDER.length
      : (idx - 1 + STATION_ORDER.length) % STATION_ORDER.length;
    goToStation(STATION_ORDER[next]);
    setTimeout(() => { wheelLock = false; }, 650);
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (portal.phase === 'inside') {
      if (e.key === 'Escape') closePortal();
      else if (e.key === 'ArrowRight') stepPortal(1);
      else if (e.key === 'ArrowLeft') stepPortal(-1);
      return;
    }
    if (portal.phase !== 'idle') return;
    if (!entered) {
      if (e.key === 'Enter' || e.key === ' ') enterStudio();
      return;
    }
    if (e.key === 'Escape') goToStation('center');
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      const i = STATION_ORDER.indexOf(currentStation);
      goToStation(STATION_ORDER[(i + 1) % STATION_ORDER.length]);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      const i = STATION_ORDER.indexOf(currentStation);
      goToStation(STATION_ORDER[(i - 1 + STATION_ORDER.length) % STATION_ORDER.length]);
    }
  });

  function toggleSound() {
    const on = sfx.toggle();
    const label = on ? 'SFX ON' : 'SFX OFF';
    dom.btnSound.classList.toggle('active', on);
    dom.soundText.textContent = label;
    dom.btnSoundMobile.classList.toggle('active', on);
    dom.soundTextMobile.textContent = label;
  }
  dom.btnSound.addEventListener('click', toggleSound);
  dom.btnSoundMobile.addEventListener('click', toggleSound);

  function setLang(l) {
    lang = l;
    document.documentElement.lang = l;
    document.getElementById('lang-bg').classList.toggle('active', l === 'bg');
    document.getElementById('lang-en').classList.toggle('active', l === 'en');
    if (dom.portalClose) {
      dom.portalClose.setAttribute('aria-label', l === 'bg' ? 'Обратно в студиото' : 'Back to studio');
    }
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (I18N[l][k]) el.textContent = I18N[l][k];
    });
    const sk = 'status.' + currentStation;
    if (I18N[l][sk]) dom.statusLabel.textContent = I18N[l][sk];
    if (currentStation !== 'center' && currentStation !== 'entry') {
      renderDrawer(currentStation);
      setSheetSnap(sheetSnap);
    }
    if (portal.phase === 'inside' && VIDEOS[activeVideoIdx]) {
      const pv = VIDEOS[activeVideoIdx];
      dom.portalCaption.textContent = `${pv.badge[lang]} · ${pv.title[lang]}`;
    }
    sfx.tick(500);
  }
  document.getElementById('lang-bg').addEventListener('click', () => setLang('bg'));
  document.getElementById('lang-en').addEventListener('click', () => setLang('en'));


  // ------------------------------------------------------------------------
  // 11. 60FPS ANIMATION LOOP (Exact Pixel-Clamped Camera Transform!)
  // ------------------------------------------------------------------------
  const startTime = performance.now();

  function tick(now) {
    const t = (now - startTime) * 0.001;
    try {

    if (portal.phase === 'dive' || portal.phase === 'warpout') {
      const dur = 550;
      const p = Math.min(1, (now - portal.t0) / dur);
      const e = portalEase(p);
      cam.cur.tx = portal.from.tx + (portal.to.tx - portal.from.tx) * e;
      cam.cur.ty = portal.from.ty + (portal.to.ty - portal.from.ty) * e;
      cam.cur.scale = portal.from.scale + (portal.to.scale - portal.from.scale) * e;
      cam.cur.rx = portal.from.rx + (portal.to.rx - portal.from.rx) * e;
      cam.cur.ry = portal.from.ry + (portal.to.ry - portal.from.ry) * e;
      if (portal.phase === 'dive' && !portal.flashed && (now - portal.t0) >= 400) {
        portal.flashed = true;
        triggerPortalFlash();
      }
      if (p >= 1 && portal.phase === 'dive') {
        portal.hold = portal.to;
        revealPortalRoom();
      } else if (p >= 1 && portal.phase === 'warpout') {
        portal.phase = 'idle';
        document.body.classList.remove('portal-lock');
        cam.tgt = portal.to;
      }
    } else if (portal.phase === 'inside' && portal.hold) {
      cam.cur.tx = portal.hold.tx;
      cam.cur.ty = portal.hold.ty;
      cam.cur.scale = portal.hold.scale;
      cam.cur.rx = 0;
      cam.cur.ry = 0;
    } else {
      const speed = 0.08;
      cam.cur.tx += (cam.tgt.tx - cam.cur.tx) * speed;
      cam.cur.ty += (cam.tgt.ty - cam.cur.ty) * speed;
      cam.cur.scale += (cam.tgt.scale - cam.cur.scale) * speed;
      cam.cur.rx += (cam.tgt.rx - cam.cur.rx) * speed;
      cam.cur.ry += (cam.tgt.ry - cam.cur.ry) * speed;
    }

    cam.mouseSmooth.x += (cam.mouse.x - cam.mouseSmooth.x) * 0.065;
    cam.mouseSmooth.y += (cam.mouse.y - cam.mouseSmooth.y) * 0.065;
    cam.dragPx += (cam.dragPxTarget - cam.dragPx) * 0.08;

    const mobile = isMobile();
    const locked = portal.phase !== 'idle';
    // Subtle look-around offset in pixels, always clamped so edges never show
    const panX = mobile || locked ? 0 : (currentStation === 'center' ? 24 : 10);
    const panY = mobile || locked ? 0 : (currentStation === 'center' ? 14 : 6);
    const tilt = mobile || locked ? 0 : (currentStation === 'center' ? 2.0 : 0.65);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const W = dom.world.offsetWidth || vw;
    const H = dom.world.offsetHeight || vh;
    const maxTx = Math.max(0, (W * cam.cur.scale - vw) / 2);
    const maxTy = Math.max(0, (H * cam.cur.scale - vh) / 2);

    const rawTx = cam.cur.tx + cam.dragPx - cam.mouseSmooth.x * panX;
    const rawTy = cam.cur.ty - cam.mouseSmooth.y * panY;
    const finalTxPx = Math.max(-maxTx, Math.min(maxTx, rawTx));
    const finalTyPx = Math.max(-maxTy, Math.min(maxTy, rawTy));

    const finalRy = cam.cur.ry + cam.mouseSmooth.x * tilt;
    const finalRx = cam.cur.rx - cam.mouseSmooth.y * (tilt * 0.6);

    // Note: translate(-50%, -50%) centers the element, then pixel offset moves it precisely!
    dom.world.style.transform =
      `translate3d(calc(-50% + ${finalTxPx.toFixed(1)}px), calc(-50% + ${finalTyPx.toFixed(1)}px), 0) scale(${cam.cur.scale.toFixed(4)}) rotateX(${finalRx.toFixed(2)}deg) rotateY(${finalRy.toFixed(2)}deg)`;

    if (dom.wallMp4.classList.contains('hidden') && dom.wallYtSlot.classList.contains('hidden')) {
      (videoArmed ? drawScreenPrompt : drawReelCanvas)(wallCtx, dom.wallIdleCanvas.width, dom.wallIdleCanvas.height, t);
    }
    if (!dom.mspWrap.classList.contains('hidden') && dom.mspMp4.classList.contains('hidden') && dom.mspYtSlot.classList.contains('hidden')) {
      (videoArmed ? drawScreenPrompt : drawReelCanvas)(mspCtx, dom.mspIdleCanvas.width, dom.mspIdleCanvas.height, t);
    }
    drawAtmosphere();
    if (portal.phase === 'inside') drawPortalAtmo(t);
    } catch (err) {
      /* A portal-frame error must not stop the studio camera. */
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
