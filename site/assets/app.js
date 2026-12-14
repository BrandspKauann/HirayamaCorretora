
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.main-nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
}

document.querySelectorAll('.nav-dropdown-trigger').forEach((button) => {
  button.addEventListener('click', () => {
    const dropdown = button.closest('.nav-dropdown');
    const open = dropdown?.classList.toggle('open');
    button.setAttribute('aria-expanded', String(Boolean(open)));
  });
});

const slides = [...document.querySelectorAll('.hero-slide')];
let slideIndex = 0;
if (slides.length > 1) {
  setInterval(() => {
    slides[slideIndex].classList.remove('active');
    slideIndex = (slideIndex + 1) % slides.length;
    slides[slideIndex].classList.add('active');
  }, 4200);
}

document.querySelectorAll('.hero-gallery').forEach((gallery) => {
  const scenes = [...gallery.querySelectorAll('.hero-scene')];
  const dots = [...gallery.querySelectorAll('[aria-pressed]')];
  const playback = gallery.querySelector('.hero-playback');
  const socials = document.querySelector('.floating-socials');
  if (socials && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      socials.classList.toggle('is-over-hero', entry.isIntersecting);
    });
    observer.observe(gallery.closest('.home-hero'));
  }
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  let current = 0;
  let timer;

  function show(index) {
    scenes[current].classList.remove('active');
    scenes[current].inert = true;
    dots[current].setAttribute('aria-pressed', 'false');
    current = index;
    scenes[index].inert = false;
    scenes[index].classList.add('active');
    dots[index].setAttribute('aria-pressed', 'true');
  }

  function schedule() {
    clearInterval(timer);
    const label = paused ? 'Reproduzir imagens' : 'Pausar imagens';
    playback.title = label;
    playback.setAttribute('aria-label', label);
    playback.classList.toggle('paused', paused);
    if (paused || document.hidden) return;
    timer = setInterval(() => {
      // Keep the link stable while someone is reading or following it.
      if (scenes[current].querySelector('a').matches(':hover, :focus')) return;
      for (let step = 1; step < scenes.length; step++) {
        const next = (current + step) % scenes.length;
        if (scenes[next].querySelector('img').naturalWidth) {
          show(next);
          break;
        }
      }
    }, 3000);
  }

  dots.forEach((dot, index) => dot.addEventListener('click', () => {
    show(index);
    schedule();
  }));
  playback.addEventListener('click', () => {
    paused = !paused;
    schedule();
  });
  motion.addEventListener('change', () => {
    paused = motion.matches;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  schedule();
});

document.querySelectorAll('[data-service-carousel]').forEach((viewport) => {
  const section = viewport.closest('.service-carousel-section');
  const serviceSlides = [...viewport.querySelectorAll('[data-service-slide]')];
  const dots = [...(section?.querySelectorAll('[data-service-dot]') || [])];
  const prev = section?.querySelector('[data-service-prev]');
  const next = section?.querySelector('[data-service-next]');
  if (!serviceSlides.length) return;

  const currentIndex = () => {
    let active = 0;
    let distance = Number.POSITIVE_INFINITY;
    serviceSlides.forEach((slide, index) => {
      const slideDistance = Math.abs(slide.offsetLeft - viewport.scrollLeft);
      if (slideDistance < distance) {
        distance = slideDistance;
        active = index;
      }
    });
    return active;
  };

  const setActiveDot = () => {
    const active = currentIndex();
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === active);
      if (index === active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };

  const goTo = (index) => {
    const nextIndex = (index + serviceSlides.length) % serviceSlides.length;
    viewport.scrollTo({ left: serviceSlides[nextIndex].offsetLeft, behavior: 'smooth' });
  };

  prev?.addEventListener('click', () => goTo(currentIndex() - 1));
  next?.addEventListener('click', () => goTo(currentIndex() + 1));
  dots.forEach((dot, index) => dot.addEventListener('click', () => goTo(index)));

  let isDragging = false;
  let startX = 0;
  let startLeft = 0;
  let moved = false;

  const finishDrag = (event) => {
    if (!isDragging) return;
    isDragging = false;
    viewport.classList.remove('is-dragging');
    viewport.releasePointerCapture?.(event.pointerId);
    setActiveDot();
  };

  viewport.addEventListener('pointerdown', (event) => {
    if (event.button && event.button !== 0) return;
    isDragging = true;
    moved = false;
    startX = event.clientX;
    startLeft = viewport.scrollLeft;
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture?.(event.pointerId);
  });

  viewport.addEventListener('pointermove', (event) => {
    if (!isDragging) return;
    const delta = event.clientX - startX;
    if (Math.abs(delta) > 6) moved = true;
    viewport.scrollLeft = startLeft - delta;
  });

  viewport.addEventListener('pointerup', finishDrag);
  viewport.addEventListener('pointercancel', finishDrag);
  viewport.addEventListener('click', (event) => {
    if (!moved) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);

  let scrollTimer;
  viewport.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(setActiveDot, 80);
  }, { passive: true });

  setActiveDot();
});

const revealCards = [...document.querySelectorAll('.service-tile, .service-showcase-slide, .service-showcase-panel li, .consortium-focus-map article, .info-grid article, .process-grid article, .latest-grid article, .ewerton-card, .method-steps article, .type-list article, .partner-briefs article')];
if (revealCards.length && 'IntersectionObserver' in window) {
  revealCards.forEach((card, index) => {
    card.classList.add('will-reveal');
    card.style.setProperty('--reveal-delay', String((index % 6) * 55) + 'ms');
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -40px 0px' });

  revealCards.forEach((card) => revealObserver.observe(card));
} else {
  revealCards.forEach((card) => card.classList.add('is-visible'));
}

const cookieBar = document.querySelector('[data-cookie-bar]');
if (cookieBar && localStorage.getItem('hirayama-cookie-ok') !== '1') {
  cookieBar.classList.add('show');
}
document.querySelector('[data-cookie-accept]')?.addEventListener('click', () => {
  localStorage.setItem('hirayama-cookie-ok', '1');
  cookieBar?.classList.remove('show');
});

const setFormStatus = (form, message, state) => {
  const status = form.querySelector('[data-form-status]');
  if (!status) return;
  status.textContent = message;
  status.classList.remove('success', 'error');
  status.classList.add('show', state);
};

const resetConsent = (form) => {
  const consent = form.querySelector('input[name="consentimento"]');
  if (consent) consent.checked = true;
};

const EXIT_INTENT_SESSION_KEY = 'hirayama_exit_intent_shown';
const LEADS_ENDPOINT = 'https://gestao-sites-two.vercel.app/api/leads/forms/hirayama-corretora';
const leadAttempts = new WeakMap();
const pendingLeadForms = new WeakSet();

document.querySelectorAll('[data-contact-form]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (pendingLeadForms.has(form)) return;
    const button = form.querySelector('button[type="submit"]');
    const defaultText = button?.textContent || 'Enviar solicitação';
    const data = new FormData(form);
    const serviceSelect = form.querySelector('select[name="servico"]');
    const serviceLabel = serviceSelect?.selectedOptions?.[0]?.textContent?.trim() || String(data.get('servico') || '');
    data.set('servico_nome', serviceLabel);
    const page = new URL(location.href);
    data.set('page_path', page.pathname);
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
      const value = page.searchParams.get(key)?.trim();
      if (value) data.set(key, value.slice(0, 160));
    }
    if (document.referrer) {
      try { data.set('referrer_domain', new URL(document.referrer).hostname); }
      catch { /* No usable referral information. */ }
    }

    if (!data.get('servico')) {
      setFormStatus(form, 'Selecione o serviço para a equipe entender melhor sua necessidade.', 'error');
      return;
    }

    pendingLeadForms.add(form);
    try {
      if (button) {
        button.disabled = true;
        button.textContent = 'Enviando...';
      }
      const formId = form.closest('[data-exit-popup]') ? 'popup_hirayama' : 'contato_hirayama';
      const fields = Object.fromEntries(data);
      const signature = JSON.stringify(fields);
      const previous = leadAttempts.get(form);
      const submissionId = previous?.signature === signature ? previous.submissionId : crypto.randomUUID();
      leadAttempts.set(form, { signature, submissionId });
      const response = await fetch(LEADS_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ formId, submissionId, fields })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.accepted !== true) {
        throw new Error('Não foi possível confirmar o envio. Tente novamente ou fale pelo WhatsApp.');
      }
      leadAttempts.delete(form);
      setFormStatus(form, 'Recebemos sua solicitação. A Hirayama vai retornar em breve.', 'success');
      form.reset();
      resetConsent(form);
      try {
        sessionStorage.setItem(EXIT_INTENT_SESSION_KEY, '1');
      } catch {
        // Storage can be blocked in private browsing.
      }
      if (form.closest('[data-exit-popup]')) {
        window.setTimeout(() => closeExitPopup(), 1400);
      }
    } catch (error) {
      setFormStatus(form, error?.message || 'Não foi possível enviar agora. Tente novamente.', 'error');
    } finally {
      pendingLeadForms.delete(form);
      if (button) {
        button.disabled = false;
        button.textContent = defaultText;
      }
    }
  });
});

const exitPopup = document.querySelector('[data-exit-popup]');

function closeExitPopup() {
  if (!exitPopup) return;
  exitPopup.classList.remove('open');
  exitPopup.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
}

function openExitPopup(source) {
  if (!exitPopup || exitPopup.classList.contains('open')) return;
  const sourceField = exitPopup.querySelector('input[name="origem"]');
  if (sourceField && source) sourceField.value = source;
  exitPopup.classList.add('open');
  exitPopup.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  window.setTimeout(() => exitPopup.querySelector('.contact-form input:not([type="hidden"]), .contact-form select, .contact-form textarea, .contact-form button')?.focus(), 80);
}

function useExitIntent({ onExitIntent, delayMs = 5000, storageKey = EXIT_INTENT_SESSION_KEY } = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
  if (typeof onExitIntent !== 'function') return () => {};
  if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) return () => {};

  let canTrigger = false;
  let disposed = false;
  let timer;

  const hasShown = () => {
    try {
      return sessionStorage.getItem(storageKey) === '1';
    } catch {
      return false;
    }
  };

  const markShown = () => {
    try {
      sessionStorage.setItem(storageKey, '1');
    } catch {
      // Storage can be blocked in private browsing.
    }
  };

  function cleanup() {
    if (disposed) return;
    disposed = true;
    if (timer) window.clearTimeout(timer);
    window.removeEventListener('load', armExitIntent);
    document.removeEventListener("mouseout", handleMouseOut);
  }

  function handleMouseOut(event) {
    if (disposed || !canTrigger || hasShown()) return;
    if (event.clientY <= 20 && event.relatedTarget === null) {
      markShown();
      onExitIntent(event);
      cleanup();
    }
  }

  function armExitIntent() {
    if (disposed) return;
    timer = window.setTimeout(() => {
      canTrigger = true;
    }, delayMs);
  }

  if (document.readyState === 'complete') armExitIntent();
  else window.addEventListener('load', armExitIntent, { once: true });

  document.addEventListener("mouseout", handleMouseOut);
  return cleanup;
}

if (exitPopup) {
  exitPopup.querySelectorAll('[data-exit-close]').forEach((button) => {
    button.addEventListener('click', closeExitPopup);
  });
  exitPopup.addEventListener('click', (event) => {
    if (event.target === exitPopup) closeExitPopup();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeExitPopup();
  });

  const cleanupExitIntent = useExitIntent({
    onExitIntent: () => openExitPopup('exit_intent'),
    delayMs: 5000,
    storageKey: EXIT_INTENT_SESSION_KEY
  });
  window.addEventListener('pagehide', cleanupExitIntent, { once: true });
}

document.querySelectorAll('[data-share]').forEach((button) => {
  const defaultText = button.textContent;
  const showFeedback = (text, state) => {
    button.textContent = text;
    button.dataset.state = state;
    window.clearTimeout(button._shareTimer);
    button._shareTimer = window.setTimeout(() => {
      button.textContent = defaultText;
      delete button.dataset.state;
    }, 2200);
  };

  const copyWithSelection = (url) => {
    const field = document.createElement('textarea');
    field.value = url;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.left = '-9999px';
    field.style.top = '0';
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    return copied;
  };

  const copyLink = async (url) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        showFeedback('Link copiado', 'success');
        return;
      }
    } catch {
      // Some browsers expose clipboard but block it without a permission gesture.
    }

    if (copyWithSelection(url)) {
      showFeedback('Link copiado', 'success');
      return;
    }

    location.href = 'mailto:?subject=' + encodeURIComponent(button.dataset.shareTitle || document.title) + '&body=' + encodeURIComponent(url);
  };

  button.addEventListener('click', async () => {
    const url = new URL(button.dataset.shareUrl || location.href, location.origin).href;
    const title = button.dataset.shareTitle || document.title;
    const text = button.dataset.shareText || '';

    try {
      const mobileShare = typeof navigator.share === 'function' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
      if (mobileShare) {
        await navigator.share({ title, text, url });
        return;
      }
      await copyLink(url);
    } catch (error) {
      if (error?.name === 'AbortError') return;
      try {
        await copyLink(url);
      } catch {
        showFeedback('Não foi possível copiar', 'error');
      }
    }
  });
});

const filterButtons = [...document.querySelectorAll('[data-filter]')];
const posts = [...document.querySelectorAll('[data-category]')];
if (filterButtons.length) {
  filterButtons[0].classList.add('active');
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filterButtons.forEach((item) => item.classList.remove('active'));
      button.classList.add('active');
      const filter = button.dataset.filter;
      posts.forEach((post) => {
        post.hidden = filter !== 'Todos posts' && post.dataset.category !== filter;
      });
    });
  });
}
