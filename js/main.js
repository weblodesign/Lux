/**
 * Studio Lux — Hair Atelier (Demo Portfolio)
 * Čist Vanilla JavaScript bez eksternih biblioteka
 */

document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     0. DEMO BANNER (sessionStorage) & HEADER OFFSET
     ======================================================================== */
  const demoBanner = document.getElementById('demo-banner');
  const closeBannerBtn = document.getElementById('close-demo-banner');
  const header = document.getElementById('main-header');

  if (sessionStorage.getItem('sl_demo_banner_closed') === 'true' && demoBanner) {
    demoBanner.classList.add('is-hidden');
  }

  const updateHeaderPosition = () => {
    if (!header) return;
    if (demoBanner && !demoBanner.classList.contains('is-hidden')) {
      header.style.top = `${demoBanner.offsetHeight}px`;
    } else {
      header.style.top = '0px';
    }
  };

  updateHeaderPosition();
  window.addEventListener('resize', updateHeaderPosition);

  if (closeBannerBtn && demoBanner) {
    closeBannerBtn.addEventListener('click', () => {
      demoBanner.classList.add('is-hidden');
      sessionStorage.setItem('sl_demo_banner_closed', 'true');
      updateHeaderPosition();
    });
  }

  /* ========================================================================
     1. STICKY HEADER, PARALLAX & BACK TO TOP
     ======================================================================== */
  const heroParallax = document.getElementById('hero-parallax');
  const aboutParallax = document.getElementById('about-parallax');
  const backToTopBtn = document.getElementById('back-to-top');

  const onScroll = () => {
    const scrollY = window.scrollY;

    // Promena stila header-a pri skrolovanju
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 60);
    }

    // Back-to-top vidljivost
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', scrollY > 550);
    }

    // Parallax efekat na Hero pozadini
    if (heroParallax && scrollY < window.innerHeight * 1.2) {
      heroParallax.style.transform = `translate3d(0, ${scrollY * 0.28}px, 0)`;
    }

    // Suptilan parallax na slici u sekciji "O nama"
    if (aboutParallax && aboutParallax.parentElement) {
      const rect = aboutParallax.parentElement.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const offset = (rect.top / window.innerHeight) * -35;
        aboutParallax.style.transform = `translate3d(0, ${offset}px, 0)`;
      }
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ========================================================================
     2. MOBILNI HAMBURGER MENI & OVERLAY LOCK
     ======================================================================== */
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const primaryNav = document.getElementById('primary-nav');
  const modal = document.getElementById('booking-modal');
  const lightbox = document.getElementById('lightbox');

  const syncBodyScrollLock = () => {
    const navOpen = Boolean(primaryNav && primaryNav.classList.contains('is-open'));
    const modalOpen = Boolean(modal && !modal.hidden);
    const lightboxOpen = Boolean(lightbox && !lightbox.hidden);
    document.body.style.overflow = navOpen || modalOpen || lightboxOpen ? 'hidden' : '';
  };

  const setMenuState = (open) => {
    if (!hamburgerBtn || !primaryNav) return;
    primaryNav.classList.toggle('is-open', open);
    hamburgerBtn.classList.toggle('is-active', open);
    hamburgerBtn.setAttribute('aria-expanded', String(open));
    syncBodyScrollLock();
  };

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = primaryNav.classList.contains('is-open');
      setMenuState(!isOpen);
    });
  }

  document.querySelectorAll('.nav__link').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  /* ========================================================================
     3. SCROLL REVEAL (IntersectionObserver — fade-up)
     ======================================================================== */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ========================================================================
     4. LIGHTBOX GALERIJA (Otvaranje, zatvaranje, next/prev, ESC)
     ======================================================================== */
  const galleryItems = Array.from(document.querySelectorAll('.masonry-item'));
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');
  let activeImgIndex = 0;

  const openLightbox = (index) => {
    if (!lightbox || !galleryItems.length || !lightboxImg) return;
    activeImgIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[activeImgIndex];
    const img = item.querySelector('img');
    const title = item.querySelector('.masonry-item__overlay span');
    if (!img) return;

    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    if (lightboxCaption) {
      lightboxCaption.textContent = title ? title.textContent : img.alt;
    }
    lightbox.hidden = false;
    syncBodyScrollLock();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    syncBodyScrollLock();
  };

  galleryItems.forEach((item, idx) => {
    item.addEventListener('click', () => openLightbox(idx));
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => openLightbox(activeImgIndex - 1));
  if (lbNext) lbNext.addEventListener('click', () => openLightbox(activeImgIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* ========================================================================
     5. TESTIMONIAL SLIDER (Auto-rotate + strelice + dots)
     ======================================================================== */
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.slider__dot');
  const prevSlideBtn = document.getElementById('prev-slide');
  const nextSlideBtn = document.getElementById('next-slide');
  let currentSlide = 0;
  let autoSlideTimer;

  const goToSlide = (idx) => {
    if (!slides.length) return;
    currentSlide = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === currentSlide));
    dots.forEach((d, i) => d.classList.toggle('is-active', i === currentSlide));
  };

  const restartAutoSlide = () => {
    clearInterval(autoSlideTimer);
    autoSlideTimer = setInterval(() => goToSlide(currentSlide + 1), 6000);
  };

  if (slides.length) {
    if (prevSlideBtn) {
      prevSlideBtn.addEventListener('click', () => {
        goToSlide(currentSlide - 1);
        restartAutoSlide();
      });
    }
    if (nextSlideBtn) {
      nextSlideBtn.addEventListener('click', () => {
        goToSlide(currentSlide + 1);
        restartAutoSlide();
      });
    }
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        goToSlide(parseInt(dot.dataset.slide, 10));
        restartAutoSlide();
      });
    });
    restartAutoSlide();
  }

  /* ========================================================================
     6. MODAL ZA ZAKAZIVANJE TERMINA
     ======================================================================== */
  const modalBackdrop = document.getElementById('modal-backdrop');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const openModalBtns = document.querySelectorAll('.open-modal-btn');

  const openModal = (e) => {
    if (e) e.preventDefault();
    setMenuState(false);
    if (!modal) return;
    modal.hidden = false;
    syncBodyScrollLock();
    const firstInput = modal.querySelector('input');
    if (firstInput) firstInput.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    syncBodyScrollLock();
  };

  openModalBtns.forEach((btn) => btn.addEventListener('click', openModal));
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

  // Tastatura (ESC / strelice)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) closeLightbox();
      if (modal && !modal.hidden) closeModal();
      if (primaryNav && primaryNav.classList.contains('is-open')) setMenuState(false);
    }
    if (lightbox && !lightbox.hidden) {
      if (e.key === 'ArrowLeft') openLightbox(activeImgIndex - 1);
      if (e.key === 'ArrowRight') openLightbox(activeImgIndex + 1);
    }
  });

  /* ========================================================================
     7. VALIDACIJA FORMI (Kontakt & Modal)
     ======================================================================== */
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const attachValidation = (formId, fieldConfigs, successId) => {
    const form = document.getElementById(formId);
    const successEl = document.getElementById(successId);
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      if (successEl) successEl.hidden = true;

      fieldConfigs.forEach(({ id, errId, type, message }) => {
        const field = document.getElementById(id);
        const err = document.getElementById(errId);
        if (!field || !err) return;

        const value = field.value.trim();
        let ok = Boolean(value);
        if (ok && type === 'email') ok = emailRegex.test(value);

        if (!ok) {
          valid = false;
          field.classList.add('is-invalid');
          err.textContent = message;
        } else {
          field.classList.remove('is-invalid');
          err.textContent = '';
        }
      });

      if (valid) {
        form.reset();
        if (successEl) successEl.hidden = false;
      }
    });
  };

  attachValidation(
    'contact-form',
    [
      { id: 'c-name', errId: 'err-c-name', message: 'Molimo unesite ime i prezime.' },
      { id: 'c-email', errId: 'err-c-email', type: 'email', message: 'Molimo unesite ispravnu email adresu.' },
      { id: 'c-phone', errId: 'err-c-phone', message: 'Molimo unesite broj telefona.' },
      { id: 'c-service', errId: 'err-c-service', message: 'Molimo izaberite uslugu.' },
      { id: 'c-date', errId: 'err-c-date', message: 'Molimo izaberite datum.' }
    ],
    'contact-success'
  );

  attachValidation(
    'modal-form',
    [
      { id: 'm-name', errId: 'err-m-name', message: 'Molimo unesite ime i prezime.' },
      { id: 'm-email', errId: 'err-m-email', type: 'email', message: 'Molimo unesite ispravnu email adresu.' },
      { id: 'm-date', errId: 'err-m-date', message: 'Molimo izaberite datum.' },
      { id: 'm-service', errId: 'err-m-service', message: 'Molimo izaberite uslugu.' }
    ],
    'modal-success'
  );

  /* ========================================================================
     8. MAGNETIC HOVER EFEKAT NA DUGMADIMA (Desktop)
     ======================================================================== */
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
      });
    });
  }
});