/* ==========================================================================
   Suman Srivastava — Handmade Art Gallery Application
   Pure vanilla ES6+, zero external runtime dependencies.
   Supports Netlify Forms + graceful static fallback (GitHub Pages / local).
   ========================================================================== */

(function () {
  'use strict';

  const data = window.GALLERY_DATA;
  if (!data || !data.artist || !Array.isArray(data.paintings) || !Array.isArray(data.mediums)) {
    const grid = document.getElementById('gallery-grid');
    if (grid) {
      grid.hidden = false;
      grid.textContent = 'Gallery catalogue data is currently unavailable. Please refresh the page.';
    }
    return;
  }

  const artist = data.artist;
  const mediums = data.mediums;
  const paintings = data.paintings;
  const mediumMap = new Map(mediums.map((m) => [m.id, m]));
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getItemsPerSlide() {
    const w = window.innerWidth;
    if (w >= 1024) return 3;
    if (w >= 640) return 2;
    return 1;
  }

  // Application State
  const state = {
    activeFilter: 'all',
    viewMode: 'slide',
    visiblePaintings: paintings.slice(),
    perSlide: getItemsPerSlide(),
    currentSlide: 0,
    totalSlides: 1,
    filterSwitchTimer: null,
    lightboxOpen: false,
    lightboxCloseTimer: null,
    lightboxIndex: 0,
    zoomed: false,
    lastFocusedElement: null,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    scrollStartX: 0,
    scrollStartY: 0,
    toastTimer: null,
    revealObserver: null
  };

  // Cached DOM references
  const els = {
    header: document.getElementById('site-header'),
    headerName: document.getElementById('header-artist-name'),
    scrollProgress: document.getElementById('scroll-progress'),
    navInstagramLink: document.getElementById('nav-instagram-link'),
    mobileInstagramLink: document.getElementById('mobile-instagram-link'),
    menuToggle: document.getElementById('menu-toggle'),
    mobileNav: document.getElementById('mobile-nav'),

    heroEyebrow: document.getElementById('hero-eyebrow'),
    heroIntro: document.getElementById('hero-intro'),
    factMediums: document.getElementById('fact-mediums'),
    factAge: document.getElementById('fact-age'),
    factWorks: document.getElementById('fact-works'),
    heroFrameFigure: document.getElementById('hero-frame-figure'),
    heroTrigger: document.getElementById('hero-artwork-trigger'),
    heroMediaBox: document.getElementById('hero-media-box'),
    heroImage: document.getElementById('hero-image'),
    heroPlaqueCat: document.getElementById('hero-plaque-cat'),
    heroPlaqueTitle: document.getElementById('hero-plaque-title'),
    heroPlaqueMeta: document.getElementById('hero-plaque-meta'),

    filterBar: document.getElementById('filter-bar'),
    viewSlideBtn: document.getElementById('view-slide-btn'),
    viewGridBtn: document.getElementById('view-grid-btn'),
    filterStatus: document.getElementById('filter-status'),
    sampleNotice: document.getElementById('sample-notice'),

    showcaseShell: document.getElementById('showcase-shell'),
    showcaseViewport: document.getElementById('showcase-viewport'),
    showcaseTrack: document.getElementById('showcase-track'),
    showcaseControls: document.getElementById('showcase-controls'),
    showcaseProgressBar: document.getElementById('showcase-progress-bar'),
    showcasePrevBtn: document.getElementById('showcase-prev-btn'),
    showcaseNextBtn: document.getElementById('showcase-next-btn'),
    showcaseReadout: document.getElementById('showcase-readout'),
    showcaseDots: document.getElementById('showcase-dots'),

    galleryGrid: document.getElementById('gallery-grid'),
    galleryEmpty: document.getElementById('gallery-empty'),

    mediumsGrid: document.getElementById('mediums-grid'),

    storyMediaBox: document.getElementById('story-media-box'),
    studioImage: document.getElementById('studio-image'),
    storyLead: document.getElementById('story-lead'),
    storyQuote: document.getElementById('story-quote'),
    storyParagraphs: document.getElementById('story-paragraphs'),
    storyInstagramWrap: document.getElementById('story-instagram-wrap'),
    storyInstagramLink: document.getElementById('story-instagram-link'),
    storyInstagramText: document.getElementById('story-instagram-text'),
    chaptersGrid: document.getElementById('chapters-grid'),

    inquireLocation: document.getElementById('inquire-location'),
    inquireEmailWrap: document.getElementById('inquire-email-wrap'),
    inquireEmailLink: document.getElementById('inquire-email-link'),
    inquireInstagramWrap: document.getElementById('inquire-instagram-wrap'),
    inquireInstagramLink: document.getElementById('inquire-instagram-link'),
    inquireStaticNote: document.getElementById('inquire-static-note'),
    inquireStaticHandle: document.getElementById('inquire-static-handle'),

    inquiryForm: document.getElementById('inquiry-form'),
    inquiryArtwork: document.getElementById('inquiry-artwork'),
    inquiryName: document.getElementById('inquiry-name'),
    inquiryEmail: document.getElementById('inquiry-email'),
    inquiryMessage: document.getElementById('inquiry-message'),
    inquirySubmitBtn: document.getElementById('inquiry-submit-btn'),
    errorName: document.getElementById('error-name'),
    errorEmail: document.getElementById('error-email'),
    errorMessage: document.getElementById('error-message'),
    inquiryConfirmation: document.getElementById('inquiry-confirmation'),
    confirmationTitle: document.getElementById('confirmation-title'),
    confirmationSub: document.getElementById('confirmation-sub'),
    notePreview: document.getElementById('note-preview'),
    copyNoteBtn: document.getElementById('copy-note-btn'),
    instagramNoteBtn: document.getElementById('instagram-note-btn'),
    mailtoNoteBtn: document.getElementById('mailto-note-btn'),
    newNoteBtn: document.getElementById('new-note-btn'),

    footerInstagramLink: document.getElementById('footer-instagram-link'),

    lightbox: document.getElementById('lightbox'),
    lightboxBackdrop: document.getElementById('lightbox-backdrop'),
    lightboxCatTop: document.getElementById('lightbox-cat-top'),
    lightboxCounter: document.getElementById('lightbox-counter'),
    lightboxZoomBtn: document.getElementById('lightbox-zoom-btn'),
    lightboxZoomLabel: document.getElementById('lightbox-zoom-label'),
    zoomIconPlus: document.getElementById('zoom-icon-plus'),
    lightboxCopyBtn: document.getElementById('lightbox-copy-btn'),
    lightboxCopyLabel: document.getElementById('lightbox-copy-label'),
    lightboxCloseBtn: document.getElementById('lightbox-close-btn'),
    lightboxPrevBtn: document.getElementById('lightbox-prev-btn'),
    lightboxNextBtn: document.getElementById('lightbox-next-btn'),
    lightboxViewport: document.getElementById('lightbox-viewport'),
    lightboxFrameInner: document.getElementById('lightbox-frame-inner'),
    lightboxImage: document.getElementById('lightbox-image'),
    lightboxCatalog: document.getElementById('lightbox-catalog'),
    lightboxMediumDot: document.getElementById('lightbox-medium-dot'),
    lightboxMediumName: document.getElementById('lightbox-medium-name'),
    lightboxTitle: document.getElementById('lightbox-title'),
    lightboxMediumLabel: document.getElementById('lightbox-medium-label'),
    lightboxYear: document.getElementById('lightbox-year'),
    lightboxDimensions: document.getElementById('lightbox-dimensions'),
    lightboxStatus: document.getElementById('lightbox-status'),
    lightboxStory: document.getElementById('lightbox-story'),
    lightboxPlaceholderNote: document.getElementById('lightbox-placeholder-note'),
    lightboxInquireBtn: document.getElementById('lightbox-inquire-btn'),

    toast: document.getElementById('toast')
  };

  /* --------------------------------------------------------------------------
     Utilities
     -------------------------------------------------------------------------- */
  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function pad2(num) {
    return String(num).padStart(2, '0');
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 2600);
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        // Fallback below for restricted or file:// contexts
      }
    }

    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      ta.style.pointerEvents = 'none';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  function bindImageFallback(img, box) {
    if (!img || !box) return;
    img.addEventListener('error', () => {
      box.classList.add('is-error');
    });
    img.addEventListener('load', () => {
      box.classList.remove('is-error');
    });
  }

  function getMediumName(mediumId) {
    const m = mediumMap.get(mediumId);
    return m ? m.shortName || m.name : mediumId;
  }

  function getMediumAccent(mediumId) {
    const m = mediumMap.get(mediumId);
    return m && m.accent ? m.accent : '#A45334';
  }

  function countByMedium(mediumId) {
    if (mediumId === 'all') return paintings.length;
    return paintings.filter((p) => p.medium === mediumId).length;
  }

  function findPaintingById(id) {
    return paintings.find((p) => p.id === id) || null;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function getCleanInstagramHandle() {
    const raw = typeof artist.instagramHandle === 'string' ? artist.instagramHandle.trim() : '';
    if (!raw) return '';
    return raw
      .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
      .split(/[?#]/)[0]
      .replace(/\/+$/g, '')
      .replace(/^@+/, '')
      .trim();
  }

  function normalizeInstagramUrl(handle) {
    if (!handle) return '';
    const cleaned = String(handle)
      .trim()
      .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
      .split(/[?#]/)[0]
      .replace(/\/+$/g, '')
      .replace(/^@+/, '')
      .trim();
    if (!cleaned) return '';
    return 'https://www.instagram.com/' + encodeURIComponent(cleaned) + '/';
  }

  /* --------------------------------------------------------------------------
     Instagram Integration Everywhere (Header, Mobile, Story, Inquire, Footer)
     -------------------------------------------------------------------------- */
  function hydrateInstagramLinks() {
    const cleaned = getCleanInstagramHandle();
    const url = normalizeInstagramUrl(cleaned);
    const displayHandle = cleaned ? '@' + cleaned : '';

    // 1. Desktop header icon
    if (els.navInstagramLink) {
      if (url) {
        els.navInstagramLink.href = url;
        els.navInstagramLink.setAttribute('aria-label', 'Instagram ' + displayHandle);
        els.navInstagramLink.title = 'Instagram ' + displayHandle;
        els.navInstagramLink.hidden = false;
      } else {
        els.navInstagramLink.hidden = true;
      }
    }

    // 2. Mobile drawer link
    if (els.mobileInstagramLink) {
      if (url) {
        els.mobileInstagramLink.href = url;
        els.mobileInstagramLink.textContent = 'Instagram · ' + displayHandle;
        els.mobileInstagramLink.hidden = false;
      } else {
        els.mobileInstagramLink.hidden = true;
      }
    }

    // 3. Her Story link
    if (els.storyInstagramWrap && els.storyInstagramLink && els.storyInstagramText) {
      if (url) {
        els.storyInstagramLink.href = url;
        els.storyInstagramText.textContent = "Follow Suman's studio on Instagram " + displayHandle;
        els.storyInstagramWrap.hidden = false;
      } else {
        els.storyInstagramWrap.hidden = true;
      }
    }

    // 4. Inquire aside row
    if (els.inquireInstagramWrap && els.inquireInstagramLink) {
      if (url) {
        els.inquireInstagramLink.href = url;
        els.inquireInstagramLink.textContent = displayHandle;
        els.inquireInstagramWrap.hidden = false;
      } else {
        els.inquireInstagramWrap.hidden = true;
      }
    }

    if (els.inquireStaticHandle) {
      if (displayHandle) {
        els.inquireStaticHandle.textContent = displayHandle;
      } else if (els.inquireStaticNote) {
        els.inquireStaticNote.textContent =
          'Send your inquiry directly through this form—no trackers or accounts required. You can also copy your formatted note after submitting.';
      }
    }

    // 5. Confirmation button
    if (els.instagramNoteBtn) {
      if (url) {
        els.instagramNoteBtn.href = url;
        els.instagramNoteBtn.textContent = 'Message ' + displayHandle;
        els.instagramNoteBtn.hidden = false;
      } else {
        els.instagramNoteBtn.hidden = true;
      }
    }

    // 6. Footer link
    if (els.footerInstagramLink) {
      if (url) {
        els.footerInstagramLink.href = url;
        els.footerInstagramLink.textContent = 'Instagram ' + displayHandle;
        els.footerInstagramLink.hidden = false;
      } else {
        els.footerInstagramLink.hidden = true;
      }
    }
  }

  /* --------------------------------------------------------------------------
     Scroll Progress Hairline & Scroll-Triggered Reveals
     -------------------------------------------------------------------------- */
  function initScrollProgress() {
    if (!els.scrollProgress || prefersReducedMotion) return;
    let ticking = false;

    const update = () => {
      ticking = false;
      const doc = document.documentElement;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      els.scrollProgress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    };

    const onScrollOrResize = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    update();
  }

  function revealElement(el) {
    if (!el) return;
    el.classList.add('is-revealed');
    if (state.revealObserver) {
      state.revealObserver.unobserve(el);
    }
  }

  function registerRevealTargets(root) {
    const scope = root || document;
    const targets = scope.querySelectorAll('[data-reveal]:not(.is-revealed)');
    if (targets.length === 0) return;

    if (!document.documentElement.classList.contains('reveal-ready')) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const vh = window.innerHeight || 800;
    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        revealElement(el);
      } else if (state.revealObserver) {
        state.revealObserver.observe(el);
      } else {
        revealElement(el);
      }
    });
  }

  function initScrollReveals() {
    const canObserve = 'IntersectionObserver' in window && !prefersReducedMotion;
    if (!canObserve) return;

    document.documentElement.classList.add('reveal-ready');

    state.revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealElement(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -36px 0px'
      }
    );

    registerRevealTargets(document);

    // 1600ms safety fallback so nothing can ever stay hidden at opacity: 0
    window.setTimeout(() => {
      document.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) => {
        revealElement(el);
      });
    }, 1600);
  }

  /* --------------------------------------------------------------------------
     Subtle Desktop Hero Tilt / Parallax (Fine Pointer Only)
     -------------------------------------------------------------------------- */
  function initHeroTilt() {
    if (!els.heroFrameFigure || prefersReducedMotion) return;
    if (typeof window.matchMedia !== 'function') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    let rafId = null;
    let targetX = 0;
    let targetY = 0;

    const apply = () => {
      rafId = null;
      els.heroFrameFigure.style.transform =
        'perspective(1200px) rotateX(' + targetX.toFixed(2) + 'deg) rotateY(' + targetY.toFixed(2) + 'deg)';
    };

    els.heroFrameFigure.addEventListener('pointermove', (e) => {
      const rect = els.heroFrameFigure.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const maxDeg = 2.5;
      targetY = nx * maxDeg * 2;
      targetX = -ny * maxDeg * 2;
      els.heroFrameFigure.classList.add('is-tilting');
      if (!rafId) rafId = window.requestAnimationFrame(apply);
    });

    els.heroFrameFigure.addEventListener('pointerleave', () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      els.heroFrameFigure.classList.remove('is-tilting');
      els.heroFrameFigure.style.transform = '';
    });
  }

  /* --------------------------------------------------------------------------
     Header & Mobile Menu
     -------------------------------------------------------------------------- */
  function initHeader() {
    if (els.headerName && artist.name) {
      els.headerName.textContent = artist.name;
    }

    const onScroll = () => {
      if (!els.header) return;
      els.header.classList.toggle('is-scrolled', window.scrollY > 18);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (els.menuToggle && els.mobileNav) {
      const setOpen = (open) => {
        els.menuToggle.setAttribute('aria-expanded', String(open));
        els.menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
        els.mobileNav.hidden = !open;
      };

      els.menuToggle.addEventListener('click', () => {
        const isOpen = els.menuToggle.getAttribute('aria-expanded') === 'true';
        setOpen(!isOpen);
      });

      els.mobileNav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setOpen(false));
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && els.menuToggle.getAttribute('aria-expanded') === 'true') {
          setOpen(false);
          els.menuToggle.focus();
        }
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && els.menuToggle.getAttribute('aria-expanded') === 'true') {
          setOpen(false);
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
     Hero Hydration
     -------------------------------------------------------------------------- */
  function renderHero() {
    const heroArtwork = findPaintingById(artist.heroArtworkId) || paintings[0];

    if (els.heroEyebrow) {
      const agePart = artist.age ? 'Age ' + artist.age : '';
      const tagline = artist.tagline || 'Returning to the canvas after retirement';
      els.heroEyebrow.textContent = agePart ? tagline + ' · ' + agePart : tagline;
    }

    if (els.heroIntro && artist.subtitle) {
      els.heroIntro.textContent =
        artist.subtitle + ' by ' + artist.name + '—returning to a lifelong love of drawing and painting in the unhurried light of retirement.';
    }

    if (els.factMediums) {
      els.factMediums.textContent = mediums.length + (mediums.length === 1 ? ' Discipline' : ' Disciplines');
    }
    if (els.factAge && artist.age) {
      els.factAge.textContent = 'Age ' + artist.age;
    }
    if (els.factWorks) {
      els.factWorks.textContent = paintings.length + (paintings.length === 1 ? ' Original' : ' Originals');
    }

    if (heroArtwork && els.heroImage) {
      bindImageFallback(els.heroImage, els.heroMediaBox);
      els.heroImage.src = heroArtwork.image;
      els.heroImage.alt = heroArtwork.title + ' — ' + heroArtwork.mediumLabel + ' by ' + artist.name;
      els.heroPlaqueCat.textContent = 'CAT. ' + heroArtwork.catalogNumber;
      els.heroPlaqueTitle.textContent = heroArtwork.title;
      els.heroPlaqueMeta.textContent = heroArtwork.mediumLabel;

      els.heroTrigger.setAttribute('aria-label', 'Inspect ' + heroArtwork.title + ' in exhibition viewer');
      els.heroTrigger.addEventListener('click', () => {
        openLightboxById(heroArtwork.id, els.heroTrigger);
      });
    }
  }

  /* --------------------------------------------------------------------------
     Shared Artwork Card Builder
     -------------------------------------------------------------------------- */
  function buildArtworkCard(painting, eager) {
    const orientationClass =
      painting.orientation === 'landscape'
        ? 'is-landscape'
        : painting.orientation === 'square'
        ? 'is-square'
        : 'is-portrait';

    const card = createEl('article', 'art-card ' + orientationClass);
    card.dataset.id = painting.id;
    card.dataset.medium = painting.medium;

    const trigger = createEl('button', 'art-card-trigger');
    trigger.type = 'button';
    trigger.setAttribute(
      'aria-label',
      'View ' + painting.title + ', ' + painting.mediumLabel + (painting.dimensions ? ', ' + painting.dimensions : '')
    );

    const mat = createEl('div', 'museum-mat art-card-mat');
    const bevel = createEl('div', 'museum-bevel');
    const mediaBox = createEl('div', 'artwork-media-box art-card-media');

    const img = document.createElement('img');
    img.src = painting.image;
    img.alt = painting.title + ' — ' + painting.mediumLabel + ' by ' + artist.name;
    img.loading = eager ? 'eager' : 'lazy';
    img.decoding = 'async';
    bindImageFallback(img, mediaBox);

    mediaBox.appendChild(img);
    bevel.appendChild(mediaBox);
    mat.appendChild(bevel);
    trigger.appendChild(mat);

    const label = createEl('div', 'wall-label');
    const labelTop = createEl('div', 'wall-label-top');
    labelTop.appendChild(createEl('span', 'art-cat', 'CAT. ' + painting.catalogNumber));
    if (painting.status) {
      labelTop.appendChild(createEl('span', 'art-status', painting.status));
    }

    const title = createEl('h3', 'art-title', painting.title);

    const metaRow = createEl('div', 'art-meta-row');
    metaRow.appendChild(createEl('span', null, painting.mediumLabel));
    if (painting.dimensions) {
      metaRow.appendChild(createEl('span', 'art-meta-sep', '·'));
      metaRow.appendChild(createEl('span', null, painting.dimensions));
    }

    label.appendChild(labelTop);
    label.appendChild(title);
    label.appendChild(metaRow);
    trigger.appendChild(label);

    trigger.addEventListener('click', () => {
      openLightboxById(painting.id, trigger);
    });

    card.appendChild(trigger);
    return card;
  }

  /* --------------------------------------------------------------------------
     Filter Bar, View Toggle, Slide Showcase & Grid Wall
     -------------------------------------------------------------------------- */
  function renderFilters() {
    if (!els.filterBar) return;
    els.filterBar.textContent = '';

    const options = [{ id: 'all', label: 'All Works', accent: null }].concat(
      mediums.map((m) => ({
        id: m.id,
        label: m.name,
        accent: m.accent
      }))
    );

    options.forEach((opt) => {
      const btn = createEl('button', 'filter-btn');
      btn.type = 'button';
      btn.dataset.filter = opt.id;
      const isActive = state.activeFilter === opt.id;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));

      if (opt.accent) {
        const dot = createEl('span', 'filter-dot');
        dot.style.backgroundColor = opt.accent;
        dot.setAttribute('aria-hidden', 'true');
        btn.appendChild(dot);
      }

      btn.appendChild(createEl('span', null, opt.label));
      btn.appendChild(createEl('span', 'filter-count', '(' + countByMedium(opt.id) + ')'));

      btn.addEventListener('click', () => applyFilter(opt.id));
      els.filterBar.appendChild(btn);
    });
  }

  function renderSampleNotice() {
    if (!els.sampleNotice) return;
    els.sampleNotice.hidden = artist.isPlaceholderCollection !== true;
  }

  function prefetchNearbySlides(slideIdx) {
    if (!els.showcaseTrack) return;
    const slides = els.showcaseTrack.children;
    for (let i = Math.max(0, slideIdx - 1); i <= Math.min(slides.length - 1, slideIdx + 1); i++) {
      slides[i].querySelectorAll('img').forEach((img) => {
        if (img.loading === 'lazy') {
          img.loading = 'eager';
        }
      });
    }
  }

  function updateShowcaseUI(instant) {
    if (!els.showcaseTrack) return;

    const totalWorks = state.visiblePaintings.length;
    const totalSlides = state.totalSlides;
    state.currentSlide = Math.max(0, Math.min(state.currentSlide, Math.max(0, totalSlides - 1)));

    if (instant) {
      els.showcaseTrack.classList.add('is-dragging');
    }

    els.showcaseTrack.style.transform = 'translate3d(' + -state.currentSlide * 100 + '%, 0, 0)';

    if (instant) {
      // Force reflow so transform jumps cleanly without flash
      void els.showcaseTrack.offsetWidth;
      els.showcaseTrack.classList.remove('is-dragging');
    }

    // Manage accessibility & focusability of offscreen slides
    Array.from(els.showcaseTrack.children).forEach((slideEl, idx) => {
      const isCurrent = idx === state.currentSlide;
      slideEl.setAttribute('aria-hidden', String(!isCurrent));
      slideEl.querySelectorAll('.art-card-trigger').forEach((btn) => {
        btn.tabIndex = isCurrent ? 0 : -1;
      });
    });

    // Update Prev / Next
    if (els.showcasePrevBtn) {
      els.showcasePrevBtn.disabled = state.currentSlide <= 0;
    }
    if (els.showcaseNextBtn) {
      els.showcaseNextBtn.disabled = state.currentSlide >= totalSlides - 1;
    }

    // Update Controls Visibility & Readout
    if (els.showcaseControls) {
      els.showcaseControls.classList.toggle('is-single-slide', totalSlides <= 1);
    }

    if (els.showcaseReadout) {
      if (totalWorks === 0) {
        els.showcaseReadout.textContent = '';
      } else if (totalWorks === 1) {
        els.showcaseReadout.textContent = 'Showing 1 work';
      } else if (totalSlides === 1) {
        els.showcaseReadout.textContent = 'Showing ' + totalWorks + ' works';
      } else {
        const start = state.currentSlide * state.perSlide + 1;
        const end = Math.min(totalWorks, start + state.perSlide - 1);
        const noun = start === end ? 'Work' : 'Works';
        const rangeText = start === end ? String(start) : start + '–' + end;
        els.showcaseReadout.textContent =
          'Slide ' +
          pad2(state.currentSlide + 1) +
          ' / ' +
          pad2(totalSlides) +
          ' · ' +
          noun +
          ' ' +
          rangeText +
          ' of ' +
          totalWorks;
      }
    }

    // Progress hairline
    if (els.showcaseProgressBar && totalSlides > 0) {
      const progress = (state.currentSlide + 1) / totalSlides;
      els.showcaseProgressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    }

    // Active dot
    if (els.showcaseDots) {
      let activeDot = null;
      Array.from(els.showcaseDots.children).forEach((dot, idx) => {
        const isCurrent = idx === state.currentSlide;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-selected', String(isCurrent));
        if (isCurrent) {
          dot.setAttribute('aria-current', 'true');
          activeDot = dot;
        } else {
          dot.removeAttribute('aria-current');
        }
      });

      const syncDotsScrollable = () => {
        if (!els.showcaseDots || els.showcaseDots.clientWidth === 0) return;
        const overflows = els.showcaseDots.scrollWidth > els.showcaseDots.clientWidth + 2;
        els.showcaseDots.classList.toggle('is-scrollable', overflows);
        if (activeDot && overflows) {
          const targetScroll = activeDot.offsetLeft - els.showcaseDots.clientWidth / 2 + activeDot.offsetWidth / 2;
          els.showcaseDots.scrollTo({ left: Math.max(0, targetScroll), behavior: instant ? 'auto' : 'smooth' });
        }
      };

      syncDotsScrollable();
    }

    prefetchNearbySlides(state.currentSlide);
  }

  function goToSlide(index, instant) {
    const clamped = Math.max(0, Math.min(index, Math.max(0, state.totalSlides - 1)));
    state.currentSlide = clamped;
    updateShowcaseUI(instant);
  }

  function renderShowcase(preserveSlideIndex) {
    if (!els.showcaseTrack || !els.showcaseDots) return;
    els.showcaseTrack.textContent = '';
    els.showcaseDots.textContent = '';

    const list = state.visiblePaintings;
    const perSlide = state.perSlide;
    const totalSlides = Math.max(1, Math.ceil(list.length / perSlide));
    state.totalSlides = totalSlides;

    if (!preserveSlideIndex) {
      state.currentSlide = 0;
    } else {
      state.currentSlide = Math.max(0, Math.min(state.currentSlide, totalSlides - 1));
    }

    if (list.length === 0) {
      if (els.showcaseControls) els.showcaseControls.hidden = true;
      return;
    }

    if (els.showcaseControls) els.showcaseControls.hidden = false;

    for (let s = 0; s < totalSlides; s++) {
      const slice = list.slice(s * perSlide, s * perSlide + perSlide);
      const slideEl = createEl('div', 'showcase-slide');
      slideEl.setAttribute('role', 'group');
      slideEl.setAttribute('aria-roledescription', 'slide');
      slideEl.setAttribute('aria-label', 'Slide ' + (s + 1) + ' of ' + totalSlides);

      if (slice.length === 1 && perSlide > 1) {
        slideEl.classList.add('is-single');
      } else if (slice.length === 2 && perSlide === 3) {
        slideEl.classList.add('is-pair');
      }

      // Eagerly load Slide 1 and Slide 2 so initial render and first slide step feel instant
      const eagerSlide = s === state.currentSlide || s === state.currentSlide + 1 || s === 0 || s === 1;
      slice.forEach((painting) => {
        slideEl.appendChild(buildArtworkCard(painting, eagerSlide));
      });

      els.showcaseTrack.appendChild(slideEl);
    }

    // Build slide indicator pills
    els.showcaseDots.classList.toggle('is-scrollable', totalSlides > 14);
    for (let s = 0; s < totalSlides; s++) {
      const dot = createEl('button', 'showcase-dot');
      dot.type = 'button';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', 'Go to slide ' + (s + 1) + ' of ' + totalSlides);
      dot.addEventListener('click', () => goToSlide(s, false));
      els.showcaseDots.appendChild(dot);
    }

    updateShowcaseUI(true);
  }

  function renderGridWall() {
    if (!els.galleryGrid) return;
    els.galleryGrid.textContent = '';

    state.visiblePaintings.forEach((painting, index) => {
      els.galleryGrid.appendChild(buildArtworkCard(painting, index < 6));
    });
  }

  function renderCollection(preserveSlideIndex) {
    const filtered =
      state.activeFilter === 'all'
        ? paintings.slice()
        : paintings.filter((p) => p.medium === state.activeFilter);

    state.visiblePaintings = filtered;

    const isEmpty = filtered.length === 0;
    if (els.galleryEmpty) els.galleryEmpty.hidden = !isEmpty;

    renderShowcase(preserveSlideIndex);
    renderGridWall();

    syncViewModeVisibility();
  }

  function syncViewModeVisibility() {
    const isEmpty = state.visiblePaintings.length === 0;
    const isSlide = state.viewMode === 'slide';

    if (els.showcaseShell) els.showcaseShell.hidden = isEmpty || !isSlide;
    if (els.galleryGrid) els.galleryGrid.hidden = isEmpty || isSlide;

    if (els.viewSlideBtn) {
      els.viewSlideBtn.classList.toggle('is-active', isSlide);
      els.viewSlideBtn.setAttribute('aria-pressed', String(isSlide));
    }
    if (els.viewGridBtn) {
      els.viewGridBtn.classList.toggle('is-active', !isSlide);
      els.viewGridBtn.setAttribute('aria-pressed', String(!isSlide));
    }
  }

  function setViewMode(mode) {
    if (mode !== 'slide' && mode !== 'grid') return;
    if (state.viewMode === mode) return;
    state.viewMode = mode;
    syncViewModeVisibility();
    if (mode === 'slide') {
      updateShowcaseUI(true);
    }
  }

  function applyFilter(filterId, shouldScroll) {
    state.activeFilter = filterId;

    if (els.filterBar) {
      els.filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
        const active = btn.dataset.filter === filterId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    const doRender = () => {
      renderCollection(false);
      if (els.showcaseShell) {
        els.showcaseShell.classList.remove('is-switching');
      }
      if (els.filterStatus) {
        const label = filterId === 'all' ? 'all mediums' : getMediumName(filterId);
        els.filterStatus.textContent =
          'Showing ' + state.visiblePaintings.length + ' artworks in ' + label + '.';
      }
    };

    window.clearTimeout(state.filterSwitchTimer);

    if (state.viewMode === 'slide' && els.showcaseShell && !prefersReducedMotion) {
      els.showcaseShell.classList.add('is-switching');
      state.filterSwitchTimer = window.setTimeout(doRender, 190);
    } else {
      doRender();
    }

    if (shouldScroll) {
      const section = document.getElementById('collection');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function initShowcaseInteractions() {
    if (els.viewSlideBtn) {
      els.viewSlideBtn.addEventListener('click', () => setViewMode('slide'));
    }
    if (els.viewGridBtn) {
      els.viewGridBtn.addEventListener('click', () => setViewMode('grid'));
    }

    if (els.showcasePrevBtn) {
      els.showcasePrevBtn.addEventListener('click', () => goToSlide(state.currentSlide - 1, false));
    }
    if (els.showcaseNextBtn) {
      els.showcaseNextBtn.addEventListener('click', () => goToSlide(state.currentSlide + 1, false));
    }

    // Keyboard arrow navigation when focus is inside .showcase-shell
    if (els.showcaseShell) {
      els.showcaseShell.addEventListener('keydown', (e) => {
        if (state.viewMode !== 'slide' || state.lightboxOpen) return;
        const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goToSlide(state.currentSlide - 1, false);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goToSlide(state.currentSlide + 1, false);
        }
      });
    }

    // Pointer / touch horizontal swipe (> 48px threshold, cancels card click on drag)
    if (els.showcaseViewport && els.showcaseTrack) {
      let activePointerId = null;
      let startX = 0;
      let startY = 0;
      let deltaX = 0;
      let axisLocked = null; // 'x' | 'y' | null
      let suppressNextClick = false;

      els.showcaseViewport.addEventListener(
        'click',
        (e) => {
          if (suppressNextClick) {
            e.preventDefault();
            e.stopPropagation();
            suppressNextClick = false;
          }
        },
        true
      );

      els.showcaseViewport.addEventListener('pointerdown', (e) => {
        if (state.viewMode !== 'slide' || state.totalSlides <= 1) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;

        activePointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        deltaX = 0;
        axisLocked = null;
        suppressNextClick = false;
      });

      window.addEventListener('pointermove', (e) => {
        if (activePointerId === null || e.pointerId !== activePointerId) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        if (!axisLocked) {
          if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
            axisLocked = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
            if (axisLocked === 'x') {
              els.showcaseTrack.classList.add('is-dragging');
            }
          } else {
            return;
          }
        }

        if (axisLocked !== 'x') return;

        deltaX = dx;
        const viewportWidth = els.showcaseViewport.clientWidth || 1;
        // Soft resistance when pulling past first or last slide
        const atStart = state.currentSlide === 0 && dx > 0;
        const atEnd = state.currentSlide === state.totalSlides - 1 && dx < 0;
        const effectiveDx = atStart || atEnd ? dx * 0.28 : dx;
        const pct = -state.currentSlide * 100 + (effectiveDx / viewportWidth) * 100;
        els.showcaseTrack.style.transform = 'translate3d(' + pct.toFixed(3) + '%, 0, 0)';
      });

      const finishDrag = (e) => {
        if (activePointerId === null || (e && e.pointerId !== undefined && e.pointerId !== activePointerId)) return;
        const wasHorizontal = axisLocked === 'x';
        const finalDx = deltaX;

        activePointerId = null;
        axisLocked = null;
        deltaX = 0;

        if (!wasHorizontal) return;

        els.showcaseTrack.classList.remove('is-dragging');

        if (Math.abs(finalDx) > 8) {
          suppressNextClick = true;
          // Clear click-suppress guard shortly after pointerup in case no click fires
          window.setTimeout(() => {
            suppressNextClick = false;
          }, 120);
        }

        if (finalDx <= -48 && state.currentSlide < state.totalSlides - 1) {
          goToSlide(state.currentSlide + 1, false);
        } else if (finalDx >= 48 && state.currentSlide > 0) {
          goToSlide(state.currentSlide - 1, false);
        } else {
          goToSlide(state.currentSlide, false);
        }
      };

      window.addEventListener('pointerup', finishDrag);
      window.addEventListener('pointercancel', finishDrag);
    }

    // Recompute slides cleanly on breakpoint resize, preserving first visible artwork index
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const nextPerSlide = getItemsPerSlide();
        if (nextPerSlide !== state.perSlide) {
          const firstVisibleArtworkIndex = state.currentSlide * state.perSlide;
          state.perSlide = nextPerSlide;
          state.currentSlide = Math.floor(firstVisibleArtworkIndex / nextPerSlide);
          renderShowcase(true);
        } else if (els.showcaseDots) {
          els.showcaseDots.classList.toggle(
            'is-scrollable',
            els.showcaseDots.scrollWidth > els.showcaseDots.clientWidth + 2
          );
        }
      }, 120);
    });
  }

  /* --------------------------------------------------------------------------
     4-Discipline Mediums Section
     -------------------------------------------------------------------------- */
  function renderMediums() {
    if (!els.mediumsGrid) return;
    els.mediumsGrid.textContent = '';

    mediums.forEach((m, index) => {
      const count = countByMedium(m.id);
      const card = createEl('button', 'medium-card');
      card.type = 'button';
      card.setAttribute('data-reveal', '');
      card.style.setProperty('--medium-accent', m.accent || '#A45334');
      card.style.setProperty('--reveal-delay', index * 75 + 'ms');
      card.setAttribute('aria-label', 'Filter collection to ' + m.name + ' (' + count + ' works)');

      const top = createEl('div', 'medium-card-top');
      const swatch = createEl('span', 'medium-swatch');
      swatch.setAttribute('aria-hidden', 'true');
      top.appendChild(swatch);
      top.appendChild(createEl('span', 'medium-count', count + (count === 1 ? ' Work' : ' Works')));

      card.appendChild(top);
      card.appendChild(createEl('h3', 'medium-title', m.name));
      card.appendChild(createEl('p', 'medium-desc', m.description));

      const link = createEl('span', 'medium-link');
      link.appendChild(createEl('span', null, 'Explore Works'));
      const arrow = createEl('span', null, '→');
      arrow.setAttribute('aria-hidden', 'true');
      link.appendChild(arrow);
      card.appendChild(link);

      card.addEventListener('click', () => {
        applyFilter(m.id, true);
      });

      els.mediumsGrid.appendChild(card);
    });
  }

  /* --------------------------------------------------------------------------
     Her Story Editorial Spread
     -------------------------------------------------------------------------- */
  function renderStory() {
    if (els.studioImage && artist.studioImage) {
      bindImageFallback(els.studioImage, els.storyMediaBox);
      els.studioImage.src = artist.studioImage;
      els.studioImage.alt =
        'The sunlit studio table of ' + artist.name + ' with oil pastels, charcoal, gold leaf, and acrylic brushes';
    }

    if (els.storyLead && artist.bioLead) {
      els.storyLead.textContent = artist.bioLead;
    }

    if (els.storyQuote && artist.pullQuote) {
      els.storyQuote.textContent = '“' + artist.pullQuote.replace(/^[“"]+|[”"]+$/g, '') + '”';
    }

    if (els.storyParagraphs && Array.isArray(artist.bioParagraphs)) {
      els.storyParagraphs.textContent = '';
      artist.bioParagraphs.forEach((para) => {
        els.storyParagraphs.appendChild(createEl('p', null, para));
      });
    }

    if (els.chaptersGrid && Array.isArray(artist.chapters)) {
      els.chaptersGrid.textContent = '';
      artist.chapters.forEach((ch, idx) => {
        const li = createEl('li', 'chapter-item');
        li.setAttribute('data-reveal', '');
        li.style.setProperty('--reveal-delay', idx * 100 + 'ms');
        const marker = createEl('span', 'chapter-marker');
        marker.setAttribute('aria-hidden', 'true');
        li.appendChild(marker);
        li.appendChild(createEl('p', 'chapter-label', ch.label));
        li.appendChild(createEl('h3', 'chapter-title', ch.title));
        li.appendChild(createEl('p', 'chapter-text', ch.text));
        els.chaptersGrid.appendChild(li);
      });
    }
  }

  /* --------------------------------------------------------------------------
     Inquire / Netlify Forms Delivery + Graceful Static Fallback
     -------------------------------------------------------------------------- */
  function initInquirySection() {
    if (els.inquireLocation && artist.location) {
      els.inquireLocation.textContent = artist.location;
    }

    const contactEmail = typeof artist.contactEmail === 'string' ? artist.contactEmail.trim() : '';
    if (els.inquireEmailWrap && els.inquireEmailLink) {
      if (contactEmail) {
        els.inquireEmailWrap.hidden = false;
        els.inquireEmailLink.textContent = contactEmail;
        els.inquireEmailLink.href = 'mailto:' + contactEmail;
      } else {
        els.inquireEmailWrap.hidden = true;
      }
    }

    // Populate artwork selector dropdown
    if (els.inquiryArtwork) {
      els.inquiryArtwork.textContent = '';
      const generalOpt = document.createElement('option');
      generalOpt.value = 'general';
      generalOpt.textContent = 'General Inquiry / Commission';
      els.inquiryArtwork.appendChild(generalOpt);

      paintings.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = 'CAT. ' + p.catalogNumber + ' — ' + p.title + ' (' + getMediumName(p.medium) + ')';
        els.inquiryArtwork.appendChild(opt);
      });
    }

    if (!els.inquiryForm) return;

    const clearFieldError = (input, errorEl) => {
      if (input) input.removeAttribute('aria-invalid');
      if (errorEl) errorEl.textContent = '';
    };

    els.inquiryName.addEventListener('input', () => clearFieldError(els.inquiryName, els.errorName));
    els.inquiryEmail.addEventListener('input', () => clearFieldError(els.inquiryEmail, els.errorEmail));
    els.inquiryMessage.addEventListener('input', () => clearFieldError(els.inquiryMessage, els.errorMessage));

    let lastFormattedNote = '';

    els.inquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = els.inquiryName.value.trim();
      const email = els.inquiryEmail.value.trim();
      const message = els.inquiryMessage.value.trim();
      const artworkId = els.inquiryArtwork.value;

      let valid = true;

      if (!name) {
        els.inquiryName.setAttribute('aria-invalid', 'true');
        els.errorName.textContent = 'Please share your name.';
        valid = false;
      }

      if (!email || !isValidEmail(email)) {
        els.inquiryEmail.setAttribute('aria-invalid', 'true');
        els.errorEmail.textContent = 'Please enter a valid email address.';
        valid = false;
      }

      if (message.length < 10) {
        els.inquiryMessage.setAttribute('aria-invalid', 'true');
        els.errorMessage.textContent = 'Please write a short message (at least 10 characters).';
        valid = false;
      }

      if (!valid) {
        const firstInvalid = els.inquiryForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const selectedArtwork = artworkId !== 'general' ? findPaintingById(artworkId) : null;
      const subjectLabel = selectedArtwork
        ? 'CAT. ' + selectedArtwork.catalogNumber + ' — ' + selectedArtwork.title
        : 'General Inquiry / Commission';

      lastFormattedNote = [
        'To: ' + artist.name + ' Studio',
        'Regarding: ' + subjectLabel,
        'From: ' + name + ' <' + email + '>',
        '',
        message
      ].join('\n');

      const formData = new FormData(els.inquiryForm);
      formData.set('form-name', 'gallery-inquiry');
      formData.set('artwork', subjectLabel);

      if (els.inquirySubmitBtn) {
        els.inquirySubmitBtn.disabled = true;
        els.inquirySubmitBtn.textContent = 'Sending…';
      }

      let delivered = false;
      try {
        const res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(formData).toString()
        });
        delivered = res.ok;
      } catch (err) {
        delivered = false;
      } finally {
        if (els.inquirySubmitBtn) {
          els.inquirySubmitBtn.disabled = false;
          els.inquirySubmitBtn.textContent = 'Send Inquiry';
        }
      }

      if (els.confirmationTitle && els.confirmationSub) {
        if (delivered) {
          els.confirmationTitle.textContent = 'Inquiry Sent';
          els.confirmationSub.textContent =
            'Thank you for writing. Your message has been delivered to ' + artist.name + '’s studio.';
        } else {
          els.confirmationTitle.textContent = 'Your note is ready to share';
          els.confirmationSub.textContent = getCleanInstagramHandle()
            ? 'Copy your formatted note below or send it directly on Instagram.'
            : 'Copy your formatted note below to share it directly with the studio.';
        }
      }

      els.notePreview.textContent = lastFormattedNote;

      if (contactEmail && els.mailtoNoteBtn) {
        const mailSubject = encodeURIComponent('Gallery Inquiry: ' + subjectLabel);
        const mailBody = encodeURIComponent(lastFormattedNote);
        els.mailtoNoteBtn.href = 'mailto:' + contactEmail + '?subject=' + mailSubject + '&body=' + mailBody;
        els.mailtoNoteBtn.hidden = false;
      } else if (els.mailtoNoteBtn) {
        els.mailtoNoteBtn.hidden = true;
      }

      els.inquiryForm.hidden = true;
      els.inquiryConfirmation.hidden = false;
      els.copyNoteBtn.textContent = 'Copy Note';
      els.copyNoteBtn.focus();
    });

    if (els.copyNoteBtn) {
      els.copyNoteBtn.addEventListener('click', async () => {
        const ok = await copyText(lastFormattedNote);
        if (ok) {
          els.copyNoteBtn.textContent = 'Note Copied ✓';
          showToast('Note copied to clipboard.');
          window.setTimeout(() => {
            els.copyNoteBtn.textContent = 'Copy Note';
          }, 2400);
        } else {
          showToast('Could not copy automatically. Please select and copy the preview text.');
        }
      });
    }

    if (els.newNoteBtn) {
      els.newNoteBtn.addEventListener('click', () => {
        els.inquiryConfirmation.hidden = true;
        els.inquiryForm.hidden = false;
        els.inquiryMessage.value = '';
        els.inquiryMessage.focus();
      });
    }
  }

  /* --------------------------------------------------------------------------
     Full-Screen Accessible Lightbox Exhibition Viewer
     -------------------------------------------------------------------------- */
  function getLightboxList() {
    return state.visiblePaintings.length > 0 ? state.visiblePaintings : paintings;
  }

  function setZoom(zoomed) {
    state.zoomed = zoomed;
    if (!els.lightboxViewport || !els.lightboxZoomBtn || !els.lightboxZoomLabel) return;

    els.lightboxViewport.classList.toggle('is-zoomed', zoomed);
    els.lightboxZoomBtn.setAttribute('aria-pressed', String(zoomed));
    els.lightboxZoomLabel.textContent = zoomed ? 'Fit View' : 'Zoom 1.8×';
    if (els.zoomIconPlus) {
      els.zoomIconPlus.setAttribute('d', zoomed ? 'M6.5 9H11.5' : 'M9 6.5V11.5M6.5 9H11.5');
    }

    if (!zoomed) {
      els.lightboxViewport.scrollLeft = 0;
      els.lightboxViewport.scrollTop = 0;
    } else {
      window.requestAnimationFrame(() => {
        const vp = els.lightboxViewport;
        vp.scrollLeft = Math.max(0, (vp.scrollWidth - vp.clientWidth) / 2);
        vp.scrollTop = Math.max(0, (vp.scrollHeight - vp.clientHeight) / 2);
      });
    }
  }

  function populateLightbox(painting, index, total, animateSwap) {
    if (!painting) return;

    els.lightboxCatTop.textContent = 'CAT. ' + painting.catalogNumber;
    els.lightboxCounter.textContent = index + 1 + ' / ' + total;
    els.lightboxCatalog.textContent = 'CAT. ' + painting.catalogNumber;
    els.lightboxMediumDot.style.backgroundColor = getMediumAccent(painting.medium);
    els.lightboxMediumName.textContent = getMediumName(painting.medium);
    els.lightboxTitle.textContent = painting.title;
    els.lightboxMediumLabel.textContent = painting.mediumLabel;
    els.lightboxYear.textContent = painting.year || '—';
    els.lightboxDimensions.textContent = painting.dimensions || '—';
    els.lightboxStatus.textContent = painting.status || 'Original Work';
    els.lightboxStory.textContent = painting.story || '';
    els.lightboxPlaceholderNote.hidden = painting.isPlaceholder !== true;

    els.lightboxImage.src = painting.image;
    els.lightboxImage.alt = painting.title + ' — ' + painting.mediumLabel + ' by ' + artist.name;
    els.lightboxCopyLabel.textContent = 'Copy Link';

    if (animateSwap && els.lightboxFrameInner && !prefersReducedMotion) {
      els.lightboxFrameInner.classList.remove('is-swapping');
      void els.lightboxFrameInner.offsetWidth;
      els.lightboxFrameInner.classList.add('is-swapping');
    }

    setZoom(false);

    // Update URL hash cleanly without scrolling page
    const desiredHash = '#' + painting.id;
    if (window.location.hash !== desiredHash) {
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', desiredHash);
      } else {
        window.location.hash = painting.id;
      }
    }
  }

  function openLightboxById(id, triggerEl) {
    let list = getLightboxList();
    let idx = list.findIndex((p) => p.id === id);
    if (idx === -1) {
      state.visiblePaintings = paintings.slice();
      list = paintings;
      idx = list.findIndex((p) => p.id === id);
    }
    if (idx === -1) return;

    window.clearTimeout(state.lightboxCloseTimer);
    state.lastFocusedElement = triggerEl || document.activeElement;
    state.lightboxIndex = idx;
    state.lightboxOpen = true;

    populateLightbox(list[idx], idx, list.length, true);

    els.lightbox.hidden = false;
    els.lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');

    const multi = list.length > 1;
    els.lightboxPrevBtn.hidden = !multi;
    els.lightboxNextBtn.hidden = !multi;

    window.requestAnimationFrame(() => {
      els.lightbox.classList.add('is-open');
      els.lightboxCloseBtn.focus();
    });
  }

  function stepLightbox(delta) {
    const list = getLightboxList();
    if (list.length <= 1) return;
    state.lightboxIndex = (state.lightboxIndex + delta + list.length) % list.length;
    populateLightbox(list[state.lightboxIndex], state.lightboxIndex, list.length, true);
  }

  function closeLightbox(skipHashClear) {
    if (!state.lightboxOpen) return;
    state.lightboxOpen = false;
    setZoom(false);

    els.lightbox.classList.remove('is-open');
    els.lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');

    window.clearTimeout(state.lightboxCloseTimer);
    const finishHide = () => {
      if (!state.lightboxOpen) {
        els.lightbox.hidden = true;
      }
    };

    if (prefersReducedMotion) {
      finishHide();
    } else {
      state.lightboxCloseTimer = window.setTimeout(finishHide, 260);
    }

    if (!skipHashClear) {
      const currentHash = window.location.hash.replace(/^#/, '');
      if (findPaintingById(currentHash)) {
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      }
    }

    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  function initLightbox() {
    if (!els.lightbox) return;

    els.lightboxCloseBtn.addEventListener('click', () => closeLightbox(false));
    els.lightboxBackdrop.addEventListener('click', () => closeLightbox(false));
    els.lightboxPrevBtn.addEventListener('click', () => stepLightbox(-1));
    els.lightboxNextBtn.addEventListener('click', () => stepLightbox(1));

    els.lightboxZoomBtn.addEventListener('click', () => setZoom(!state.zoomed));

    // Click viewport image to toggle zoom when not dragging
    let pointerMoved = false;
    els.lightboxViewport.addEventListener('pointerdown', (e) => {
      if (!state.zoomed || e.button !== 0) return;
      state.isDragging = true;
      pointerMoved = false;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.scrollStartX = els.lightboxViewport.scrollLeft;
      state.scrollStartY = els.lightboxViewport.scrollTop;
      els.lightboxViewport.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!state.isDragging) return;
      const dx = e.clientX - state.dragStartX;
      const dy = e.clientY - state.dragStartY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) pointerMoved = true;
      els.lightboxViewport.scrollLeft = state.scrollStartX - dx;
      els.lightboxViewport.scrollTop = state.scrollStartY - dy;
    });

    window.addEventListener('pointerup', () => {
      if (!state.isDragging) return;
      state.isDragging = false;
      els.lightboxViewport.classList.remove('is-dragging');
    });

    els.lightboxViewport.addEventListener('click', (e) => {
      if (pointerMoved) {
        pointerMoved = false;
        return;
      }
      if (e.target === els.lightboxImage || e.target.closest('.lightbox-frame-inner')) {
        setZoom(!state.zoomed);
      }
    });

    // Copy Link
    els.lightboxCopyBtn.addEventListener('click', async () => {
      const list = getLightboxList();
      const painting = list[state.lightboxIndex];
      if (!painting) return;
      const url = window.location.href.split('#')[0] + '#' + painting.id;
      const ok = await copyText(url);
      if (ok) {
        els.lightboxCopyLabel.textContent = 'Copied ✓';
        showToast('Direct artwork link copied.');
        window.setTimeout(() => {
          els.lightboxCopyLabel.textContent = 'Copy Link';
        }, 2200);
      } else {
        showToast('Link ready in the browser address bar.');
      }
    });

    // Inquire About This Piece
    els.lightboxInquireBtn.addEventListener('click', () => {
      const list = getLightboxList();
      const painting = list[state.lightboxIndex];
      closeLightbox(false);

      if (els.inquiryConfirmation && !els.inquiryConfirmation.hidden) {
        els.inquiryConfirmation.hidden = true;
        els.inquiryForm.hidden = false;
      }

      if (painting && els.inquiryArtwork) {
        els.inquiryArtwork.value = painting.id;
      }

      const inquireSection = document.getElementById('inquire');
      if (inquireSection) {
        inquireSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => {
          if (els.inquiryName) els.inquiryName.focus({ preventScroll: true });
        }, 420);
      }
    });

    // Keyboard navigation & focus trap
    document.addEventListener('keydown', (e) => {
      if (!state.lightboxOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox(false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === 'Tab') {
        const focusable = Array.from(
          els.lightbox.querySelectorAll('button:not([hidden]), a[href], [tabindex="0"]')
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Hash deep-linking support
    const syncFromHash = () => {
      const hashId = window.location.hash.replace(/^#/, '');
      if (!hashId) {
        if (state.lightboxOpen) closeLightbox(true);
        return;
      }
      if (findPaintingById(hashId)) {
        if (!state.lightboxOpen || (getLightboxList()[state.lightboxIndex] || {}).id !== hashId) {
          openLightboxById(hashId, null);
        }
      }
    };

    window.addEventListener('hashchange', syncFromHash);
    syncFromHash();
  }

  /* --------------------------------------------------------------------------
     Initialize Gallery
     -------------------------------------------------------------------------- */
  function init() {
    initHeader();
    hydrateInstagramLinks();
    renderHero();
    initHeroTilt();
    renderFilters();
    renderSampleNotice();
    renderCollection(false);
    initShowcaseInteractions();
    renderMediums();
    renderStory();
    initInquirySection();
    initLightbox();
    initScrollProgress();
    initScrollReveals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
