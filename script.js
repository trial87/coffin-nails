'use strict';

(() => {
  /* ==========================================================================
     Coffin Nails — Hardened Studio Application Script
     - Frozen config (encapsulated inside IIFE; zero globals leaked on window)
     - Read-only images & Lightbox (zero file inputs or drag-drop uploads)
     - In-app browser breakout helper (Instagram / Facebook / TikTok WebViews)
     - Strict outbound URL allowlist + live DOM integrity guard
     - Clickjacking frame guard on production origins
     ========================================================================== */

  const SITE_CANONICAL_URL = 'https://trial87.github.io/coffin-nails/';

  const STUDIO_CONFIG = Object.freeze({
    studioName: 'Coffin Nails',
    specialistName: 'Kristin Tackett',
    city: 'Kingsport, Tennessee',

    bookingUrl: 'https://book.squareup.com/appointments/xodmbn3dr0j5xn/location/LEVC0820J9NPJ/services',
    facebookUrl: 'https://www.facebook.com/share/1FpADkuexw/',
    instagramHandle: '@coffin.nails84',
    instagramUrl: 'https://www.instagram.com/coffin.nails84?fqnt=b2ozYmg0MHB4MXgw',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=3616+Netherland+Inn+Rd,+Kingsport,+TN',
    designerUrl: 'https://trial87.github.io/coffin-nails-designer/',

    email: 'coffinnails84@yahoo.com',
    hoursLine1: 'Tuesday – Saturday: 10:00 AM – 6:00 PM',
    hoursLine2: 'Sunday & Monday: Closed',
    hoursLine3: 'By appointment',
    addressLine1: '3616 Netherland Inn Rd',
    addressLine2: 'Kingsport, Tennessee · Private Studio',
  });

  const ALLOWED_MAP_EMBED_SRC =
    'https://maps.google.com/maps?q=3616+Netherland+Inn+Rd,+Kingsport,+TN&t=&z=15&ie=UTF8&iwloc=&output=embed';

  const ALLOWED_EXTERNAL_URLS = Object.freeze(
    new Set([
      STUDIO_CONFIG.bookingUrl,
      STUDIO_CONFIG.facebookUrl,
      STUDIO_CONFIG.instagramUrl,
      STUDIO_CONFIG.mapsUrl,
      STUDIO_CONFIG.designerUrl,
      `mailto:${STUDIO_CONFIG.email}`,
      SITE_CANONICAL_URL,
    ])
  );

  const ALLOWED_GALLERY_SRCS = Object.freeze(
    new Set([
      'assets/work-01.jpg',
      'assets/work-02.jpg',
      'assets/work-03.jpg',
      'assets/work-04.jpg',
      'assets/work-05.jpg',
      'assets/work-06.jpg',
      'assets/work-07.jpg',
      'assets/work-08.jpg',
      'assets/work-09.jpg',
    ])
  );

  const ALLOWED_SECTION_IDS = Object.freeze(
    new Set(['philosophy', 'services', 'gallery', 'policies', 'book', 'heart'])
  );

  /* --------------------------------------------------------------------------
     0. Clickjacking Frame Guard (active on public production hosts)
     -------------------------------------------------------------------------- */
  function initFrameGuard() {
    const host = window.location.hostname || '';
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '';
    if (!isLocal && window.self !== window.top) {
      try {
        window.top.location.replace(SITE_CANONICAL_URL);
      } catch (_) {
        document.documentElement.style.display = 'none';
      }
    }
  }

  initFrameGuard();

  document.addEventListener('DOMContentLoaded', () => {
    applyStudioConfig();
    initDragDropBlocker();
    initInAppBrowserGuard();
    initHeaderAndMobileNav();
    initScrollSpy();
    initServiceFilters();
    initSpotlightCards();
    initReferralCopyLink();
    initPoliciesAccordion();
    initReadOnlyLightbox();
    initScrollReveals();
    initDomIntegrityGuard();

    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  });

  /* --------------------------------------------------------------------------
     1. Hydrate DOM from Frozen STUDIO_CONFIG (Allowlist-Verified)
     -------------------------------------------------------------------------- */
  function isAllowedUrl(url) {
    return typeof url === 'string' && ALLOWED_EXTERNAL_URLS.has(url);
  }

  function applyStudioConfig() {
    document.title = `${STUDIO_CONFIG.studioName} — Gel-Only Nail Studio | ${STUDIO_CONFIG.city}`;

    document.querySelectorAll('[data-config]').forEach((el) => {
      const key = el.getAttribute('data-config');
      if (key && Object.prototype.hasOwnProperty.call(STUDIO_CONFIG, key)) {
        el.textContent = STUDIO_CONFIG[key];
      }
    });

    document.querySelectorAll('[data-config-href]').forEach((el) => {
      const key = el.getAttribute('data-config-href');
      if (key && Object.prototype.hasOwnProperty.call(STUDIO_CONFIG, key)) {
        const targetUrl = STUDIO_CONFIG[key];
        if (isAllowedUrl(targetUrl)) {
          el.setAttribute('href', targetUrl);
          el.setAttribute('rel', 'noopener noreferrer');
          el.setAttribute('referrerpolicy', 'no-referrer');
        }
      }
    });

    document.querySelectorAll('[data-config-mailto]').forEach((el) => {
      const key = el.getAttribute('data-config-mailto');
      if (key && Object.prototype.hasOwnProperty.call(STUDIO_CONFIG, key)) {
        const mailto = `mailto:${STUDIO_CONFIG[key]}`;
        if (isAllowedUrl(mailto)) {
          el.setAttribute('href', mailto);
        }
      }
    });
  }

  /* --------------------------------------------------------------------------
     1b. Global Drag-and-Drop Blocker (Prevents File Drop Tampering / Nav)
     -------------------------------------------------------------------------- */
  function initDragDropBlocker() {
    const blockEvent = (event) => {
      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'none';
      }
    };
    window.addEventListener('dragover', blockEvent, false);
    window.addEventListener('drop', blockEvent, false);
  }

  /* --------------------------------------------------------------------------
     1c. In-App Browser Breakout Helper (Instagram / Facebook / TikTok WebViews)
     - Invisible in Safari, Chrome, Edge, Firefox
     - On Android: launches external browser via Android intent:// URL
     - On iOS: offers 1-tap Copy URL + clear "Tap ••• -> Open in external browser"
     -------------------------------------------------------------------------- */
  function initInAppBrowserGuard() {
    const ua = navigator.userAgent || '';
    const isInApp = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Messenger|BytedanceWebview|TikTok|Snapchat|Line\//i.test(ua);
    if (!isInApp) return;

    const banner = document.getElementById('browser-banner');
    const textEl = document.getElementById('browser-banner-text');
    const actionBtn = document.getElementById('browser-banner-action');
    const closeBtn = document.getElementById('browser-banner-close');
    if (!banner || !textEl || !actionBtn) return;

    const isAndroid = /Android/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua);

    if (isAndroid) {
      const intentUrl =
        'intent://trial87.github.io/coffin-nails/#Intent;scheme=https;action=android.intent.action.VIEW;S.browser_fallback_url=' +
        encodeURIComponent(SITE_CANONICAL_URL) +
        ';end';
      textEl.textContent = 'Open in Chrome or your main browser for the safest experience.';
      actionBtn.textContent = 'Open in Browser';
      actionBtn.setAttribute('href', intentUrl);
    } else if (isIOS) {
      textEl.textContent = 'Tap ••• (top-right) → Open in external browser, or copy the link for Safari.';
      actionBtn.textContent = 'Copy Link';
      actionBtn.setAttribute('href', SITE_CANONICAL_URL);
      actionBtn.addEventListener('click', (event) => {
        event.preventDefault();
        copyTextSafely(SITE_CANONICAL_URL);
        actionBtn.textContent = 'Copied!';
        showToast('Link copied! Paste in Safari to open securely.');
        setTimeout(() => {
          actionBtn.textContent = 'Copy Link';
        }, 2500);
      });
    }

    const syncBannerHeight = () => {
      if (banner.hidden) {
        document.body.classList.remove('has-browser-banner');
        document.documentElement.style.removeProperty('--banner-h');
        return;
      }
      const h = Math.ceil(banner.getBoundingClientRect().height);
      document.documentElement.style.setProperty('--banner-h', `${h}px`);
      document.body.classList.add('has-browser-banner');
    };

    banner.hidden = false;
    requestAnimationFrame(syncBannerHeight);
    window.addEventListener('resize', syncBannerHeight);

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        banner.hidden = true;
        syncBannerHeight();
      });
    }
  }

  /* --------------------------------------------------------------------------
     2. Header Scroll State & Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  function initHeaderAndMobileNav() {
    const header = document.getElementById('site-header');
    const toggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');

    const onScroll = () => {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    if (!toggle || !mobileMenu) return;

    const setMenuOpen = (isOpen) => {
      toggle.classList.toggle('is-active', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.classList.toggle('is-open', isOpen);
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
      document.body.classList.toggle('no-scroll', isOpen);
    };

    toggle.addEventListener('click', () => {
      setMenuOpen(!mobileMenu.classList.contains('is-open'));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     2b. Scroll-Spy Active Nav State (Allowlisted Section IDs Only)
     -------------------------------------------------------------------------- */
  function initScrollSpy() {
    const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link'));
    const sections = navLinks
      .map((link) => {
        const href = link.getAttribute('href') || '';
        const id = href.startsWith('#') ? href.slice(1) : '';
        return ALLOWED_SECTION_IDS.has(id) ? document.getElementById(id) : null;
      })
      .filter(Boolean);

    if (!sections.length || !('IntersectionObserver' in window)) return;

    const setActive = (id) => {
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  /* --------------------------------------------------------------------------
     3. Service Menu Category Filter (2D Sliding Pill + Stagger Animation)
     -------------------------------------------------------------------------- */
  function initServiceFilters() {
    const bar = document.getElementById('service-filter-bar');
    const slider = document.getElementById('service-filter-slider');
    const layout = document.getElementById('service-menu');
    const filterBtns = Array.from(document.querySelectorAll('[data-service-filter]'));
    const panels = Array.from(document.querySelectorAll('#service-menu > [data-category]'));

    if (!filterBtns.length || !panels.length) return;

    const moveSlider = (btn) => {
      if (!bar || !slider || !btn) return;
      const barRect = bar.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      slider.style.width = `${btnRect.width}px`;
      slider.style.height = `${btnRect.height}px`;
      slider.style.transform = `translate(${btnRect.left - barRect.left}px, ${btnRect.top - barRect.top}px)`;
      slider.classList.add('is-ready');
    };

    const animateVisible = () => {
      const targets = [];
      panels.forEach((panel) => {
        if (panel.classList.contains('is-hidden')) return;
        if (panel.classList.contains('art-tiers-panel')) {
          targets.push(...panel.querySelectorAll('.art-tier-card'));
        } else {
          targets.push(panel);
        }
      });

      targets.forEach((el, idx) => {
        el.classList.remove('is-animating');
        void el.offsetWidth;
        el.style.animationDelay = `${idx * 55}ms`;
        el.classList.add('is-animating');
      });
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-service-filter');

        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });

        moveSlider(btn);

        panels.forEach((panel) => {
          const category = panel.getAttribute('data-category');
          const show = target === 'all' || category === target;
          panel.classList.toggle('is-hidden', !show);
        });

        if (layout) {
          layout.classList.toggle('is-single', target === 'manicures' || target === 'extensions');
        }

        animateVisible();
      });
    });

    const activeBtn = filterBtns.find((b) => b.classList.contains('is-active')) || filterBtns[0];
    requestAnimationFrame(() => moveSlider(activeBtn));
    window.addEventListener('resize', () => {
      const current = filterBtns.find((b) => b.classList.contains('is-active')) || filterBtns[0];
      moveSlider(current);
    });
  }

  /* --------------------------------------------------------------------------
     3b. Subtle Cursor Spotlight Sheen on Pricing & Perk Cards
     -------------------------------------------------------------------------- */
  function initSpotlightCards() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const cards = document.querySelectorAll('.spotlight-card');
    cards.forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
    });
  }

  /* --------------------------------------------------------------------------
     3c. Refer a Friend — Copy Instagram Link & Open Instagram
     -------------------------------------------------------------------------- */
  function copyTextSafely(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).catch(() => copyTextFallback(value));
    } else {
      copyTextFallback(value);
    }
  }

  function copyTextFallback(value) {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
    } catch (_) {
      // Ignore copy failure in restricted contexts
    }
    document.body.removeChild(textarea);
  }

  function initReferralCopyLink() {
    const btn = document.getElementById('referral-copy-btn');
    if (!btn) return;

    const label = btn.querySelector('.referral-btn-label');
    let resetTimer = null;

    btn.addEventListener('click', () => {
      copyTextSafely(STUDIO_CONFIG.instagramUrl);

      if (label) {
        label.textContent = 'Link Copied!';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          label.textContent = 'Copy Link';
        }, 2400);
      }
      showToast('Instagram link copied! Opening Instagram...');
    });
  }

  /* --------------------------------------------------------------------------
     4. Policies Accordion
     -------------------------------------------------------------------------- */
  function initPoliciesAccordion() {
    const items = document.querySelectorAll('#policies-accordion .accordion-item');

    items.forEach((item) => {
      const trigger = item.querySelector('.accordion-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        const willOpen = !item.classList.contains('is-open');

        items.forEach((other) => {
          other.classList.remove('is-open');
          const btn = other.querySelector('.accordion-trigger');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        });

        if (willOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     5. Read-Only Gallery Lightbox (Strictly Locked to Official Lookbook Assets)
     -------------------------------------------------------------------------- */
  function initReadOnlyLightbox() {
    const galleryItems = Array.from(document.querySelectorAll('#gallery-grid .gallery-item'));
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTag = document.getElementById('lightbox-tag');
    const lightboxText = document.getElementById('lightbox-text');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');

    if (!galleryItems.length || !lightbox || !lightboxImg) return;

    let activeGalleryIndex = -1;

    const openLightbox = (index) => {
      const item = galleryItems[index];
      if (!item) return;

      const img = item.querySelector('.slot-img');
      const rawSrc = img ? img.getAttribute('src') : '';
      if (!rawSrc || !ALLOWED_GALLERY_SRCS.has(rawSrc)) return;

      activeGalleryIndex = index;
      lightboxImg.setAttribute('src', rawSrc);
      lightboxImg.setAttribute('alt', img.getAttribute('alt') || '');
      if (lightboxTag) lightboxTag.textContent = item.getAttribute('data-tag') || '';
      if (lightboxText) lightboxText.textContent = item.getAttribute('data-caption') || '';

      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');

      const showNav = galleryItems.length > 1;
      if (lightboxPrev) lightboxPrev.style.display = showNav ? 'grid' : 'none';
      if (lightboxNext) lightboxNext.style.display = showNav ? 'grid' : 'none';
    };

    const closeLightbox = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
      activeGalleryIndex = -1;
    };

    const stepLightbox = (delta) => {
      if (activeGalleryIndex === -1) return;
      const nextIndex = (activeGalleryIndex + delta + galleryItems.length) % galleryItems.length;
      openLightbox(nextIndex);
    };

    galleryItems.forEach((item, index) => {
      const slot = item.querySelector('.photo-slot');
      if (!slot) return;

      slot.addEventListener('click', () => openLightbox(index));
      slot.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openLightbox(index);
        }
      });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => stepLightbox(-1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => stepLightbox(1));

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (event) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') stepLightbox(-1);
      if (event.key === 'ArrowRight') stepLightbox(1);
    });
  }

  /* --------------------------------------------------------------------------
     6. Live DOM Integrity Guard
     - Locks every image src to its original authentic assets/* file
     - Locks every outbound booking/Instagram/email href to the verified allowlist
     - Immediately removes any injected file inputs, iframes, objects, or embeds
     -------------------------------------------------------------------------- */
  function initDomIntegrityGuard() {
    if (!('MutationObserver' in window)) return;

    const lockedImages = new WeakMap();
    document.querySelectorAll('img').forEach((img) => {
      if (img.id === 'lightbox-img') return;
      lockedImages.set(img, img.getAttribute('src') || '');
    });

    const lockedLinks = new WeakMap();
    document.querySelectorAll('a[data-config-href], a[data-config-mailto]').forEach((link) => {
      lockedLinks.set(link, link.getAttribute('href') || '');
    });

    const isForbiddenNode = (node) => {
      if (!node || node.nodeType !== 1) return false;
      const tag = node.tagName;
      if (tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED' || tag === 'BASE') return true;
      if (tag === 'INPUT' && (node.getAttribute('type') || '').toLowerCase() === 'file') return true;
      if (tag === 'SCRIPT') return true;
      return false;
    };

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes') {
          const target = mutation.target;

          if (target.tagName === 'IMG' && mutation.attributeName === 'src') {
            if (target.id === 'lightbox-img') {
              const current = target.getAttribute('src') || '';
              if (current !== '' && !ALLOWED_GALLERY_SRCS.has(current)) {
                target.setAttribute('src', '');
              }
            } else if (lockedImages.has(target)) {
              const expected = lockedImages.get(target);
              if (target.getAttribute('src') !== expected) {
                target.setAttribute('src', expected);
              }
            }
          }

          if (target.tagName === 'IFRAME' && mutation.attributeName === 'src') {
            if (target.id === 'studio-map-frame' && target.getAttribute('src') !== ALLOWED_MAP_EMBED_SRC) {
              target.setAttribute('src', ALLOWED_MAP_EMBED_SRC);
            }
          }

          if (target.tagName === 'A' && mutation.attributeName === 'href' && lockedLinks.has(target)) {
            const expectedHref = lockedLinks.get(target);
            if (target.getAttribute('href') !== expectedHref) {
              target.setAttribute('href', expectedHref);
            }
          }

          if (target.hasAttribute && target.hasAttribute('contenteditable')) {
            target.removeAttribute('contenteditable');
          }
        }

        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (isForbiddenNode(node) && node.parentNode) {
              node.parentNode.removeChild(node);
            }
          });
        }
      });
    });

    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['src', 'href', 'contenteditable'],
    });
  }

  /* --------------------------------------------------------------------------
     7. Toast Helper
     -------------------------------------------------------------------------- */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3600);
  }

  /* --------------------------------------------------------------------------
     8. Scroll Reveal Animations
     -------------------------------------------------------------------------- */
  function initScrollReveals() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }
})();
