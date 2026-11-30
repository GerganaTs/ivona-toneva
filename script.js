// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

/* =========================================
   LANGUAGE SWITCHER
   ========================================= */
document.addEventListener('DOMContentLoaded', () => {
    // Desktop language buttons
    const langButtons = document.querySelectorAll('.lang-btn');
    langButtons.forEach(button => {
        button.addEventListener('click', () => {
            const lang = button.getAttribute('data-lang');
            if (typeof switchLanguage === 'function') {
                switchLanguage(lang);
            }
        });
    });
    
    // Mobile language buttons
    const langButtonsMobile = document.querySelectorAll('.lang-btn-mobile');
    langButtonsMobile.forEach(button => {
        button.addEventListener('click', () => {
            const lang = button.getAttribute('data-lang');
            if (typeof switchLanguage === 'function') {
                switchLanguage(lang);
                // Close mobile menu after language switch
                const burgerMenu = document.getElementById('burgerMenu');
                const navMobile = document.getElementById('navMobile');
                if (burgerMenu && navMobile) {
                    burgerMenu.classList.remove('active');
                    navMobile.classList.remove('active');
                    document.body.style.overflow = 'auto';
                }
            }
        });
    });
});

/* =========================================
   MOBILE BURGER MENU
   ========================================= */
const burgerMenu = document.getElementById('burgerMenu');
const navMobile = document.getElementById('navMobile');
const navLinks = document.querySelectorAll('.nav-mobile .nav-link');

// Toggle burger menu
burgerMenu.addEventListener('click', () => {
    burgerMenu.classList.toggle('active');
    navMobile.classList.toggle('active');
    
    // Prevent body scroll when menu is open
    if (navMobile.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = 'auto';
    }
});

// Close menu when clicking on a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        burgerMenu.classList.remove('active');
        navMobile.classList.remove('active');
        document.body.style.overflow = 'auto';
    });
});

// Close menu when pressing Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMobile.classList.contains('active')) {
        burgerMenu.classList.remove('active');
        navMobile.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
    if (navMobile.classList.contains('active') && 
        !navMobile.contains(e.target) && 
        !burgerMenu.contains(e.target)) {
        burgerMenu.classList.remove('active');
        navMobile.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
});

/* =========================================
   ANIMATIONS
   ========================================= */

// Hero Animation (Зареждане на началния екран)
const tl = gsap.timeline();

tl.from(".anim-hero", {
    duration: 1,
    y: 50,
    opacity: 0,
    stagger: 0.2,
    ease: "power3.out",
    delay: 0.2
});

// Анимация на 3D въртележката при поява
tl.from(".carousel-scene", {
    duration: 1.5,
    scale: 0,
    rotation: 180,
    opacity: 0,
    ease: "elastic.out(1, 0.75)"
}, "-=0.5");

// Section Titles (Анимация на заглавията при скрол)
gsap.utils.toArray(".anim-title").forEach(title => {
    gsap.from(title, {
        scrollTrigger: {
            trigger: title,
            start: "top 85%",
            toggleActions: "play none none reverse"
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out"
    });
});

// Service cards animation removed per request

// About Text & Stats (Текстът за мен и статистиката)
gsap.from(".anim-text", {
    scrollTrigger: {
        trigger: ".about-text",
        start: "top 80%",
        toggleActions: "play none none reverse"
    },
    y: 30,
    opacity: 0,
    duration: 1,
    stagger: 0.1,
    ease: "power2.out"
});

/* =========================================
   PRELOADER
   ========================================= */
const preloader = document.getElementById('preloader');
window.addEventListener('load', () => {
    if (!preloader) return;
    preloader.classList.add('preloader-hide');
    setTimeout(() => preloader.remove(), 600);
});

/* =========================================
   PORTFOLIO BUILDER (THUMBNAILS + DRIVE MODAL)
   ========================================= */
const portfolioGrid = document.getElementById('portfolioGrid');
const portfolioShowMoreBtn = document.getElementById('portfolioShowMoreBtn');
const thumbSrc = './assets/images/img1.jpg';
    const PORTFOLIO_BATCH_SIZE = 8; // Batch size for portfolio items
let visiblePortfolioCount = PORTFOLIO_BATCH_SIZE;

// Portfolio items shown on the website; the featured video is handled separately above the grid
const portfolioVideos = [
    // Inserted right under the premium featured video
    { tag: 'YouTube', video: 'https://www.youtube.com/embed/xNpI9YCT1Dw' },
    { tag: 'YouTube', video: 'https://www.youtube.com/embed/lv5nCrz63_4' },

    { tag: 'YouTube', video: 'https://www.youtube.com/embed/302jYOBd_D4' },
    { tag: 'YouTube', video: 'https://www.youtube.com/embed/7EwsnH-UUe0' },
    { tag: 'YouTube', video: 'https://www.youtube.com/embed/uByLoGvMwWk' },
    { tag: 'YouTube', video: 'https://www.youtube.com/embed/WRg4PauBsC8' },
    { tag: 'YouTube', video: 'https://www.youtube.com/embed/LMt-8_5sEx8' },
    { tag: 'YouTube', video: 'https://www.youtube.com/embed/T4KATnwsDb8' },
    { tag: 'YouTube', video: 'https://www.youtube.com/embed/l6Pht1hx0ec' },
    { tag: 'YouTube', video: 'https://www.youtube.com/embed/hOIURQeW_3o' },

    // Existing portfolio items (kept in original order)
    { tag: 'YouTube', video: 'https://www.youtube.com/embed/CnI0G0xr2YM' },
    { tag: 'YouTube', video: 'https://www.youtube.com/embed/LtnMZfiLHGc' },
    { tag: 'YouTube', video: 'https://www.youtube.com/embed/CBO5B3-1XZs' }
];

let portfolioVideoItems = portfolioVideos.filter(item => Boolean(item.video));

// Check if a YouTube video is available by attempting to load its thumbnail.
// Try several thumbnail sizes as fallbacks because not all videos provide a maxres image.
const checkYouTubeAvailable = (videoUrl, timeout = 5000) => {
    return new Promise((resolve) => {
        const id = getYouTubeVideoId(videoUrl);
        if (!id) return resolve(false);

        const candidates = [
            `https://img.youtube.com/vi/${id}/maxresdefault.jpg`,
            `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
            `https://img.youtube.com/vi/${id}/mqdefault.jpg`,
            `https://img.youtube.com/vi/${id}/default.jpg`
        ];

        let settled = false;
        const timer = setTimeout(() => {
            if (!settled) {
                settled = true;
                resolve(false);
            }
        }, timeout);

        const tryLoad = (index) => {
            if (settled || index >= candidates.length) return;
            const img = new Image();
            img.onload = () => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                resolve(true);
            };
            img.onerror = () => {
                // try next resolution
                tryLoad(index + 1);
            };
            img.src = candidates[index];
        };

        tryLoad(0);
    });
};

const filterRemovedVideos = async (items) => {
    const checks = await Promise.all(items.map(item => {
        if (!isYouTubeUrl(item.video)) return Promise.resolve(true);
        return checkYouTubeAvailable(item.video);
    }));
    const filtered = items.filter((_, idx) => checks[idx]);
    const removed = items
        .map(i => getYouTubeVideoId(i.video))
        .filter((id, idx) => id && !checks[idx]);
    if (removed.length > 0) {
        console.warn('Excluded unavailable YouTube videos:', removed.join(', '));
    }

    return filtered;
};



const getYouTubeEmbedUrl = (src = '') => {
    try {
        const url = new URL(src);
        const host = url.hostname.replace('www.', '');

        if (host === 'youtu.be') {
            const videoId = url.pathname.replace('/', '');
            return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
        }

        const embedMatch = url.pathname.match(/\/embed\/([A-Za-z0-9_-]+)/);
        if (embedMatch?.[1]) {
            return `https://www.youtube.com/embed/${embedMatch[1]}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
        }

        const videoId = url.searchParams.get('v');
        if (videoId) {
            return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
        }

        const shortsMatch = url.pathname.match(/\/shorts\/([A-Za-z0-9_-]+)/);
        if (shortsMatch?.[1]) {
            return `https://www.youtube.com/embed/${shortsMatch[1]}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
        }
    } catch (error) {
        console.warn('Invalid YouTube URL', error);
    }

    return src;
};

const getYouTubeVideoId = (src = '') => {
    try {
        const url = new URL(src);
        const host = url.hostname.replace('www.', '');

        if (host === 'youtu.be') {
            return url.pathname.replace('/', '');
        }

        const embedMatch = url.pathname.match(/\/embed\/([A-Za-z0-9_-]+)/);
        if (embedMatch?.[1]) return embedMatch[1];

        const videoId = url.searchParams.get('v');
        if (videoId) return videoId;

        const shortsMatch = url.pathname.match(/\/shorts\/([A-Za-z0-9_-]+)/);
        if (shortsMatch?.[1]) return shortsMatch[1];
    } catch (error) {
        return null;
    }

    return null;
};

const isYouTubeUrl = (src = '') => Boolean(getYouTubeVideoId(src));

const getYouTubeThumbnailUrl = (src = '') => {
    const videoId = getYouTubeVideoId(src);
    return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null;
};

const getPreviewImage = (item) => {
    if (item.image) return item.image;
    if (isYouTubeUrl(item.video)) return getYouTubeThumbnailUrl(item.video) || item.thumb || thumbSrc;
    if (item.thumb) return item.thumb;
    return thumbSrc;
};

const openModal = (videoSrc) => {
    const modal = document.getElementById('video-modal');
    const iframe = document.getElementById('modal-video');
    const modalPreloader = document.getElementById('modalPreloader');
    const modalContent = modal ? modal.querySelector('.modal-content') : null;

    if (!modal || !iframe) {
        console.error('Modal or iframe element not found');
        return;
    }

    iframe.src = '';
    iframe.style.display = 'block';

    const embedUrl = getYouTubeEmbedUrl(videoSrc);
    iframe.src = embedUrl;

    if (modalContent) {
        modalContent.style.maxWidth = 'min(960px, 95vw)';
        modalContent.style.width = 'min(960px, 95vw)';
        modalContent.style.aspectRatio = '16 / 9';
    }

    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    if (modalPreloader) {
        modalPreloader.classList.remove('show');
    }
};

const openImageModal = (imageSrc) => {
    const modal = document.getElementById('video-modal');
    const video = document.getElementById('modal-video');
    const modalPreloader = document.getElementById('modalPreloader');
    
    if (!modal || !video) {
        console.error('Modal or video element not found');
        return;
    }
    
    // Show modal
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    // Hide preloader immediately for images
    if (modalPreloader) modalPreloader.classList.remove('show');
    
    // Replace video element with image temporarily
    video.style.display = 'none';
    video.pause();
    video.src = '';
    
    // Create or get image element
    let imgElement = modal.querySelector('.modal-image');
    if (!imgElement) {
        imgElement = document.createElement('img');
        imgElement.className = 'modal-image';
        imgElement.style.cssText = 'width: 100%; height: 100%; object-fit: contain;';
        video.parentElement.appendChild(imgElement);
    }
    
    imgElement.src = imageSrc;
    imgElement.style.display = 'block';
};

const closeModal = () => {
    const modal = document.getElementById('video-modal');
    const iframe = document.getElementById('modal-video');
    const modalPreloader = document.getElementById('modalPreloader');

    if (!modal || !iframe) return;

    iframe.src = '';
    iframe.style.display = '';

    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    if (modalPreloader) modalPreloader.classList.remove('show');
};

const updateShowMoreButton = () => {
    if (!portfolioShowMoreBtn) return;
    const hasMore = visiblePortfolioCount < portfolioVideoItems.length;
    portfolioShowMoreBtn.style.display = hasMore ? 'inline-flex' : 'none';
    portfolioShowMoreBtn.textContent = typeof t === 'function' ? t('portfolioShowMore') : 'Покажи повече';
};

const preloadPortfolioVideosInOrder = () => {
    const shouldPreload = (src) => src && !isYouTubeUrl(src);
    const firstBatch = portfolioVideoItems.slice(0, PORTFOLIO_BATCH_SIZE).map(item => item.video).filter(shouldPreload);
    const secondBatch = portfolioVideoItems.slice(PORTFOLIO_BATCH_SIZE, PORTFOLIO_BATCH_SIZE * 2).map(item => item.video).filter(shouldPreload);
    const remaining = portfolioVideoItems.slice(PORTFOLIO_BATCH_SIZE * 2).map(item => item.video).filter(shouldPreload);
    const queue = [...firstBatch, ...secondBatch, ...remaining];

    const preloadNext = (index) => {
        if (index >= queue.length) return;

        const preloader = document.createElement('video');
        preloader.preload = 'metadata';
        preloader.muted = true;
        preloader.playsInline = true;

        let settled = false;
        const timeoutId = setTimeout(() => {
            if (!settled) finalize();
        }, 8000);

        const finalize = () => {
            if (settled) return;
            settled = true;
            clearTimeout(timeoutId);
            preloader.removeAttribute('src');
            preloader.load();
            setTimeout(() => preloadNext(index + 1), 0);
        };

        preloader.addEventListener('loadedmetadata', finalize, { once: true });
        preloader.addEventListener('canplay', finalize, { once: true });
        preloader.addEventListener('error', finalize, { once: true });

        preloader.src = queue[index];
        preloader.load();
    };

    preloadNext(0);
};

const buildPortfolio = () => {
    if (!portfolioGrid) return;
    portfolioGrid.innerHTML = '';

    const itemsToShow = portfolioVideoItems.slice(0, visiblePortfolioCount);

    itemsToShow.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'portfolio-card';
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.dataset.video = item.video;

        const phoneFrame = document.createElement('div');
        phoneFrame.className = 'phone-frame';

        const mediaWrapper = document.createElement('div');
        mediaWrapper.className = 'media-wrapper';

        const img = document.createElement('img');
        img.src = getPreviewImage(item);
        img.alt = item.tag ? `${item.tag} preview` : 'Portfolio preview';
        img.loading = 'lazy';
        img.onerror = () => {
            img.onerror = null;
            img.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="711"%3E%3Crect width="400" height="711" fill="%23ececec"/%3E%3Ctext x="200" y="360" font-family="Arial,Helvetica,sans-serif" font-size="32" fill="%23666" text-anchor="middle"%3EВидео%3C/text%3E%3C/svg%3E';
        };

        const overlay = document.createElement('div');
        overlay.className = 'portfolio-overlay';
        const playIcon = document.createElement('span');
        playIcon.className = 'play-icon';
        
        if (item.image) {
            // Search icon for image-only items
            playIcon.innerHTML = '&#128269;'; // 🔍 search icon
        } else {
            // Play icon for video items
            playIcon.textContent = '\u25B6';
        }
        overlay.appendChild(playIcon);

        const open = () => {
            const videoSrc = card.dataset.video;
            if (videoSrc) {
                openModal(videoSrc);
            }
        };
        card.addEventListener('click', open);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                open();
            }
        });

        mediaWrapper.appendChild(img);
        mediaWrapper.appendChild(overlay);
        phoneFrame.appendChild(mediaWrapper);
        card.appendChild(phoneFrame);

        portfolioGrid.appendChild(card);
    });

    updateShowMoreButton();
};

// (moved: call after lazy loader is defined)

/* =========================================
   LAZY LOADING (IntersectionObserver)
   ========================================= */
const observeMediaLazy = (el) => {
    if (!('IntersectionObserver' in window)) {
        if (!el.src && el.dataset.src) {
            el.src = el.dataset.src;
            if (el.tagName === 'VIDEO') {
                el.preload = 'metadata';
                el.load();
            }
        }
        return;
    }

    const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (!el.src && el.dataset.src) {
                    el.src = el.dataset.src;
                    if (el.tagName === 'VIDEO') {
                        el.preload = 'metadata';
                        el.load();
                    }
                }
                obs.unobserve(entry.target);
            }
        });
    }, { root: null, rootMargin: '200px', threshold: 0.15 });

    io.observe(el);
};

// Set up lazy loading for carousel videos
document.addEventListener('DOMContentLoaded', async () => {
    // Filter out removed/unavailable YouTube videos before rendering
    try {
        portfolioVideoItems = await filterRemovedVideos(portfolioVideoItems);
    } catch (err) {
        console.warn('Error while filtering removed videos', err);
    }

    // Build portfolio after lazy helper exists
    buildPortfolio();

    if (portfolioShowMoreBtn) {
        portfolioShowMoreBtn.addEventListener('click', () => {
            visiblePortfolioCount += PORTFOLIO_BATCH_SIZE;
            buildPortfolio();
        });
    }

    // Preload videos sequentially in the background: first 8, then the next set.
    preloadPortfolioVideosInOrder();

    // Populate header carousel previews with unique videos only (no wrap/duplicates)
    const carouselFaces = document.querySelectorAll('.carousel-face');
    const itemPool = portfolioVideoItems.slice(0, carouselFaces.length);

    carouselFaces.forEach((face, index) => {
        const img = face.querySelector('img');
        if (!img) return;

        const item = itemPool[index] || null;
        if (!item) {
            face.style.display = 'none';
            return;
        }

        face.style.display = '';
        img.src = getPreviewImage(item);
        img.alt = item.tag ? `${item.tag} preview` : 'Portfolio image';
        img.loading = 'lazy';
        img.onerror = () => {
            img.onerror = null;
            img.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="711"%3E%3Crect width="400" height="711" fill="%23ececec"/%3E%3Ctext x="200" y="360" font-family="Arial,Helvetica,sans-serif" font-size="32" fill="%23666" text-anchor="middle"%3EВидео%3C/text%3E%3C/svg%3E';
        };

        face.style.cursor = 'pointer';
        face.addEventListener('click', () => {
            if (item.video) {
                openModal(item.video, item.landscape);
            }
        });
    });

    // Observe carousel videos lazily
    const carouselMedia = document.querySelectorAll('.carousel-face img, .carousel-face video');
    carouselMedia.forEach(el => {
        if (el.tagName === 'VIDEO') el.preload = 'none';
        observeMediaLazy(el);
    });

    // Set up modal event listeners
    const modal = document.getElementById('video-modal');
    const closeBtn = document.querySelector('.close-modal');

    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Close button clicked');
            closeModal();
        });
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                console.log('Modal background clicked');
                closeModal();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
            console.log('Escape key pressed');
            closeModal();
        }
    });

    const featuredPreviewCard = document.querySelector('.featured-preview-card');
    if (featuredPreviewCard) {
        featuredPreviewCard.addEventListener('click', () => {
            const videoSrc = featuredPreviewCard.dataset.videoSrc;
            if (videoSrc) openModal(videoSrc);
        });
    }
});

// --- Modal Logic (Модален прозорец за снимките) ---
/*
const modal = document.getElementById("media-modal");
const modalImg = document.getElementById("modal-img");
const closeBtn = document.querySelector(".close-modal");
const carouselFaces = document.querySelectorAll(".carousel-face");

// Отваряне на модала при клик върху елемент от въртележката
carouselFaces.forEach(face => {
    face.addEventListener("click", function() {
        // Намираме изображението вътре в елемента
        const img = this.querySelector("img");
        
        if (img) {
            modal.style.display = "flex";
            // Добавяме малка анимация при отваряне
            gsap.fromTo(modalImg, 
                { scale: 0.8, opacity: 0 },
                { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.7)" }
            );
            modalImg.src = img.src;
        }
    });
});

// Функция за затваряне
function closeModal() {
    gsap.to(modalImg, {
        scale: 0.8, 
        opacity: 0, 
        duration: 0.2, 
        onComplete: () => {
            modal.style.display = "none";
        }
    });
}

closeBtn.addEventListener("click", closeModal);

// Затваряне при клик извън снимката
window.addEventListener("click", function(event) {
    if (event.target == modal) {
        closeModal();
    }
});

// Close on Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === "Escape" && modal.style.display === "flex") {
        closeModal();
    }
});
*/