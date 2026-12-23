/* ==========================================================================
   STUDIO_CONFIG — Edit your mother's real details in this single object.
   Every name, link, handle, hour, and location on the page updates automatically.
   ========================================================================== */

const STUDIO_CONFIG = {
  studioName: 'Coffin Nails',
  specialistName: 'Kristin Tackett',
  city: 'Kingsport, Tennessee',

  // Direct booking & social links
  bookingUrl: 'https://www.facebook.com/share/1FpADkuexw/', // Facebook booking link
  instagramHandle: '@coffin.nails84',
  instagramUrl: 'https://www.instagram.com/coffin.nails84?fqnt=b2ozYmg0MHB4MXgw',

  // Contact & location
  email: 'coffinnails84@yahoo.com',
  hoursLine1: 'Tuesday – Saturday: 10:00 AM – 6:00 PM',
  hoursLine2: 'Sunday & Monday: Closed',
  hoursLine3: 'By appointment',
  addressLine1: 'Kingsport, Tennessee',
  addressLine2: '3616 Netherland Inn Rd',
};

document.addEventListener('DOMContentLoaded', () => {
  applyStudioConfig();
  initHeaderAndMobileNav();
  initScrollSpy();
  initServiceFilters();
  initSpotlightCards();
  initReferralCopyLink();
  initPoliciesAccordion();
  initPhotoSlotsAndLightbox();
  initScrollReveals();

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});

/* --------------------------------------------------------------------------
   1. Hydrate DOM from STUDIO_CONFIG
   -------------------------------------------------------------------------- */
function applyStudioConfig() {
  const configMap = { ...STUDIO_CONFIG };

  document.title = `${STUDIO_CONFIG.studioName} — Gel-Only Nail Studio | ${STUDIO_CONFIG.city}`;

  document.querySelectorAll('[data-config]').forEach((el) => {
    const key = el.getAttribute('data-config');
    if (key && configMap[key]) {
      el.textContent = configMap[key];
    }
  });

  document.querySelectorAll('[data-config-href]').forEach((el) => {
    const key = el.getAttribute('data-config-href');
    if (key && configMap[key]) {
      el.setAttribute('href', configMap[key]);
    }
  });

  document.querySelectorAll('[data-config-mailto]').forEach((el) => {
    const key = el.getAttribute('data-config-mailto');
    if (key && configMap[key]) {
      el.setAttribute('href', `mailto:${configMap[key]}`);
    }
  });
}

/* --------------------------------------------------------------------------
   2. Header scroll state & Mobile Navigation Drawer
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
   2b. Scroll-Spy Active Nav State
   -------------------------------------------------------------------------- */
function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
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
   3. Service Menu Category Filter (Sliding Pill + Stagger Animation)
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
      void el.offsetWidth; // trigger reflow for smooth re-entry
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
function initReferralCopyLink() {
  const btn = document.getElementById('referral-copy-btn');
  if (!btn) return;

  const label = btn.querySelector('.referral-btn-label');
  let resetTimer = null;

  const copyFallback = (value) => {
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
  };

  btn.addEventListener('click', () => {
    const url = STUDIO_CONFIG.instagramUrl;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => copyFallback(url));
    } else {
      copyFallback(url);
    }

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
   6. User-Provided Photo Slots (Drag/Drop + Live Preview) & Lightbox
   - Automatically reveals real files placed in assets/
   - When a slot is empty, clicking or dropping an image previews it live
   - Clicking a filled gallery slot opens the keyboard-accessible lightbox
   -------------------------------------------------------------------------- */
function initPhotoSlotsAndLightbox() {
  const slots = Array.from(document.querySelectorAll('.photo-slot'));
  const fileInput = document.getElementById('slot-file-input');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTag = document.getElementById('lightbox-tag');
  const lightboxText = document.getElementById('lightbox-text');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activeSlotForUpload = null;
  let activeGalleryIndex = -1;

  const markSlotLoaded = (slot) => {
    slot.classList.add('has-image');
  };

  const markSlotEmpty = (slot) => {
    slot.classList.remove('has-image');
  };

  const previewFileInSlot = (slot, file) => {
    if (!file || !file.type.startsWith('image/')) {
      showToast('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }
    const img = slot.querySelector('.slot-img');
    if (!img) return;
    if (img.dataset.objectUrl) {
      URL.revokeObjectURL(img.dataset.objectUrl);
    }
    const url = URL.createObjectURL(file);
    img.dataset.objectUrl = url;
    img.src = url;
    markSlotLoaded(slot);
    showToast(`Preview loaded for ${slot.getAttribute('data-label') || 'slot'}. Save to assets/ to make it permanent.`);
  };

  const getVisibleFilledGalleryItems = () => {
    return Array.from(document.querySelectorAll('#gallery-grid .gallery-item:not(.is-hidden)')).filter(
      (item) => item.querySelector('.photo-slot.has-image')
    );
  };

  const openLightbox = (galleryItem) => {
    if (!lightbox || !lightboxImg) return;
    const filled = getVisibleFilledGalleryItems();
    const index = filled.indexOf(galleryItem);
    if (index === -1) return;

    activeGalleryIndex = index;
    const img = galleryItem.querySelector('.slot-img');
    lightboxImg.src = img ? img.currentSrc || img.src : '';
    lightboxImg.alt = img ? img.alt : '';
    if (lightboxTag) lightboxTag.textContent = galleryItem.getAttribute('data-tag') || '';
    if (lightboxText) lightboxText.textContent = galleryItem.getAttribute('data-caption') || '';

    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');

    const showNav = filled.length > 1;
    if (lightboxPrev) lightboxPrev.style.display = showNav ? 'grid' : 'none';
    if (lightboxNext) lightboxNext.style.display = showNav ? 'grid' : 'none';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    activeGalleryIndex = -1;
  };

  const stepLightbox = (delta) => {
    const filled = getVisibleFilledGalleryItems();
    if (!filled.length || activeGalleryIndex === -1) return;
    const nextIndex = (activeGalleryIndex + delta + filled.length) % filled.length;
    openLightbox(filled[nextIndex]);
  };

  slots.forEach((slot) => {
    const img = slot.querySelector('.slot-img');
    if (img) {
      if (img.complete && img.naturalWidth > 0) {
        markSlotLoaded(slot);
      } else {
        img.addEventListener('load', () => {
          if (img.naturalWidth > 0) markSlotLoaded(slot);
        });
        img.addEventListener('error', () => {
          markSlotEmpty(slot);
        });
      }
    }

    const handleActivate = () => {
      const galleryItem = slot.closest('.gallery-item');
      if (slot.classList.contains('has-image') && galleryItem) {
        openLightbox(galleryItem);
        return;
      }
      if (fileInput) {
        activeSlotForUpload = slot;
        fileInput.value = '';
        fileInput.click();
      }
    };

    slot.addEventListener('click', handleActivate);
    slot.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleActivate();
      }
    });

    // Drag-and-drop photo preview directly onto any slot
    slot.addEventListener('dragover', (event) => {
      event.preventDefault();
      slot.classList.add('is-dragover');
    });

    slot.addEventListener('dragleave', () => {
      slot.classList.remove('is-dragover');
    });

    slot.addEventListener('drop', (event) => {
      event.preventDefault();
      slot.classList.remove('is-dragover');
      const file = event.dataTransfer && event.dataTransfer.files[0];
      if (file) previewFileInSlot(slot, file);
    });
  });

  if (fileInput) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (file && activeSlotForUpload) {
        previewFileInSlot(activeSlotForUpload, file);
      }
      activeSlotForUpload = null;
    });
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => stepLightbox(1));

  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') stepLightbox(-1);
    if (event.key === 'ArrowRight') stepLightbox(1);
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
  }, 3800);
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
