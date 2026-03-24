/**
 * EliteDrive — Luxury Chauffeur Service
 * Main JavaScript v1.0
 */

'use strict';

// ============================================
// UTILITY FUNCTIONS
// ============================================

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

function generateBookingRef() {
  const num = Math.floor(Math.random() * 9000) + 1000;
  const year = new Date().getFullYear();
  return `ELD-${year}-${num}`;
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ============================================
// ANNOUNCEMENT BAR
// ============================================

function initAnnouncementBar() {
  const bar = $('.announcement-bar');
  const closeBtn = $('.ann-close');
  if (!bar || !closeBtn) return;

  // Check if already closed in session
  if (sessionStorage.getItem('annBarClosed')) {
    bar.style.display = 'none';
    return;
  }

  closeBtn.addEventListener('click', () => {
    bar.style.height = bar.offsetHeight + 'px';
    bar.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      bar.style.transition = 'height 0.3s ease, padding 0.3s ease, opacity 0.3s ease';
      bar.style.height = '0';
      bar.style.padding = '0';
      bar.style.opacity = '0';
    });
    setTimeout(() => {
      bar.style.display = 'none';
    }, 300);
    sessionStorage.setItem('annBarClosed', 'true');
  });
}

// ============================================
// HEADER SCROLL EFFECT
// ============================================

function initHeaderScroll() {
  const header = $('#header');
  if (!header) return;

  const onScroll = debounce(() => {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, 10);

  window.addEventListener('scroll', onScroll, { passive: true });
}

// ============================================
// MOBILE MENU
// ============================================

function initMobileMenu() {
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  const mobileOverlay = $('#mobileOverlay');
  const mobileClose = $('#mobileClose');
  const mobileLinks = $$('#mobileMenu a');

  if (!hamburger || !mobileMenu) return;

  function openMenu() {
    mobileMenu.classList.add('active');
    mobileOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    hamburger.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    mobileMenu.classList.remove('active');
    mobileOverlay.classList.remove('active');
    document.body.style.overflow = '';
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', openMenu);
  mobileClose.addEventListener('click', closeMenu);
  mobileOverlay.addEventListener('click', closeMenu);

  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

// ============================================
// BOOKING TABS
// ============================================

function initBookingTabs() {
  const tabBtns = $$('.tab-btn');
  const tabContents = $$('.tab-content');

  if (!tabBtns.length) return;

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;

      // Update buttons
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Update content
      tabContents.forEach(content => {
        content.classList.remove('active');
        if (content.id === `tab-${targetTab}`) {
          content.classList.add('active');
        }
      });
    });
  });
}

// ============================================
// FORM VALIDATION & SUBMISSION
// ============================================

function validateForm(form) {
  let isValid = true;

  // Clear previous errors
  form.querySelectorAll('.field-error').forEach(el => el.remove());
  form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));

  const requiredFields = form.querySelectorAll('[required]');

  requiredFields.forEach(field => {
    let value = field.value.trim();
    let valid = true;
    let message = '';

    if (!value) {
      valid = false;
      message = 'This field is required';
    } else if (field.type === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        valid = false;
        message = 'Please enter a valid email address';
      }
    } else if (field.type === 'tel') {
      const phoneRegex = /^[\+]?[\d\s\-\(\)]{7,15}$/;
      if (!phoneRegex.test(value)) {
        valid = false;
        message = 'Please enter a valid phone number';
      }
    } else if (field.type === 'checkbox' && !field.checked) {
      valid = false;
      message = 'You must accept the privacy policy';
    } else if (field.type === 'date') {
      const selectedDate = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        valid = false;
        message = 'Please select a future date';
      }
    }

    if (!valid) {
      isValid = false;
      field.classList.add('error');

      const errorEl = document.createElement('span');
      errorEl.className = 'field-error';
      errorEl.innerHTML = `<i class="fa fa-circle-exclamation"></i> ${message}`;

      const parent = field.closest('.form-group') || field.parentElement;
      parent.appendChild(errorEl);
    }
  });

  return isValid;
}

function initBookingForms() {
  const forms = $$('.booking-form');

  forms.forEach(form => {
    // Set min date to today for date inputs
    const dateInputs = form.querySelectorAll('input[type="date"]');
    dateInputs.forEach(input => {
      const today = new Date().toISOString().split('T')[0];
      input.min = today;
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!validateForm(form)) return;

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      // Loading state
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Sending...';

      // Collect form data
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      try {
        // SIMULATED API call — replace with your actual endpoint
        await new Promise(resolve => setTimeout(resolve, 1800));

        // Success: show modal
        const ref = generateBookingRef();
        $('#bookingRef').textContent = ref;
        showSuccessModal();

        // Reset form
        form.reset();

        // Send confirmation email (would be handled server-side)
        console.log('Booking data:', { ...data, reference: ref });

      } catch (error) {
        console.error('Booking error:', error);
        showNotification('error', 'Something went wrong. Please call us directly or try again.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });

    // Real-time validation feedback on blur
    form.querySelectorAll('input, select, textarea').forEach(field => {
      field.addEventListener('blur', () => {
        if (field.classList.contains('error')) {
          const parent = field.closest('.form-group') || field.parentElement;
          const existingError = parent.querySelector('.field-error');
          if (existingError) existingError.remove();
          field.classList.remove('error');

          if (field.required && !field.value.trim()) {
            field.classList.add('error');
            const errorEl = document.createElement('span');
            errorEl.className = 'field-error';
            errorEl.innerHTML = '<i class="fa fa-circle-exclamation"></i> This field is required';
            parent.appendChild(errorEl);
          }
        }
      });
    });
  });
}

// ============================================
// SUCCESS MODAL
// ============================================

function showSuccessModal() {
  const modal = $('#successModal');
  if (!modal) return;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function initSuccessModal() {
  const closeBtn = $('#closeModal');
  const modal = $('#successModal');
  if (!closeBtn || !modal) return;

  closeBtn.addEventListener('click', () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
}

// ============================================
// NOTIFICATION TOAST
// ============================================

function showNotification(type, message) {
  const existing = $('.notification-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `notification-toast notification-${type}`;
  toast.style.cssText = `
    position: fixed;
    top: 90px;
    right: 24px;
    z-index: 1300;
    background: ${type === 'error' ? '#ef4444' : '#10b981'};
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    font-size: 0.875rem;
    font-weight: 500;
    box-shadow: 0 8px 32px rgba(0,0,0,0.3);
    max-width: 360px;
    display: flex;
    align-items: center;
    gap: 10px;
    transform: translateX(400px);
    transition: transform 0.4s cubic-bezier(0.4,0,0.2,1);
  `;
  toast.innerHTML = `
    <i class="fa ${type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}"></i>
    ${message}
  `;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.transform = 'translateX(0)';
  });

  setTimeout(() => {
    toast.style.transform = 'translateX(400px)';
    setTimeout(() => toast.remove(), 400);
  }, 5000);
}

// ============================================
// FLEET FILTER
// ============================================

function initFleetFilter() {
  const filterBtns = $$('.filter-btn');
  const fleetCards = $$('.fleet-card');

  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Filter cards
      fleetCards.forEach((card, index) => {
        const category = card.dataset.category;
        const show = filter === 'all' || category === filter;

        if (show) {
          card.classList.remove('hidden');
          card.style.animation = `fadeInUp 0.4s ease ${index * 0.08}s forwards`;
          card.style.opacity = '0';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

// ============================================
// REVIEWS SLIDER (AUTO-SCROLL)
// ============================================

function initReviewsScroll() {
  // Reviews are already in a grid — add smooth scroll enhancement
  const grid = $('#reviewsGrid');
  if (!grid) return;

  // Simple highlight on visibility
  const cards = grid.querySelectorAll('.review-card');

  if (!window.IntersectionObserver) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'fadeInUp 0.5s ease forwards';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  cards.forEach(card => {
    card.style.opacity = '0';
    observer.observe(card);
  });
}

// ============================================
// SCROLL ANIMATIONS
// ============================================

function initScrollAnimations() {
  if (!window.IntersectionObserver) return;

  const targets = $$('.service-card, .why-item, .fleet-card, .step, .offer-card, .location-card');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = (entry.target.dataset.delay || 0) * 0.1;
        entry.target.style.animation = `fadeInUp 0.5s ease ${delay}s forwards`;
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  targets.forEach((el, i) => {
    el.style.opacity = '0';
    el.dataset.delay = i;
    observer.observe(el);
  });
}

// ============================================
// COOKIE BANNER
// ============================================

function initCookieBanner() {
  const banner = $('#cookieBanner');
  const acceptBtn = $('#cookieAccept');
  const declineBtn = $('#cookieDecline');

  if (!banner) return;

  // Only show if not already decided
  const cookieConsent = localStorage.getItem('cookieConsent');
  if (!cookieConsent) {
    setTimeout(() => {
      banner.classList.add('visible');
    }, 1500);
  }

  if (acceptBtn) {
    acceptBtn.addEventListener('click', () => {
      localStorage.setItem('cookieConsent', 'accepted');
      banner.classList.remove('visible');

      // Initialize analytics after consent
      initAnalytics();
    });
  }

  if (declineBtn) {
    declineBtn.addEventListener('click', () => {
      localStorage.setItem('cookieConsent', 'declined');
      banner.classList.remove('visible');
    });
  }
}

// ============================================
// ANALYTICS (placeholder — activate after cookie consent)
// ============================================

function initAnalytics() {
  // Replace UA-XXXXXXXXX with your actual GA4 Measurement ID
  const GA_ID = 'G-XXXXXXXXXX';

  if (typeof gtag === 'undefined') {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', GA_ID);
  }
}

// ============================================
// BACK TO TOP
// ============================================

function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', debounce(() => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, 50), { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ============================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// ============================================

function initSmoothScroll() {
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = $(href);
      if (!target) return;

      e.preventDefault();

      const headerH = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--header-h')) || 72;
      const targetPos = target.getBoundingClientRect().top + window.scrollY - headerH - 20;

      window.scrollTo({ top: targetPos, behavior: 'smooth' });
    });
  });
}

// ============================================
// PHONE CLICK TRACKING
// ============================================

function initPhoneTracking() {
  $$('a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', () => {
      // GTM event
      if (typeof dataLayer !== 'undefined') {
        dataLayer.push({
          event: 'phone_click',
          event_category: 'contact',
          event_label: link.href
        });
      }
    });
  });
}

// ============================================
// LAZY LOAD ENHANCEMENT
// ============================================

function initLazyLoad() {
  if ('loading' in HTMLImageElement.prototype) {
    // Native lazy loading supported
    return;
  }

  // Fallback for older browsers
  if (!window.IntersectionObserver) return;

  const lazyImages = $$('img[loading="lazy"]');

  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src || img.src;
        imageObserver.unobserve(img);
      }
    });
  }, { rootMargin: '50px' });

  lazyImages.forEach(img => imageObserver.observe(img));
}

// ============================================
// HERO PARALLAX (subtle, performance-safe)
// ============================================

function initParallax() {
  const heroImg = $('.hero-img');
  if (!heroImg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Only enable on desktop
  if (window.innerWidth < 1024) return;

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled < window.innerHeight) {
      heroImg.style.transform = `translateY(${scrolled * 0.3}px)`;
    }
  }, { passive: true });
}

// ============================================
// DATE/TIME DEFAULTS
// ============================================

function initDateDefaults() {
  const dateInputs = $$('input[type="date"]');
  const timeInputs = $$('input[type="time"]');

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDate = tomorrow.toISOString().split('T')[0];

  dateInputs.forEach(input => {
    const today = new Date().toISOString().split('T')[0];
    input.min = today;
    if (!input.value) input.value = defaultDate;
  });

  timeInputs.forEach(input => {
    if (!input.value) input.value = '09:00';
  });
}

// ============================================
// STICKY BAR VISIBILITY
// ============================================

function initStickyBar() {
  const stickyBar = $('.sticky-mobile-bar');
  const cookieBanner = $('#cookieBanner');
  if (!stickyBar) return;

  // Adjust bottom if cookie banner is visible
  const observer = new MutationObserver(() => {
    if (cookieBanner && cookieBanner.classList.contains('visible')) {
      stickyBar.style.bottom = cookieBanner.offsetHeight + 'px';
    } else {
      stickyBar.style.bottom = '0';
    }
  });

  if (cookieBanner) {
    observer.observe(cookieBanner, { attributes: true });
  }
}

// ============================================
// INIT ALL
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initAnnouncementBar();
  initHeaderScroll();
  initMobileMenu();
  initBookingTabs();
  initBookingForms();
  initSuccessModal();
  initFleetFilter();
  initScrollAnimations();
  initReviewsScroll();
  initCookieBanner();
  initBackToTop();
  initSmoothScroll();
  initPhoneTracking();
  initLazyLoad();
  initParallax();
  initDateDefaults();
  initStickyBar();

  console.log('🚗 EliteDrive website loaded successfully');
});

// Performance: avoid layout thrashing
window.addEventListener('load', () => {
  document.body.classList.add('loaded');
});