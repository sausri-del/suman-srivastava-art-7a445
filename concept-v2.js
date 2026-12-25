/* ==========================================================================
   SUMAN SRIVASTAVA — AVANT-GARDE EDITORIAL GALLERY (CONCEPT V2)
   Interactive Showcase, Dynamic Spotlight, Lightbox & Netlify Inquiry
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.GALLERY_DATA;
  if (!DATA || !Array.isArray(DATA.paintings)) {
    console.warn('GALLERY_DATA is missing or invalid. Load data/paintings.js before concept-v2.js.');
    return;
  }

  const ARTIST = DATA.artist || {};
  const MEDIUMS = Array.isArray(DATA.mediums) ? DATA.mediums : [];
  const PAINTINGS = DATA.paintings.slice();

  const MEDIUM_MAP = Object.create(null);
  MEDIUMS.forEach((m) => {
    MEDIUM_MAP[m.id] = m;
  });

  const PAINTING_MAP = Object.create(null);
  PAINTINGS.forEach((p) => {
    PAINTING_MAP[p.id] = p;
  });

  /* Smart crop tuning for framed originals inside geometric masks */
  const FRAME_TUNING = {
    'yashoda-and-krishna': { scale: 1.95, pos: '50% 45%' },
    'radiant-maa-durga': { scale: 1.88, pos: '50% 46%' },
    'gilded-quietude': { scale: 1.92, pos: '46% 38%' },
    'autumn-maple-glow': { scale: 1.95, pos: '50% 50%' },
    'sacred-ganesha': { scale: 1.95, pos: '50% 44%' },
    'kathakali-majesty': { scale: 1.85, pos: '50% 42%' },
    'golden-aura-portrait': { scale: 1.9, pos: '52% 44%' },
    'gilded-panther': { scale: 1.95, pos: '50% 45%' },
    'prismatic-gaze': { scale: 1.82, pos: '50% 42%' },
    'monarch-whisper': { scale: 1.92, pos: '50% 42%' },
    'floating-cottage-island': { scale: 1.92, pos: '50% 44%' },
    'golden-moon-botanical': { scale: 1.92, pos: '50% 46%' },
    'rainy-day-umbrellas': { scale: 2.15, pos: '52% 44%' },
    'flute-and-peacock-feather': { scale: 1.85, pos: '50% 50%' },
    'sunbeams-over-the-falls': { scale: 1.85, pos: '50% 50%' },
    'prismatic-winter-tree': { scale: 1.90, pos: '50% 48%' },
    'countryside-homestead': { scale: 1.85, pos: '50% 50%' }
  };

  /* Curated spotlight pairings per medium filter */
  const SPOTLIGHT_PAIRS = {
    all: {
      title: 'ALL WORKS',
      description:
        'Complete post-retirement archive uniting luminous gold leaf, meditative charcoal, vibrant oil pastel, and serene acrylic originals.',
      lead: 'yashoda-and-krishna',
      companion: 'golden-aura-portrait'
    },
    'oil-pastel': {
      title: 'OIL PASTEL',
      description:
        'Rich, buttery pigment layered and blended by hand—bringing devotional radiance, vibrant portraiture, autumn light, and botanical studies to life.',
      lead: 'radiant-maa-durga',
      companion: 'kathakali-majesty'
    },
    charcoal: {
      title: 'CHARCOAL',
      description:
        'Meditative monochrome studies drawn in willow and compressed charcoal—capturing expressive portraiture, wildlife, quiet stillness, and tonal depth.',
      lead: 'sacred-ganesha',
      companion: 'monarch-whisper'
    },
    'charcoal-gold': {
      title: 'GOLD LEAF',
      description:
        'Velvety charcoal paired with hand-applied gold leaf—illuminating sacred devotion, kintsugi-inspired poise, and luminous metallic contrast.',
      lead: 'yashoda-and-krishna',
      companion: 'gilded-quietude'
    },
    acrylic: {
      title: 'ACRYLIC',
      description:
        'Expressive painterly brushwork on paper—bringing luminous waterfalls, rainy umbrellas, serene lakes, devotional symbols, and sunlit landscapes to life.',
      lead: 'rainy-day-umbrellas',
      companion: 'flute-and-peacock-feather'
    }
  };

  /* Highlights reel: exact 12 signature paintings spanning all 4 disciplines */
  const HIGHLIGHT_IDS = [
    'yashoda-and-krishna',
    'radiant-maa-durga',
    'gilded-quietude',
    'kathakali-majesty',
    'sacred-ganesha',
    'autumn-maple-glow',
    'golden-aura-portrait',
    'gilded-panther',
    'weathered-wisdom',
    'floating-cottage-island',
    'rainy-day-umbrellas',
    'flute-and-peacock-feather'
  ];

  const SHOWREEL_INTRO_MS = 2600;
  const SHOWREEL_SLIDE_MS = 5200;

  /* State */
  const state = {
    activeFilter: 'all',
    viewMode: 'slide',
    currentSlide: 0,
    perSlide: getPerSlideCount(),
    lightboxOpen: false,
    lightboxList: PAINTINGS.slice(),
    lightboxIndex: 0,
    zoomed: false,
    panX: 0,
    panY: 0,
    lastFocused: null,
    showreelOpen: false,
    showreelMode: 'highlights',
    showreelSlides: [],
    showreelIndex: 0,
    showreelPlaying: false,
    showreelElapsedMs: 0,
    showreelLastTick: 0,
    showreelRafId: null,
    showreelActiveSlot: 'a',
    showreelLastFocused: null
  };

  /* DOM References */
  const dom = {
    drawerToggle: document.getElementById('drawer-toggle'),
    drawer: document.getElementById('editorial-drawer'),
    scrollProgress: document.getElementById('scroll-progress'),
    topbarIgLink: document.getElementById('topbar-instagram-link'),
    topbarIgHandle: document.getElementById('topbar-ig-handle'),
    drawerIgLink: document.getElementById('drawer-instagram-link'),
    storyIgLink: document.getElementById('story-instagram-link'),
    inquireIgLink: document.getElementById('inquire-instagram-link'),
    inquireHandleInline: document.getElementById('inquire-handle-inline'),
    inquireLocation: document.getElementById('inquire-location'),
    inquireEmailWrap: document.getElementById('inquire-email-wrap'),
    inquireEmailLink: document.getElementById('inquire-email-link'),
    footerIgLink: document.getElementById('footer-instagram-link'),
    igNoteBtn: document.getElementById('instagram-note-btn'),

    filterBar: document.getElementById('filter-bar'),
    filterSummary: document.getElementById('filter-summary'),
    viewSlideBtn: document.getElementById('view-slide-btn'),
    viewGridBtn: document.getElementById('view-grid-btn'),

    spotlightArchBtn: document.getElementById('spotlight-arch-btn'),
    spotlightArchImg: document.getElementById('spotlight-arch-img'),
    spotlightArchCaption: document.getElementById('spotlight-arch-caption'),
    spotlightLeadKicker: document.getElementById('spotlight-lead-kicker'),
    spotlightLeadTitle: document.getElementById('spotlight-lead-title'),
    spotlightCircleBtn: document.getElementById('spotlight-circle-btn'),
    spotlightCircleImg: document.getElementById('spotlight-circle-img'),
    spotlightCircleCaption: document.getElementById('spotlight-circle-caption'),
    spotlightCompKicker: document.getElementById('spotlight-comp-kicker'),
    spotlightCompTitle: document.getElementById('spotlight-comp-title'),

    carouselCategoryTitle: document.getElementById('carousel-category-title'),
    carouselCategoryDesc: document.getElementById('carousel-category-desc'),
    carouselControlsRow: document.getElementById('carousel-controls-row'),
    carouselDots: document.getElementById('carousel-dots'),
    carouselReadout: document.getElementById('carousel-readout'),
    slidePrevBtn: document.getElementById('slide-prev-btn'),
    slideNextBtn: document.getElementById('slide-next-btn'),
    slideShowcase: document.getElementById('slide-showcase'),
    showcaseTrack: document.getElementById('showcase-track'),
    gridShowcase: document.getElementById('grid-showcase'),
    galleryGrid: document.getElementById('gallery-grid'),

    storyLead: document.getElementById('story-lead'),
    storyParagraphs: document.getElementById('story-paragraphs'),
    storyChapters: document.getElementById('story-chapters'),

    filterGoldBtn: document.getElementById('filter-gold-btn'),

    inquiryForm: document.getElementById('inquiry-form'),
    inquiryArtwork: document.getElementById('inquiry-artwork'),
    inquiryName: document.getElementById('inquiry-name'),
    inquiryEmail: document.getElementById('inquiry-email'),
    inquiryMessage: document.getElementById('inquiry-message'),
    errorName: document.getElementById('error-name'),
    errorEmail: document.getElementById('error-email'),
    errorMessage: document.getElementById('error-message'),
    inquirySubmitBtn: document.getElementById('inquiry-submit-btn'),
    inquiryConfirmation: document.getElementById('inquiry-confirmation'),
    confirmationTitle: document.getElementById('confirmation-title'),
    confirmationSub: document.getElementById('confirmation-sub'),
    notePreview: document.getElementById('note-preview'),
    copyNoteBtn: document.getElementById('copy-note-btn'),
    mailtoNoteBtn: document.getElementById('mailto-note-btn'),
    newNoteBtn: document.getElementById('new-note-btn'),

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
    lightboxInquireBtn: document.getElementById('lightbox-inquire-btn'),

    heroTourTrigger: document.getElementById('hero-tour-trigger'),
    studioTourTrigger: document.getElementById('studio-tour-trigger'),
    drawerTourTrigger: document.getElementById('drawer-tour-trigger'),

    showreelModal: document.getElementById('showreel-modal'),
    showreelBackdrop: document.getElementById('showreel-backdrop'),
    showreelProgressBar: document.getElementById('showreel-progress-bar'),
    showreelCounter: document.getElementById('showreel-counter'),
    showreelCloseBtn: document.getElementById('showreel-close-btn'),
    showreelStage: document.getElementById('showreel-stage'),
    showreelTitleCard: document.getElementById('showreel-title-card'),
    showreelArtStage: document.getElementById('showreel-art-stage'),
    showreelFrameA: document.getElementById('showreel-frame-a'),
    showreelImgA: document.getElementById('showreel-img-a'),
    showreelFrameB: document.getElementById('showreel-frame-b'),
    showreelImgB: document.getElementById('showreel-img-b'),
    showreelCaption: document.getElementById('showreel-caption'),
    showreelCat: document.getElementById('showreel-cat'),
    showreelMediumDot: document.getElementById('showreel-medium-dot'),
    showreelMediumName: document.getElementById('showreel-medium-name'),
    showreelYear: document.getElementById('showreel-year'),
    showreelTitle: document.getElementById('showreel-title'),
    showreelStory: document.getElementById('showreel-story'),
    showreelPrevBtn: document.getElementById('showreel-prev-btn'),
    showreelPlayBtn: document.getElementById('showreel-play-btn'),
    showreelPlayIcon: document.getElementById('showreel-play-icon'),
    showreelPlayLabel: document.getElementById('showreel-play-label'),
    showreelNextBtn: document.getElementById('showreel-next-btn'),
    showreelInspectBtn: document.getElementById('showreel-inspect-btn'),

    toast: document.getElementById('toast')
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function getPerSlideCount() {
    const w = window.innerWidth;
    if (w >= 1024) return 3;
    if (w >= 640) return 2;
    return 1;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function getFilteredPaintings() {
    if (state.activeFilter === 'all') return PAINTINGS;
    return PAINTINGS.filter((p) => p.medium === state.activeFilter);
  }

  function getMediumName(id) {
    return (MEDIUM_MAP[id] && MEDIUM_MAP[id].name) || id;
  }

  function getMediumAccent(id) {
    return (MEDIUM_MAP[id] && MEDIUM_MAP[id].accent) || '#EB6A38';
  }

  function showToast(msg) {
    if (!dom.toast) return;
    dom.toast.textContent = msg;
    dom.toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     Hydrate Artist Info & Story Band
     ------------------------------------------------------------------------ */
  function hydrateArtistMeta() {
    const handle = (ARTIST.instagramHandle || 'kalabysuman').replace(/^@/, '');
    const igUrl = 'https://www.instagram.com/' + encodeURIComponent(handle) + '/';
    const atHandle = '@' + handle;

    if (dom.topbarIgLink) dom.topbarIgLink.href = igUrl;
    if (dom.topbarIgHandle) dom.topbarIgHandle.textContent = atHandle;
    if (dom.drawerIgLink) {
      dom.drawerIgLink.href = igUrl;
      dom.drawerIgLink.textContent = 'Instagram ' + atHandle + ' ↗';
    }
    if (dom.storyIgLink) {
      dom.storyIgLink.href = igUrl;
      dom.storyIgLink.textContent = 'Follow the daily practice on Instagram ' + atHandle + ' ↗';
    }
    if (dom.inquireIgLink) {
      dom.inquireIgLink.href = igUrl;
      dom.inquireIgLink.textContent = atHandle + ' ↗';
    }
    if (dom.inquireHandleInline) dom.inquireHandleInline.textContent = atHandle;
    if (dom.inquireLocation && ARTIST.location) dom.inquireLocation.textContent = ARTIST.location;
    if (dom.footerIgLink) {
      dom.footerIgLink.href = igUrl;
      dom.footerIgLink.textContent = atHandle.toUpperCase() + ' ↗';
    }
    if (dom.igNoteBtn) {
      dom.igNoteBtn.href = igUrl;
      dom.igNoteBtn.textContent = 'Message ' + atHandle;
    }

    if (ARTIST.contactEmail && dom.inquireEmailWrap && dom.inquireEmailLink) {
      dom.inquireEmailLink.href = 'mailto:' + ARTIST.contactEmail;
      dom.inquireEmailLink.textContent = ARTIST.contactEmail;
      dom.inquireEmailWrap.hidden = false;
    }

    if (dom.storyLead && ARTIST.bioLead) {
      dom.storyLead.textContent = ARTIST.bioLead;
    }

    if (dom.storyParagraphs && Array.isArray(ARTIST.bioParagraphs)) {
      dom.storyParagraphs.innerHTML = '';
      ARTIST.bioParagraphs.forEach((para) => {
        const p = document.createElement('p');
        p.textContent = para;
        dom.storyParagraphs.appendChild(p);
      });
    }

    if (dom.storyChapters && Array.isArray(ARTIST.chapters)) {
      dom.storyChapters.innerHTML = '';
      ARTIST.chapters.forEach((ch) => {
        const li = document.createElement('li');
        li.className = 'story-chapter-item';

        const label = document.createElement('span');
        label.className = 'story-chapter-label';
        label.textContent = ch.label;

        const title = document.createElement('h3');
        title.className = 'story-chapter-title';
        title.textContent = ch.title;

        const text = document.createElement('p');
        text.className = 'story-chapter-text';
        text.textContent = ch.text;

        li.append(label, title, text);
        dom.storyChapters.appendChild(li);
      });
    }

    if (dom.inquiryArtwork) {
      PAINTINGS.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = 'Cat. ' + p.catalogNumber + ' — ' + p.title + ' (' + getMediumName(p.medium) + ')';
        dom.inquiryArtwork.appendChild(opt);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Band 0: Drawer Toggle & Scroll Progress Hairline
     ------------------------------------------------------------------------ */
  function initTopbar() {
    if (dom.drawerToggle && dom.drawer) {
      dom.drawerToggle.addEventListener('click', () => {
        const expanded = dom.drawerToggle.getAttribute('aria-expanded') === 'true';
        dom.drawerToggle.setAttribute('aria-expanded', String(!expanded));
        dom.drawer.hidden = expanded;
      });

      dom.drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          dom.drawerToggle.setAttribute('aria-expanded', 'false');
          dom.drawer.hidden = true;
        });
      });
    }

    function updateProgress() {
      if (!dom.scrollProgress) return;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
      dom.scrollProgress.style.width = pct.toFixed(2) + '%';
    }

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
  }

  /* ------------------------------------------------------------------------
     Band 3: Filters, Dynamic Spotlight, Carousel & Grid View
     ------------------------------------------------------------------------ */
  function renderFilters() {
    if (!dom.filterBar) return;
    dom.filterBar.innerHTML = '';

    const items = [{ id: 'all', name: 'All Works', count: PAINTINGS.length }];
    MEDIUMS.forEach((m) => {
      const count = PAINTINGS.filter((p) => p.medium === m.id).length;
      items.push({ id: m.id, name: m.name, count });
    });

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-pill' + (state.activeFilter === item.id ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(state.activeFilter === item.id));
      btn.dataset.filter = item.id;

      const nameSpan = document.createElement('span');
      nameSpan.textContent = item.name;

      const countSpan = document.createElement('span');
      countSpan.className = 'filter-pill-count';
      countSpan.textContent = '(' + item.count + ')';

      btn.append(nameSpan, countSpan);
      btn.addEventListener('click', () => setFilter(item.id));
      dom.filterBar.appendChild(btn);
    });
  }

  function setFilter(filterId) {
    if (state.activeFilter === filterId) return;
    state.activeFilter = filterId;
    state.currentSlide = 0;

    if (dom.filterBar) {
      dom.filterBar.querySelectorAll('.filter-pill').forEach((pill) => {
        const active = pill.dataset.filter === filterId;
        pill.classList.toggle('is-active', active);
        pill.setAttribute('aria-selected', String(active));
      });
    }

    updateSpotlight();
    renderCollection();
  }

  function applyCutoutImage(imgEl, painting) {
    if (!imgEl || !painting) return;
    const tune = FRAME_TUNING[painting.id] || { scale: 1.48, pos: '50% 44%' };
    imgEl.src = painting.image;
    imgEl.alt = painting.title + ', ' + painting.mediumLabel + ' by Suman Srivastava';
    imgEl.style.setProperty('--art-scale', String(tune.scale));
    imgEl.style.setProperty('--art-pos', tune.pos);
  }

  function updateSpotlight() {
    const filtered = getFilteredPaintings();
    const cfg = SPOTLIGHT_PAIRS[state.activeFilter] || SPOTLIGHT_PAIRS.all;

    const lead = PAINTING_MAP[cfg.lead] || filtered[0] || PAINTINGS[0];
    const comp = PAINTING_MAP[cfg.companion] || filtered[1] || lead;

    if (dom.spotlightArchBtn && lead) {
      dom.spotlightArchBtn.dataset.openArtwork = lead.id;
      dom.spotlightArchBtn.setAttribute('aria-label', 'Inspect ' + lead.title + ' in full-screen exhibition viewer');
      applyCutoutImage(dom.spotlightArchImg, lead);
      if (dom.spotlightArchCaption) dom.spotlightArchCaption.textContent = lead.title + ' · ' + lead.catalogNumber;
      if (dom.spotlightLeadKicker) dom.spotlightLeadKicker.textContent = 'Featured Lead · Cat. ' + lead.catalogNumber;
      if (dom.spotlightLeadTitle) dom.spotlightLeadTitle.textContent = lead.title;
    }

    if (dom.spotlightCircleBtn && comp) {
      dom.spotlightCircleBtn.dataset.openArtwork = comp.id;
      dom.spotlightCircleBtn.setAttribute('aria-label', 'Inspect ' + comp.title + ' in full-screen exhibition viewer');
      applyCutoutImage(dom.spotlightCircleImg, comp);
      if (dom.spotlightCircleCaption) dom.spotlightCircleCaption.textContent = comp.title + ' · ' + comp.catalogNumber;
      if (dom.spotlightCompKicker) {
        dom.spotlightCompKicker.textContent =
          comp.id === lead.id
            ? 'Sole Study · Cat. ' + comp.catalogNumber
            : 'Companion Work · Cat. ' + comp.catalogNumber;
      }
      if (dom.spotlightCompTitle) dom.spotlightCompTitle.textContent = comp.title;
    }

    if (dom.carouselCategoryTitle) dom.carouselCategoryTitle.textContent = cfg.title;
    if (dom.carouselCategoryDesc) dom.carouselCategoryDesc.textContent = cfg.description;
  }

  function buildArtCard(painting, listForLightbox, indexInList) {
    const article = document.createElement('article');
    article.className = 'art-card';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'art-card-trigger';
    btn.setAttribute('aria-label', 'Open ' + painting.title + ' (Cat. ' + painting.catalogNumber + ') in viewer');

    const frame = document.createElement('div');
    frame.className = 'art-card-frame';

    const img = document.createElement('img');
    img.src = painting.image;
    img.alt = painting.title + ', ' + painting.mediumLabel + ' by Suman Srivastava';
    img.loading = 'lazy';
    img.decoding = 'async';

    const cat = document.createElement('span');
    cat.className = 'art-card-cat';
    cat.textContent = 'CAT. ' + painting.catalogNumber;

    frame.append(img, cat);

    const body = document.createElement('div');
    body.className = 'art-card-body';

    const meta = document.createElement('div');
    meta.className = 'art-card-meta';

    const med = document.createElement('span');
    med.textContent = getMediumName(painting.medium);

    const yr = document.createElement('span');
    yr.className = 'art-card-year';
    yr.textContent = painting.year;

    meta.append(med, yr);

    const title = document.createElement('h4');
    title.className = 'art-card-title';
    title.textContent = painting.title;

    const sub = document.createElement('p');
    sub.className = 'art-card-sub';
    sub.textContent = painting.mediumLabel;

    const foot = document.createElement('div');
    foot.className = 'art-card-foot';
    foot.innerHTML = '<span>' + painting.dimensions + '</span><span>Inspect →</span>';

    body.append(meta, title, sub, foot);
    btn.append(frame, body);
    btn.addEventListener('click', () => openLightbox(listForLightbox, indexInList));

    article.appendChild(btn);
    return article;
  }

  function renderDots(totalSlides) {
    if (!dom.carouselDots) return;
    dom.carouselDots.innerHTML = '';

    let start = 0;
    let end = totalSlides - 1;
    const maxVisible = 11;

    if (totalSlides > maxVisible) {
      const half = Math.floor(maxVisible / 2);
      start = Math.max(0, state.currentSlide - half);
      end = Math.min(totalSlides - 1, start + maxVisible - 1);
      if (end - start < maxVisible - 1) {
        start = Math.max(0, end - maxVisible + 1);
      }
    }

    for (let i = start; i <= end; i += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot';
      if (i === state.currentSlide) dot.classList.add('is-active');
      else if (totalSlides > maxVisible && (i === start && start > 0 || i === end && end < totalSlides - 1)) {
        dot.classList.add('is-far');
      }
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', String(i === state.currentSlide));
      dot.setAttribute('aria-label', 'Go to slide ' + (i + 1) + ' of ' + totalSlides);
      dot.addEventListener('click', () => goToSlide(i));
      dom.carouselDots.appendChild(dot);
    }
  }

  function renderCollection() {
    const filtered = getFilteredPaintings();
    const total = filtered.length;

    if (dom.filterSummary) {
      dom.filterSummary.textContent =
        'Showing ' + total + ' original ' + (total === 1 ? 'work' : 'works');
    }

    if (state.viewMode === 'slide') {
      if (dom.slideShowcase) dom.slideShowcase.hidden = false;
      if (dom.gridShowcase) dom.gridShowcase.hidden = true;
      if (dom.carouselControlsRow) dom.carouselControlsRow.hidden = false;
      renderSlideTrack(filtered);
    } else {
      if (dom.slideShowcase) dom.slideShowcase.hidden = true;
      if (dom.gridShowcase) dom.gridShowcase.hidden = false;
      if (dom.carouselControlsRow) dom.carouselControlsRow.hidden = true;
      renderGrid(filtered);
    }
  }

  function renderSlideTrack(filtered) {
    if (!dom.showcaseTrack) return;
    const total = filtered.length;
    const perSlide = state.perSlide;
    const totalSlides = Math.max(1, Math.ceil(total / perSlide));

    if (state.currentSlide >= totalSlides) state.currentSlide = totalSlides - 1;
    if (state.currentSlide < 0) state.currentSlide = 0;

    const startIdx = state.currentSlide * perSlide;
    const slice = filtered.slice(startIdx, startIdx + perSlide);

    dom.showcaseTrack.innerHTML = '';
    dom.showcaseTrack.classList.toggle('is-single', slice.length === 1);
    dom.showcaseTrack.classList.toggle('is-pair', slice.length === 2);

    slice.forEach((painting, offset) => {
      dom.showcaseTrack.appendChild(buildArtCard(painting, filtered, startIdx + offset));
    });

    const displayStart = total === 0 ? 0 : startIdx + 1;
    const displayEnd = startIdx + slice.length;
    const workWord = displayStart === displayEnd ? 'WORK' : 'WORKS';
    const rangeText = displayStart === displayEnd
      ? String(displayStart)
      : displayStart + '–' + displayEnd;

    if (dom.carouselReadout) {
      dom.carouselReadout.textContent =
        'SLIDE ' + pad2(state.currentSlide + 1) + ' / ' + pad2(totalSlides) +
        ' · ' + workWord + ' ' + rangeText + ' OF ' + total;
    }

    if (dom.slidePrevBtn) dom.slidePrevBtn.disabled = state.currentSlide === 0;
    if (dom.slideNextBtn) dom.slideNextBtn.disabled = state.currentSlide >= totalSlides - 1;

    renderDots(totalSlides);
  }

  function renderGrid(filtered) {
    if (!dom.galleryGrid) return;
    dom.galleryGrid.innerHTML = '';
    filtered.forEach((painting, idx) => {
      dom.galleryGrid.appendChild(buildArtCard(painting, filtered, idx));
    });
  }

  function goToSlide(index) {
    const filtered = getFilteredPaintings();
    const totalSlides = Math.max(1, Math.ceil(filtered.length / state.perSlide));
    const clamped = Math.max(0, Math.min(totalSlides - 1, index));
    if (clamped === state.currentSlide) return;

    state.currentSlide = clamped;
    if (dom.showcaseTrack) {
      dom.showcaseTrack.classList.add('is-switching');
      setTimeout(() => {
        renderSlideTrack(filtered);
        requestAnimationFrame(() => dom.showcaseTrack.classList.remove('is-switching'));
      }, 110);
    } else {
      renderSlideTrack(filtered);
    }
  }

  function initCarouselControls() {
    if (dom.slidePrevBtn) {
      dom.slidePrevBtn.addEventListener('click', () => goToSlide(state.currentSlide - 1));
    }
    if (dom.slideNextBtn) {
      dom.slideNextBtn.addEventListener('click', () => goToSlide(state.currentSlide + 1));
    }

    if (dom.viewSlideBtn && dom.viewGridBtn) {
      dom.viewSlideBtn.addEventListener('click', () => {
        state.viewMode = 'slide';
        dom.viewSlideBtn.classList.add('is-active');
        dom.viewSlideBtn.setAttribute('aria-pressed', 'true');
        dom.viewGridBtn.classList.remove('is-active');
        dom.viewGridBtn.setAttribute('aria-pressed', 'false');
        renderCollection();
      });

      dom.viewGridBtn.addEventListener('click', () => {
        state.viewMode = 'grid';
        dom.viewGridBtn.classList.add('is-active');
        dom.viewGridBtn.setAttribute('aria-pressed', 'true');
        dom.viewSlideBtn.classList.remove('is-active');
        dom.viewSlideBtn.setAttribute('aria-pressed', 'false');
        renderCollection();
      });
    }

    /* Keyboard arrow navigation when carousel focused */
    if (dom.slideShowcase) {
      dom.slideShowcase.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goToSlide(state.currentSlide - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goToSlide(state.currentSlide + 1);
        }
      });

      /* Swipe gesture > 48px */
      let startX = 0;
      let startY = 0;
      let tracking = false;

      dom.slideShowcase.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        startX = e.clientX;
        startY = e.clientY;
        tracking = true;
      });

      dom.slideShowcase.addEventListener('pointerup', (e) => {
        if (!tracking) return;
        tracking = false;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) goToSlide(state.currentSlide + 1);
          else goToSlide(state.currentSlide - 1);
        }
      });

      dom.slideShowcase.addEventListener('pointercancel', () => {
        tracking = false;
      });
    }

    /* Responsive per-slide update on resize */
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const nextPerSlide = getPerSlideCount();
        if (nextPerSlide !== state.perSlide) {
          const oldStart = state.currentSlide * state.perSlide;
          state.perSlide = nextPerSlide;
          state.currentSlide = Math.floor(oldStart / state.perSlide);
          if (state.viewMode === 'slide') renderCollection();
        }
      }, 120);
    });

    /* Gold Leaf feature spread jump button */
    if (dom.filterGoldBtn) {
      dom.filterGoldBtn.addEventListener('click', () => {
        setFilter('charcoal-gold');
        const target = document.getElementById('collection');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Direct Artwork Triggers (Hero, Spotlight, Studio Pill, Gold Leaf)
     ------------------------------------------------------------------------ */
  function initCutoutTriggers() {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-artwork]');
      if (!trigger) return;
      const artId = trigger.dataset.openArtwork;
      if (!artId || !PAINTING_MAP[artId]) return;

      const idx = PAINTINGS.findIndex((p) => p.id === artId);
      openLightbox(PAINTINGS, idx >= 0 ? idx : 0);
    });
  }

  /* ------------------------------------------------------------------------
     Accessible Full-Screen Lightbox Viewer
     ------------------------------------------------------------------------ */
  function resetZoom() {
    state.zoomed = false;
    state.panX = 0;
    state.panY = 0;
    if (dom.lightboxViewport) dom.lightboxViewport.classList.remove('is-zoomed', 'is-dragging');
    if (dom.lightboxFrameInner) dom.lightboxFrameInner.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';
    if (dom.lightboxZoomBtn) dom.lightboxZoomBtn.setAttribute('aria-pressed', 'false');
    if (dom.lightboxZoomLabel) dom.lightboxZoomLabel.textContent = 'Zoom 1.8×';
    if (dom.zoomIconPlus) dom.zoomIconPlus.style.display = '';
  }

  function applyZoomTransform() {
    if (!dom.lightboxFrameInner) return;
    if (!state.zoomed) {
      resetZoom();
      return;
    }
    dom.lightboxFrameInner.style.transform =
      'translate3d(' + state.panX + 'px, ' + state.panY + 'px, 0px) scale(1.8)';
  }

  function renderLightboxItem() {
    const item = state.lightboxList[state.lightboxIndex];
    if (!item) return;

    resetZoom();

    if (dom.lightboxImage) {
      dom.lightboxImage.src = item.image;
      dom.lightboxImage.alt = item.title + ', ' + item.mediumLabel + ' by Suman Srivastava';
    }
    if (dom.lightboxCatTop) dom.lightboxCatTop.textContent = 'CAT. ' + item.catalogNumber;
    if (dom.lightboxCounter) {
      dom.lightboxCounter.textContent = (state.lightboxIndex + 1) + ' / ' + state.lightboxList.length;
    }
    if (dom.lightboxCatalog) dom.lightboxCatalog.textContent = 'CAT. ' + item.catalogNumber;
    if (dom.lightboxMediumDot) dom.lightboxMediumDot.style.background = getMediumAccent(item.medium);
    if (dom.lightboxMediumName) dom.lightboxMediumName.textContent = getMediumName(item.medium);
    if (dom.lightboxTitle) dom.lightboxTitle.textContent = item.title;
    if (dom.lightboxMediumLabel) dom.lightboxMediumLabel.textContent = item.mediumLabel;
    if (dom.lightboxYear) dom.lightboxYear.textContent = item.year;
    if (dom.lightboxDimensions) dom.lightboxDimensions.textContent = item.dimensions;
    if (dom.lightboxStatus) dom.lightboxStatus.textContent = item.status || 'Original Work';
    if (dom.lightboxStory) dom.lightboxStory.textContent = item.story || '';

    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#artwork=' + encodeURIComponent(item.id));
    }
  }

  function openLightbox(list, index) {
    if (!dom.lightbox || !list || !list.length) return;
    state.lastFocused = document.activeElement;
    state.lightboxList = list.slice();
    state.lightboxIndex = Math.max(0, Math.min(list.length - 1, index));
    state.lightboxOpen = true;

    renderLightboxItem();

    dom.lightbox.hidden = false;
    dom.lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      dom.lightbox.classList.add('is-open');
      if (dom.lightboxCloseBtn) dom.lightboxCloseBtn.focus();
    });
  }

  function closeLightbox() {
    if (!dom.lightbox || !state.lightboxOpen) return;
    state.lightboxOpen = false;
    resetZoom();

    dom.lightbox.classList.remove('is-open');
    dom.lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (window.history && window.history.replaceState && window.location.hash.startsWith('#artwork=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    setTimeout(() => {
      if (!state.lightboxOpen) dom.lightbox.hidden = true;
    }, 240);

    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      state.lastFocused.focus();
    }
  }

  function stepLightbox(delta) {
    const len = state.lightboxList.length;
    if (!len) return;
    state.lightboxIndex = (state.lightboxIndex + delta + len) % len;
    renderLightboxItem();
  }

  function initLightbox() {
    if (!dom.lightbox) return;

    if (dom.lightboxCloseBtn) dom.lightboxCloseBtn.addEventListener('click', closeLightbox);
    if (dom.lightboxBackdrop) dom.lightboxBackdrop.addEventListener('click', closeLightbox);
    if (dom.lightboxPrevBtn) dom.lightboxPrevBtn.addEventListener('click', () => stepLightbox(-1));
    if (dom.lightboxNextBtn) dom.lightboxNextBtn.addEventListener('click', () => stepLightbox(1));

    if (dom.lightboxZoomBtn) {
      dom.lightboxZoomBtn.addEventListener('click', () => {
        if (state.zoomed) {
          resetZoom();
        } else {
          state.zoomed = true;
          dom.lightboxViewport.classList.add('is-zoomed');
          dom.lightboxZoomBtn.setAttribute('aria-pressed', 'true');
          if (dom.lightboxZoomLabel) dom.lightboxZoomLabel.textContent = 'Reset Zoom';
          if (dom.zoomIconPlus) dom.zoomIconPlus.style.display = 'none';
          applyZoomTransform();
        }
      });
    }

    /* Click viewport to toggle zoom + drag to pan when zoomed */
    if (dom.lightboxViewport) {
      let dragging = false;
      let moved = false;
      let startX = 0;
      let startY = 0;
      let originX = 0;
      let originY = 0;

      dom.lightboxViewport.addEventListener('pointerdown', (e) => {
        if (!state.zoomed) return;
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        originX = state.panX;
        originY = state.panY;
        dom.lightboxViewport.classList.add('is-dragging');
        if (dom.lightboxViewport.setPointerCapture) {
          dom.lightboxViewport.setPointerCapture(e.pointerId);
        }
      });

      dom.lightboxViewport.addEventListener('pointermove', (e) => {
        if (!dragging || !state.zoomed) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
        state.panX = Math.max(-320, Math.min(320, originX + dx));
        state.panY = Math.max(-320, Math.min(320, originY + dy));
        applyZoomTransform();
      });

      function endDrag() {
        dragging = false;
        dom.lightboxViewport.classList.remove('is-dragging');
      }

      dom.lightboxViewport.addEventListener('pointerup', (e) => {
        if (!state.zoomed) {
          state.zoomed = true;
          dom.lightboxViewport.classList.add('is-zoomed');
          if (dom.lightboxZoomBtn) dom.lightboxZoomBtn.setAttribute('aria-pressed', 'true');
          if (dom.lightboxZoomLabel) dom.lightboxZoomLabel.textContent = 'Reset Zoom';
          if (dom.zoomIconPlus) dom.zoomIconPlus.style.display = 'none';
          applyZoomTransform();
          return;
        }
        const wasMoved = moved;
        endDrag();
        if (!wasMoved && e.target.closest('#lightbox-viewport')) {
          resetZoom();
        }
      });

      dom.lightboxViewport.addEventListener('pointercancel', endDrag);
    }

    if (dom.lightboxCopyBtn) {
      dom.lightboxCopyBtn.addEventListener('click', () => {
        const item = state.lightboxList[state.lightboxIndex];
        if (!item) return;
        const base = window.location.href.split('#')[0];
        const url = base + '#artwork=' + encodeURIComponent(item.id);
        copyText(url, () => {
          showToast('Artwork link copied');
          if (dom.lightboxCopyLabel) {
            dom.lightboxCopyLabel.textContent = 'Copied!';
            setTimeout(() => {
              dom.lightboxCopyLabel.textContent = 'Copy Link';
            }, 1600);
          }
        });
      });
    }

    if (dom.lightboxInquireBtn) {
      dom.lightboxInquireBtn.addEventListener('click', () => {
        const item = state.lightboxList[state.lightboxIndex];
        closeLightbox();
        if (dom.inquiryArtwork && item) dom.inquiryArtwork.value = item.id;
        if (dom.inquiryMessage && item && !dom.inquiryMessage.value.trim()) {
          dom.inquiryMessage.value =
            'Hello Suman, I would love to learn more about "' + item.title + '" (Cat. ' + item.catalogNumber + ').';
        }
        const inquireSection = document.getElementById('inquire');
        if (inquireSection) inquireSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => {
          if (dom.inquiryName) dom.inquiryName.focus();
        }, 420);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (!state.lightboxOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      }
    });

    /* Deep link support on initial load */
    if (window.location.hash.startsWith('#artwork=')) {
      const targetId = decodeURIComponent(window.location.hash.replace('#artwork=', ''));
      const idx = PAINTINGS.findIndex((p) => p.id === targetId);
      if (idx >= 0) {
        setTimeout(() => openLightbox(PAINTINGS, idx), 160);
      }
    }
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onDone).catch(() => fallbackCopy(text, onDone));
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      if (onDone) onDone();
    } catch (_) {
      showToast('Copy unavailable — select text manually');
    }
    ta.remove();
  }

  /* ------------------------------------------------------------------------
     Band 6: Netlify Forms Inquiry Handler with Graceful Fallback
     ------------------------------------------------------------------------ */
  function initInquiryForm() {
    if (!dom.inquiryForm) return;
    let lastFormattedNote = '';

    function clearErrors() {
      [
        [dom.inquiryName, dom.errorName],
        [dom.inquiryEmail, dom.errorEmail],
        [dom.inquiryMessage, dom.errorMessage]
      ].forEach(([input, err]) => {
        if (input) input.classList.remove('is-invalid');
        if (err) err.textContent = '';
      });
    }

    function showError(input, errEl, message) {
      if (input) input.classList.add('is-invalid');
      if (errEl) errEl.textContent = message;
    }

    dom.inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();

      const name = dom.inquiryName ? dom.inquiryName.value.trim() : '';
      const email = dom.inquiryEmail ? dom.inquiryEmail.value.trim() : '';
      const message = dom.inquiryMessage ? dom.inquiryMessage.value.trim() : '';
      const artId = dom.inquiryArtwork ? dom.inquiryArtwork.value : 'general';
      const artwork = PAINTING_MAP[artId];
      const artLabel = artwork
        ? 'Cat. ' + artwork.catalogNumber + ' — ' + artwork.title + ' (' + artwork.mediumLabel + ')'
        : 'General Inquiry / Commission';

      let valid = true;
      if (!name) {
        showError(dom.inquiryName, dom.errorName, 'Please enter your name.');
        valid = false;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError(dom.inquiryEmail, dom.errorEmail, 'Please enter a valid email address.');
        valid = false;
      }
      if (!message || message.length < 6) {
        showError(dom.inquiryMessage, dom.errorMessage, 'Please write a short note or question.');
        valid = false;
      }
      if (!valid) return;

      lastFormattedNote =
        'Gallery Inquiry — Suman Srivastava Art\n' +
        'Artwork: ' + artLabel + '\n' +
        'From: ' + name + ' <' + email + '>\n\n' +
        message;

      if (dom.notePreview) dom.notePreview.textContent = lastFormattedNote;

      if (ARTIST.contactEmail && dom.mailtoNoteBtn) {
        dom.mailtoNoteBtn.href =
          'mailto:' + ARTIST.contactEmail +
          '?subject=' + encodeURIComponent('Gallery Inquiry: ' + artLabel) +
          '&body=' + encodeURIComponent(lastFormattedNote);
        dom.mailtoNoteBtn.hidden = false;
      }

      const formData = new FormData(dom.inquiryForm);
      const encoded = new URLSearchParams(formData).toString();

      if (dom.inquirySubmitBtn) {
        dom.inquirySubmitBtn.disabled = true;
        dom.inquirySubmitBtn.textContent = 'Sending…';
      }

      const isLocalPreview = window.location.protocol === 'file:';

      const finish = (delivered) => {
        if (dom.inquirySubmitBtn) {
          dom.inquirySubmitBtn.disabled = false;
          dom.inquirySubmitBtn.textContent = 'Send Inquiry';
        }
        dom.inquiryForm.hidden = true;
        if (dom.inquiryConfirmation) dom.inquiryConfirmation.hidden = false;

        if (delivered) {
          if (dom.confirmationTitle) dom.confirmationTitle.textContent = 'Inquiry Sent';
          if (dom.confirmationSub) {
            dom.confirmationSub.textContent =
              'Thank you for writing. Your message has been delivered to Suman Srivastava’s studio.';
          }
          showToast('Inquiry delivered');
        } else {
          if (dom.confirmationTitle) dom.confirmationTitle.textContent = 'Note Ready to Share';
          if (dom.confirmationSub) {
            dom.confirmationSub.textContent =
              'Direct form delivery is only active on the live Netlify host. Copy your formatted note below or send it on Instagram @' +
              (ARTIST.instagramHandle || 'kalabysuman') + '.';
          }
        }
      };

      if (isLocalPreview) {
        finish(false);
        return;
      }

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encoded
      })
        .then((res) => finish(res.ok))
        .catch(() => finish(false));
    });

    if (dom.copyNoteBtn) {
      dom.copyNoteBtn.addEventListener('click', () => {
        if (!lastFormattedNote) return;
        copyText(lastFormattedNote, () => showToast('Formatted note copied'));
      });
    }

    if (dom.newNoteBtn) {
      dom.newNoteBtn.addEventListener('click', () => {
        if (dom.inquiryConfirmation) dom.inquiryConfirmation.hidden = true;
        dom.inquiryForm.hidden = false;
        dom.inquiryForm.reset();
        clearErrors();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Cinematic Auto-Playing Exhibition Showreel
     ------------------------------------------------------------------------ */
  function buildShowreelSlides(mode) {
    if (mode === 'all') {
      return PAINTINGS.map((painting, i) => ({
        type: 'painting',
        duration: SHOWREEL_SLIDE_MS,
        painting,
        label: pad2(i + 1) + ' / ' + pad2(PAINTINGS.length)
      }));
    }

    const highlightPaintings = HIGHLIGHT_IDS.map((id) => PAINTING_MAP[id]).filter(Boolean);
    const total = highlightPaintings.length;
    const slides = [{
      type: 'intro',
      duration: SHOWREEL_INTRO_MS,
      label: 'INTRO'
    }];

    highlightPaintings.forEach((painting, i) => {
      slides.push({
        type: 'painting',
        duration: SHOWREEL_SLIDE_MS,
        painting,
        label: pad2(i + 1) + ' / ' + pad2(total)
      });
    });

    return slides;
  }

  function cancelShowreelLoop() {
    if (state.showreelRafId !== null) {
      cancelAnimationFrame(state.showreelRafId);
      state.showreelRafId = null;
    }
  }

  function preloadSlideImage(index) {
    const slides = state.showreelSlides;
    if (!slides.length) return;
    const target = slides[(index + slides.length) % slides.length];
    if (target && target.type === 'painting' && target.painting && target.painting.image) {
      const pre = new Image();
      pre.src = target.painting.image;
    }
  }

  function renderShowreelProgressBar() {
    if (!dom.showreelProgressBar) return;
    const slides = state.showreelSlides;
    dom.showreelProgressBar.innerHTML = '';
    dom.showreelProgressBar.classList.toggle('is-dense', slides.length > 15);

    slides.forEach((slide, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sr-segment';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === state.showreelIndex));
      btn.setAttribute(
        'aria-label',
        slide.type === 'intro'
          ? 'Jump to opening title card'
          : 'Jump to ' + slide.painting.title
      );

      const track = document.createElement('span');
      track.className = 'sr-segment-track';

      const fill = document.createElement('span');
      fill.className = 'sr-segment-fill';

      track.appendChild(fill);
      btn.appendChild(track);
      btn.addEventListener('click', () => goToShowreelSlide(idx));
      dom.showreelProgressBar.appendChild(btn);
    });

    updateShowreelProgressVisuals(0);
  }

  function updateShowreelProgressVisuals(activeFraction) {
    if (!dom.showreelProgressBar) return;
    const segments = dom.showreelProgressBar.children;
    for (let i = 0; i < segments.length; i += 1) {
      const seg = segments[i];
      const fill = seg.querySelector('.sr-segment-fill');
      const isDone = i < state.showreelIndex;
      const isCurrent = i === state.showreelIndex;
      seg.classList.toggle('is-done', isDone);
      seg.setAttribute('aria-selected', String(isCurrent));
      if (fill) {
        if (isDone) fill.style.transform = 'scaleX(1)';
        else if (isCurrent) fill.style.transform = 'scaleX(' + activeFraction.toFixed(4) + ')';
        else fill.style.transform = 'scaleX(0)';
      }
    }
  }

  function syncPlayButtonUI() {
    if (!dom.showreelModal) return;
    dom.showreelModal.classList.toggle('is-paused', !state.showreelPlaying);
    if (dom.showreelPlayBtn) {
      dom.showreelPlayBtn.setAttribute('aria-pressed', String(state.showreelPlaying));
      dom.showreelPlayBtn.setAttribute(
        'aria-label',
        state.showreelPlaying ? 'Pause showreel' : 'Play showreel'
      );
    }
    if (dom.showreelPlayIcon) dom.showreelPlayIcon.textContent = state.showreelPlaying ? '❚❚' : '▶';
    if (dom.showreelPlayLabel) dom.showreelPlayLabel.textContent = state.showreelPlaying ? 'Pause' : 'Play';
  }

  function applyKenBurns(frameEl, slideIndex) {
    if (!frameEl) return;
    frameEl.classList.remove('kb-0', 'kb-1', 'kb-2', 'kb-3');
    void frameEl.offsetWidth;
    frameEl.classList.add('kb-' + (slideIndex % 4));
  }

  function showCurrentShowreelSlide(immediate) {
    const slide = state.showreelSlides[state.showreelIndex];
    if (!slide) return;

    if (dom.showreelCounter) dom.showreelCounter.textContent = slide.label;

    if (slide.type === 'intro') {
      if (dom.showreelArtStage) dom.showreelArtStage.hidden = true;
      if (dom.showreelCaption) dom.showreelCaption.hidden = true;
      if (dom.showreelInspectBtn) dom.showreelInspectBtn.hidden = true;

      if (dom.showreelTitleCard) {
        dom.showreelTitleCard.hidden = false;
        dom.showreelTitleCard.setAttribute('aria-hidden', 'false');
        dom.showreelTitleCard.style.animation = 'none';
        void dom.showreelTitleCard.offsetWidth;
        dom.showreelTitleCard.style.animation = '';
      }

      preloadSlideImage(state.showreelIndex + 1);
      return;
    }

    const painting = slide.painting;
    if (dom.showreelTitleCard) {
      dom.showreelTitleCard.hidden = true;
      dom.showreelTitleCard.setAttribute('aria-hidden', 'true');
    }
    if (dom.showreelArtStage) dom.showreelArtStage.hidden = false;
    if (dom.showreelInspectBtn) dom.showreelInspectBtn.hidden = false;

    const incomingSlot = immediate
      ? state.showreelActiveSlot
      : (state.showreelActiveSlot === 'a' ? 'b' : 'a');
    const outgoingSlot = incomingSlot === 'a' ? 'b' : 'a';

    const incomingFrame = incomingSlot === 'a' ? dom.showreelFrameA : dom.showreelFrameB;
    const incomingImg = incomingSlot === 'a' ? dom.showreelImgA : dom.showreelImgB;
    const outgoingFrame = outgoingSlot === 'a' ? dom.showreelFrameA : dom.showreelFrameB;

    if (incomingImg) {
      incomingImg.src = painting.image;
      incomingImg.alt = painting.title + ', ' + painting.mediumLabel + ' by Suman Srivastava';
    }

    if (outgoingFrame && outgoingFrame !== incomingFrame) {
      outgoingFrame.classList.remove('is-active');
    }

    if (incomingFrame) {
      applyKenBurns(incomingFrame, state.showreelIndex);
      incomingFrame.classList.add('is-active');
    }

    state.showreelActiveSlot = incomingSlot;

    if (dom.showreelCaption) {
      dom.showreelCaption.hidden = false;
      dom.showreelCaption.style.animation = 'none';
      void dom.showreelCaption.offsetWidth;
      dom.showreelCaption.style.animation = '';
    }
    if (dom.showreelCat) dom.showreelCat.textContent = 'CAT. ' + painting.catalogNumber;
    if (dom.showreelMediumDot) dom.showreelMediumDot.style.background = getMediumAccent(painting.medium);
    if (dom.showreelMediumName) dom.showreelMediumName.textContent = getMediumName(painting.medium);
    if (dom.showreelYear) dom.showreelYear.textContent = painting.year;
    if (dom.showreelTitle) dom.showreelTitle.textContent = painting.title;
    if (dom.showreelStory) dom.showreelStory.textContent = painting.story || '';

    preloadSlideImage(state.showreelIndex + 1);
  }

  function showreelTick(now) {
    if (!state.showreelOpen || !state.showreelPlaying) {
      state.showreelRafId = null;
      return;
    }

    const slide = state.showreelSlides[state.showreelIndex];
    if (!slide) {
      state.showreelRafId = null;
      return;
    }

    const delta = Math.max(0, now - state.showreelLastTick);
    state.showreelLastTick = now;
    state.showreelElapsedMs += delta;

    const frac = Math.min(1, state.showreelElapsedMs / slide.duration);
    updateShowreelProgressVisuals(frac);

    if (state.showreelElapsedMs >= slide.duration) {
      state.showreelElapsedMs = 0;
      state.showreelIndex = (state.showreelIndex + 1) % state.showreelSlides.length;
      showCurrentShowreelSlide(false);
      updateShowreelProgressVisuals(0);
    }

    state.showreelRafId = requestAnimationFrame(showreelTick);
  }

  function startShowreelLoop() {
    cancelShowreelLoop();
    state.showreelPlaying = true;
    state.showreelLastTick = performance.now();
    syncPlayButtonUI();
    state.showreelRafId = requestAnimationFrame(showreelTick);
  }

  function pauseShowreelLoop() {
    cancelShowreelLoop();
    state.showreelPlaying = false;
    syncPlayButtonUI();
  }

  function toggleShowreelPlay() {
    if (!state.showreelOpen) return;
    if (state.showreelPlaying) pauseShowreelLoop();
    else startShowreelLoop();
  }

  function goToShowreelSlide(index) {
    const len = state.showreelSlides.length;
    if (!len) return;
    const prevWasIntro = state.showreelSlides[state.showreelIndex] && state.showreelSlides[state.showreelIndex].type === 'intro';
    state.showreelIndex = ((index % len) + len) % len;
    state.showreelElapsedMs = 0;
    state.showreelLastTick = performance.now();
    showCurrentShowreelSlide(prevWasIntro);
    updateShowreelProgressVisuals(0);
    if (state.showreelPlaying) {
      cancelShowreelLoop();
      state.showreelRafId = requestAnimationFrame(showreelTick);
    }
  }

  function setShowreelMode(mode) {
    if (mode !== 'highlights' && mode !== 'all') return;
    state.showreelMode = mode;
    state.showreelSlides = buildShowreelSlides(mode);
    state.showreelIndex = 0;
    state.showreelElapsedMs = 0;
    state.showreelLastTick = performance.now();

    if (dom.showreelModal) {
      dom.showreelModal.querySelectorAll('[data-reel-mode]').forEach((btn) => {
        const active = btn.dataset.reelMode === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    renderShowreelProgressBar();
    showCurrentShowreelSlide(true);
    if (state.showreelPlaying) {
      cancelShowreelLoop();
      state.showreelRafId = requestAnimationFrame(showreelTick);
    }
  }

  function openShowreel(triggerEl) {
    if (!dom.showreelModal) return;
    state.showreelLastFocused = triggerEl || document.activeElement;
    state.showreelOpen = true;
    state.showreelMode = 'highlights';
    state.showreelSlides = buildShowreelSlides('highlights');
    state.showreelIndex = 0;
    state.showreelElapsedMs = 0;
    state.showreelActiveSlot = 'a';

    dom.showreelModal.querySelectorAll('[data-reel-mode]').forEach((btn) => {
      const active = btn.dataset.reelMode === 'highlights';
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    renderShowreelProgressBar();
    showCurrentShowreelSlide(true);

    dom.showreelModal.hidden = false;
    dom.showreelModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      dom.showreelModal.classList.add('is-open');
      if (dom.showreelCloseBtn) dom.showreelCloseBtn.focus();
    });

    startShowreelLoop();
  }

  function closeShowreel(skipRestoreFocus) {
    if (!dom.showreelModal || !state.showreelOpen) return;
    state.showreelOpen = false;
    cancelShowreelLoop();
    state.showreelPlaying = false;
    syncPlayButtonUI();

    dom.showreelModal.classList.remove('is-open');
    dom.showreelModal.setAttribute('aria-hidden', 'true');
    if (!state.lightboxOpen) document.body.style.overflow = '';

    setTimeout(() => {
      if (!state.showreelOpen) dom.showreelModal.hidden = true;
    }, 300);

    if (!skipRestoreFocus && state.showreelLastFocused && typeof state.showreelLastFocused.focus === 'function') {
      state.showreelLastFocused.focus();
    }
  }

  function initShowreel() {
    if (!dom.showreelModal) return;

    const resolvedHighlightCount = HIGHLIGHT_IDS.filter((id) => Boolean(PAINTING_MAP[id])).length;
    dom.showreelModal.querySelectorAll('[data-reel-mode]').forEach((btn) => {
      if (btn.dataset.reelMode === 'highlights') {
        btn.textContent = 'Highlights (' + resolvedHighlightCount + ')';
      } else if (btn.dataset.reelMode === 'all') {
        btn.textContent = 'All ' + PAINTINGS.length;
      }
    });

    if (dom.heroTourTrigger) {
      dom.heroTourTrigger.addEventListener('click', () => openShowreel(dom.heroTourTrigger));
    }

    if (dom.studioTourTrigger) {
      dom.studioTourTrigger.addEventListener('click', () => openShowreel(dom.studioTourTrigger));
    }

    if (dom.drawerTourTrigger) {
      dom.drawerTourTrigger.addEventListener('click', () => {
        if (dom.drawerToggle && dom.drawer) {
          dom.drawerToggle.setAttribute('aria-expanded', 'false');
          dom.drawer.hidden = true;
        }
        openShowreel(dom.drawerToggle || dom.drawerTourTrigger);
      });
    }

    if (dom.showreelCloseBtn) dom.showreelCloseBtn.addEventListener('click', () => closeShowreel(false));
    if (dom.showreelBackdrop) dom.showreelBackdrop.addEventListener('click', () => closeShowreel(false));
    if (dom.showreelPlayBtn) dom.showreelPlayBtn.addEventListener('click', toggleShowreelPlay);
    if (dom.showreelPrevBtn) dom.showreelPrevBtn.addEventListener('click', () => goToShowreelSlide(state.showreelIndex - 1));
    if (dom.showreelNextBtn) dom.showreelNextBtn.addEventListener('click', () => goToShowreelSlide(state.showreelIndex + 1));

    dom.showreelModal.querySelectorAll('[data-reel-mode]').forEach((btn) => {
      btn.addEventListener('click', () => setShowreelMode(btn.dataset.reelMode));
    });

    if (dom.showreelInspectBtn) {
      dom.showreelInspectBtn.addEventListener('click', () => {
        const currentSlide = state.showreelSlides[state.showreelIndex];
        if (!currentSlide || currentSlide.type !== 'painting' || !currentSlide.painting) return;

        const targetPainting = currentSlide.painting;
        const paintingList = state.showreelSlides
          .filter((s) => s.type === 'painting' && s.painting)
          .map((s) => s.painting);
        const listIdx = paintingList.findIndex((p) => p.id === targetPainting.id);
        const opener = state.showreelLastFocused;

        closeShowreel(true);
        openLightbox(paintingList.length ? paintingList : PAINTINGS, listIdx >= 0 ? listIdx : 0);
        if (opener) state.lastFocused = opener;
      });
    }

    document.addEventListener('keydown', (e) => {
      if (!state.showreelOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeShowreel(false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToShowreelSlide(state.showreelIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToShowreelSlide(state.showreelIndex - 1);
      } else if (e.key === ' ' || e.code === 'Space') {
        const active = document.activeElement;
        const isOtherButton = active && active.tagName === 'BUTTON' && active !== dom.showreelPlayBtn;
        if (!isOtherButton) {
          e.preventDefault();
          toggleShowreelPlay();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Safe Scroll Reveals (with immediate check + 1600ms safety fallback)
     ------------------------------------------------------------------------ */
  function initReveals() {
    const items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    if (!items.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    document.documentElement.classList.add('reveal-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    items.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
        el.classList.add('is-visible');
      } else {
        observer.observe(el);
      }
    });

    /* Safety fallback: ensure zero sections ever stay stuck invisible */
    setTimeout(() => {
      items.forEach((el) => el.classList.add('is-visible'));
    }, 1600);
  }

  /* ------------------------------------------------------------------------
     Initialize All Modules
     ------------------------------------------------------------------------ */
  hydrateArtistMeta();
  initTopbar();
  renderFilters();
  updateSpotlight();
  renderCollection();
  initCarouselControls();
  initCutoutTriggers();
  initLightbox();
  initShowreel();
  initInquiryForm();
  initReveals();
})();
