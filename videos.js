/* ==========================================================================
   ВИДЕА НА ИВОНА ТОНЕВА (videos.js)
   --------------------------------------------------------------------------
   - `youtube`: цял YouTube линк (Shorts, youtu.be, watch?v=...) или 11-символно ID
   - `mp4`: локален път (напр. 'videos/reel-1.mp4') — работи и офлайн
   - `portalTheme`: 'neon-set' | 'podcast-studio' | 'minimal-cinema'
   - `portalBg`: по избор, снимка или цикъл .mp4 зад плеъра
   ========================================================================== */

window.IVONA_VIDEOS = [
  {
    id: 'featured',
    badge: { bg: 'ПОСЛЕДНО И НАЙ-ДОБРО', en: 'LATEST & BEST' },
    title: {
      bg: 'Премиум видео — Водещ Showreel',
      en: 'Flagship Campaign Showreel'
    },
    desc: {
      bg: 'Вирусен монтаж, бързо темпо и визуален заряд, създаден специално за социалните мрежи.',
      en: 'Viral pacing, punchy sound design, and high-energy cuts built for social feeds.'
    },
    format: '16:9',
    accent: '#ff5a2c',
    portalTheme: 'minimal-cinema',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=u8DiCIQ_CLA',
    mp4: ''
  },
  {
    id: 'reel-1',
    badge: { bg: 'REELS / TIKTOK', en: 'REELS / TIKTOK' },
    title: { bg: 'Кратък формат · 01', en: 'Short-form · 01' },
    desc: {
      bg: 'Вертикално видео за TikTok и Instagram Reels с енергия, преходи и синхрон по бийта.',
      en: 'Vertical TikTok and Reels edit with beat-synced transitions and a fast hook.'
    },
    format: '9:16',
    accent: '#38d9ff',
    portalTheme: 'neon-set',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=xNpI9YCT1Dw',
    mp4: ''
  },
  {
    id: 'reel-2',
    badge: { bg: 'ШИРОК ФОРМАТ', en: 'WIDESCREEN' },
    title: { bg: 'Широк формат · 02', en: 'Widescreen · 02' },
    desc: {
      bg: 'Хоризонтален монтаж за YouTube и кампании с по-дълъг кадър.',
      en: 'Horizontal edit for YouTube and campaigns that need a wider frame.'
    },
    format: '16:9',
    accent: '#f59e0b',
    portalTheme: 'podcast-studio',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=lv5nCrz63_4',
    mp4: ''
  },
  {
    id: 'reel-3',
    badge: { bg: 'ШИРОК ФОРМАТ', en: 'WIDESCREEN' },
    title: { bg: 'Широк формат · 03', en: 'Widescreen · 03' },
    desc: {
      bg: 'Хоризонтален монтаж за YouTube и кампании с по-дълъг кадър.',
      en: 'Horizontal edit for YouTube and campaigns that need a wider frame.'
    },
    format: '16:9',
    accent: '#14b8a6',
    portalTheme: 'podcast-studio',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=302jYOBd_D4',
    mp4: ''
  },
  {
    id: 'reel-4',
    badge: { bg: 'REELS / TIKTOK', en: 'REELS / TIKTOK' },
    title: { bg: 'Кратък формат · 04', en: 'Short-form · 04' },
    desc: {
      bg: 'Вертикално видео за TikTok и Instagram Reels с енергия, преходи и синхрон по бийта.',
      en: 'Vertical TikTok and Reels edit with beat-synced transitions and a fast hook.'
    },
    format: '9:16',
    accent: '#a855f7',
    portalTheme: 'neon-set',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=7EwsnH-UUe0',
    mp4: ''
  },
  {
    id: 'reel-5',
    badge: { bg: 'ШИРОК ФОРМАТ', en: 'WIDESCREEN' },
    title: { bg: 'Широк формат · 05', en: 'Widescreen · 05' },
    desc: {
      bg: 'Хоризонтален монтаж за YouTube и кампании с по-дълъг кадър.',
      en: 'Horizontal edit for YouTube and campaigns that need a wider frame.'
    },
    format: '16:9',
    accent: '#fb7185',
    portalTheme: 'podcast-studio',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=uByLoGvMwWk',
    mp4: ''
  },
  {
    id: 'reel-6',
    badge: { bg: 'REELS / TIKTOK', en: 'REELS / TIKTOK' },
    title: { bg: 'Кратък формат · 06', en: 'Short-form · 06' },
    desc: {
      bg: 'Вертикално видео за TikTok и Instagram Reels с енергия, преходи и синхрон по бийта.',
      en: 'Vertical TikTok and Reels edit with beat-synced transitions and a fast hook.'
    },
    format: '9:16',
    accent: '#ff5a2c',
    portalTheme: 'neon-set',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=WRg4PauBsC8',
    mp4: ''
  },
  {
    id: 'reel-7',
    badge: { bg: 'REELS / TIKTOK', en: 'REELS / TIKTOK' },
    title: { bg: 'Кратък формат · 07', en: 'Short-form · 07' },
    desc: {
      bg: 'Вертикално видео за TikTok и Instagram Reels с енергия, преходи и синхрон по бийта.',
      en: 'Vertical TikTok and Reels edit with beat-synced transitions and a fast hook.'
    },
    format: '9:16',
    accent: '#38d9ff',
    portalTheme: 'neon-set',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=LMt-8_5sEx8',
    mp4: ''
  },
  {
    id: 'reel-8',
    badge: { bg: 'REELS / TIKTOK', en: 'REELS / TIKTOK' },
    title: { bg: 'Кратък формат · 08', en: 'Short-form · 08' },
    desc: {
      bg: 'Вертикално видео за TikTok и Instagram Reels с енергия, преходи и синхрон по бийта.',
      en: 'Vertical TikTok and Reels edit with beat-synced transitions and a fast hook.'
    },
    format: '9:16',
    accent: '#f59e0b',
    portalTheme: 'neon-set',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=T4KATnwsDb8',
    mp4: ''
  },
  {
    id: 'reel-9',
    badge: { bg: 'REELS / TIKTOK', en: 'REELS / TIKTOK' },
    title: { bg: 'Кратък формат · 09', en: 'Short-form · 09' },
    desc: {
      bg: 'Вертикално видео за TikTok и Instagram Reels с енергия, преходи и синхрон по бийта.',
      en: 'Vertical TikTok and Reels edit with beat-synced transitions and a fast hook.'
    },
    format: '9:16',
    accent: '#14b8a6',
    portalTheme: 'neon-set',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=l6Pht1hx0ec',
    mp4: ''
  },
  {
    id: 'reel-10',
    badge: { bg: 'REELS / TIKTOK', en: 'REELS / TIKTOK' },
    title: { bg: 'Кратък формат · 10', en: 'Short-form · 10' },
    desc: {
      bg: 'Вертикално видео за TikTok и Instagram Reels с енергия, преходи и синхрон по бийта.',
      en: 'Vertical TikTok and Reels edit with beat-synced transitions and a fast hook.'
    },
    format: '9:16',
    accent: '#a855f7',
    portalTheme: 'neon-set',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=hOIURQeW_3o',
    mp4: ''
  },
  {
    id: 'reel-11',
    badge: { bg: 'REELS / TIKTOK', en: 'REELS / TIKTOK' },
    title: { bg: 'Кратък формат · 11', en: 'Short-form · 11' },
    desc: {
      bg: 'Вертикално видео за TikTok и Instagram Reels с енергия, преходи и синхрон по бийта.',
      en: 'Vertical TikTok and Reels edit with beat-synced transitions and a fast hook.'
    },
    format: '9:16',
    accent: '#fb7185',
    portalTheme: 'neon-set',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=CnI0G0xr2YM',
    mp4: ''
  },
  {
    id: 'reel-12',
    badge: { bg: 'REELS / TIKTOK', en: 'REELS / TIKTOK' },
    title: { bg: 'Кратък формат · 12', en: 'Short-form · 12' },
    desc: {
      bg: 'Вертикално видео за TikTok и Instagram Reels с енергия, преходи и синхрон по бийта.',
      en: 'Vertical TikTok and Reels edit with beat-synced transitions and a fast hook.'
    },
    format: '9:16',
    accent: '#ff5a2c',
    portalTheme: 'neon-set',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=LtnMZfiLHGc',
    mp4: ''
  },
  {
    id: 'reel-13',
    badge: { bg: 'REELS / TIKTOK', en: 'REELS / TIKTOK' },
    title: { bg: 'Кратък формат · 13', en: 'Short-form · 13' },
    desc: {
      bg: 'Вертикално видео за TikTok и Instagram Reels с енергия, преходи и синхрон по бийта.',
      en: 'Vertical TikTok and Reels edit with beat-synced transitions and a fast hook.'
    },
    format: '9:16',
    accent: '#38d9ff',
    portalTheme: 'neon-set',
    portalBg: '',
    youtube: 'https://www.youtube.com/watch?v=CBO5B3-1XZs',
    mp4: ''
  }
];
