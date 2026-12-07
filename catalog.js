/**
 * Read a required element from a generated template.
 * @template {Element} T
 * @param {string} selector
 * @param {{new(): T}} type
 * @returns {T}
 */
function required(selector, type) {
  const element = document.querySelector(selector);
  if (!(element instanceof type)) throw new Error(`Missing template element: ${selector}`);
  return element;
}

const header = required('.site-header', HTMLElement);
const navigation = required('#main-nav', HTMLElement);
const menuToggle = required('.menu-toggle', HTMLButtonElement);
const menus = [...navigation.querySelectorAll('details')];
const mobileNavigation = matchMedia('(max-width: 820px)');
const hoverNavigation = matchMedia('(hover: hover) and (pointer: fine)');
/** @type {HTMLDetailsElement|null} */
let activeMenu = null;
/** @type {Element|null} */
let navigationPress = null;
let menuPinned = false;
/** @type {ReturnType<typeof setTimeout>|undefined} */
let closeTimer;

/** @param {HTMLDetailsElement|null} next */
function showMenu(next, pinned = false) {
  clearTimeout(closeTimer);
  for (const menu of menus) {
    menu.open = menu === next;
    menu.querySelector('summary').setAttribute('aria-expanded', String(menu.open));
  }
  activeMenu = next;
  menuPinned = pinned;
}

function setMobileMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
  if (open) header.classList.remove('is-hidden');
  else showMenu(null);
}

menuToggle.addEventListener('click', () => {
  setMobileMenu(!navigation.classList.contains('open'));
});

/** @param {PointerEvent} event */
function updateNavigationPointer(event) {
  const touch = event.pointerType === 'touch';
  if (navigation.hasAttribute('data-touch') !== touch) navigation.toggleAttribute('data-touch', touch);
}

header.addEventListener('pointerdown', (event) => {
  updateNavigationPointer(event);
  const target = event.target;
  navigationPress = target instanceof Element ? target.closest('summary, a, .menu-toggle') : null;
});
header.addEventListener('pointercancel', () => { navigationPress = null; });
navigation.addEventListener('pointermove', updateNavigationPointer, {passive: true});

for (const menu of menus) {
  const trigger = menu.querySelector('summary');
  trigger.addEventListener('click', (event) => {
    event.preventDefault();
    const transientHover = !mobileNavigation.matches && !menuPinned && event.detail > 0;
    showMenu(activeMenu !== menu || transientHover ? menu : null, true);
  });
  menu.addEventListener('pointerenter', (event) => {
    if (mobileNavigation.matches || !hoverNavigation.matches || event.pointerType === 'touch') return;
    if (activeMenu !== menu && activeMenu?.querySelector('.submenu :focus-visible')) return;
    if (activeMenu === menu) clearTimeout(closeTimer);
    else showMenu(menu);
  });
  menu.addEventListener('pointerleave', () => {
    if (activeMenu !== menu || menuPinned) return;
    closeTimer = setTimeout(() => {
      if (activeMenu === menu && !menu.contains(document.activeElement)) showMenu(null);
    }, 130);
  });
  menu.addEventListener('focusout', (event) => {
    const next = /** @type {Node|null} */ (event.relatedTarget);
    if (activeMenu !== menu || menu.contains(next)) return;
    // Keep inline rows in place until a pointer click reaches the next link or disclosure.
    if (mobileNavigation.matches && navigationPress && navigation.contains(navigationPress) &&
        (!next || next === navigationPress)) return;
    showMenu(null);
  });
}
document.addEventListener('click', (event) => {
  navigationPress = null;
  if (event.target instanceof Node && !header.contains(event.target)) setMobileMenu(false);
});
document.addEventListener('keydown', (event) => {
  navigationPress = null;
  if (event.key !== 'Escape') return;
  if (activeMenu) {
    const trigger = activeMenu.querySelector('summary');
    showMenu(null);
    if (header.contains(document.activeElement)) trigger.focus();
  } else if (navigation.classList.contains('open')) {
    setMobileMenu(false);
    menuToggle.focus();
  }
});
navigation.addEventListener('click', (event) => {
  if (!navigation.classList.contains('open') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (event.target instanceof Element && event.target.closest('a[href]')) setMobileMenu(false);
});
navigation.addEventListener('focusout', (event) => {
  const next = /** @type {Node|null} */ (event.relatedTarget);
  // Some browsers blur the focused link without moving focus to the pressed control.
  if (!next && navigationPress) return;
  if (navigation.classList.contains('open') && !header.contains(next)) {
    setMobileMenu(false);
  }
});
header.classList.add('nav-ready');
menuToggle.hidden = false;
showMenu(null);

let previousScroll = Math.max(0, window.scrollY);
let direction = 0;
let travel = 0;
let scrollFrame = 0;

function revealHeader() {
  header.classList.remove('is-hidden');
  previousScroll = Math.max(0, window.scrollY);
  direction = 0;
  travel = 0;
}

function updateHeader() {
  scrollFrame = 0;
  const position = Math.max(0, window.scrollY);
  const delta = position - previousScroll;
  previousScroll = position;
  const focused = document.activeElement;
  const headerHasFocus = header.contains(focused);
  if (position <= 18 || (headerHasFocus && focused.matches(':focus-visible')) || navigation.classList.contains('open')) {
    revealHeader();
    return;
  }
  if (!delta) return;

  const nextDirection = Math.sign(delta);
  if (direction !== nextDirection) {
    direction = nextDirection;
    travel = 0;
  }
  travel += Math.abs(delta);
  if (direction < 0 && travel > 9) header.classList.remove('is-hidden');
  if (direction > 0 && position > 90 && travel > 12 && !header.classList.contains('is-hidden')) {
    if (headerHasFocus && focused instanceof HTMLElement) focused.blur();
    if (activeMenu) showMenu(null);
    header.classList.add('is-hidden');
  }
}

window.addEventListener('scroll', () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeader);
}, {passive: true});
header.addEventListener('focusin', revealHeader);
window.addEventListener('pageshow', revealHeader);
window.addEventListener('hashchange', revealHeader);
window.addEventListener('resize', revealHeader, {passive: true});
mobileNavigation.addEventListener('change', () => {
  setMobileMenu(mobileNavigation.matches && navigation.contains(document.activeElement));
  revealHeader();
});

required('.skip', HTMLAnchorElement).addEventListener('click', (event) => {
  event.preventDefault();
  const content = required('#main', HTMLElement);
  content.focus({preventScroll: true});
  content.scrollIntoView();
});

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const canAnimate = typeof Element.prototype.animate === 'function';
const actuator = 'cubic-bezier(.22,.72,.24,1)';
const motionEnabled = () => canAnimate && !motionPreference.matches;

const hero = document.querySelector('.hero');
const heroTruck = hero?.querySelector('.hero-truck');
const heroPlant = hero?.querySelector('.hero-plant');
const visit = performance.getEntriesByType('navigation')[0];
const shouldPlaySignal = heroTruck?.decode && heroPlant?.decode && !motionPreference.matches &&
  !(visit instanceof PerformanceNavigationTiming && visit.type === 'back_forward');

if (shouldPlaySignal) {
  const pending = 'grid-signal-pending';
  hero.classList.add(pending);
  const readinessTimeout = setTimeout(() => hero.classList.remove(pending), 1200);

  Promise.all([heroTruck.decode(), heroPlant.decode()]).then(() => {
    if (!hero.classList.contains(pending) || motionPreference.matches || hero.getBoundingClientRect().bottom <= 0) return;

    const pattern = hero.querySelector('.hero-grid-pattern');
    const grid = pattern.querySelector('.hero-signal-grid');
    const tile = pattern.querySelector('pattern');
    const square = tile.querySelector('rect');
    const {width, height} = pattern.getBoundingClientRect();
    const stepX = Number(tile.getAttribute('width'));
    const stepY = Number(tile.getAttribute('height'));
    const originX = Number(square.getAttribute('x'));
    const originY = Number(square.getAttribute('y'));
    const squares = document.createDocumentFragment();

    for (let row = 0; row * stepY + originY < height; row++) {
      for (let col = 0; col * stepX + originX < width; col++) {
        const cell = square.cloneNode(false);
        cell.setAttribute('x', String(col * stepX + originX));
        cell.setAttribute('y', String(row * stepY + originY));
        cell.style.setProperty('--col', String(col));
        cell.style.setProperty('--row', String(row));
        squares.append(cell);
      }
    }

    const finish = () => {
      hero.classList.remove('grid-signal-enter');
      grid.replaceChildren();
    };
    grid.append(squares);
    setTimeout(finish, 1600);
    hero.classList.add('grid-signal-enter');
  }).catch(() => {}).finally(() => {
    clearTimeout(readinessTimeout);
    hero.classList.remove(pending);
  });
}

// Native navigation owns history. Only the matching photo joins the existing gate.
function nameProductPhoto(event, otherUrl) {
  if (!event.viewTransition) return;
  // The browser can cancel an outgoing snapshot if the destination opts out.
  event.viewTransition.ready.catch(() => {});
  event.viewTransition.finished.catch(() => {});
  event.viewTransition.updateCallbackDone.catch(() => {});
  if (!otherUrl || !motionEnabled()) return;
  const otherPath = new URL(otherUrl).pathname;
  const detail = document.querySelector('[data-product-detail]');
  const media = detail
    ? (otherPath === new URL(document.baseURI).pathname || otherPath === new URL('materials/', document.baseURI).pathname ? detail : null)
    : [...document.querySelectorAll('[data-product-media]')].find((item) =>
        item.closest('.material-card').querySelector('a').pathname === otherPath);
  const image = media?.querySelector('img');
  if (!image?.complete || !image.naturalWidth) return;
  const bounds = image.getBoundingClientRect();
  if (bounds.width === 0 || bounds.bottom <= 0 || bounds.top >= innerHeight) return;
  image.style.viewTransitionName = 'product-photo';
  const clear = () => { image.style.viewTransitionName = ''; };
  event.viewTransition.finished.then(clear, clear);
}

window.addEventListener('pageswap', (event) => {
  nameProductPhoto(event, event.activation?.entry.url);
});

for (const image of document.querySelectorAll('.material-shot-loose img')) {
  if (!(image instanceof HTMLImageElement)) continue;
  const prepare = async () => {
    if (!image.naturalWidth) return;
    try {
      await image.decode?.();
      image.closest('.material-reveal').classList.add('material-reveal-ready');
    } catch {
      // Keep the packaged image if the secondary asset fails to decode.
    }
  };
  if (image.complete) prepare();
  else image.addEventListener('load', prepare, {once:true});
}

const fraction = document.querySelector('.product-fraction select');
if (fraction instanceof HTMLSelectElement) {
  const inquiry = required('[data-variant-inquiry]', HTMLAnchorElement);
  const images = [...document.querySelectorAll('[data-fraction-media]')];

  function syncFraction() {
    const option = fraction.selectedOptions[0];
    inquiry.href = option.dataset.inquiry;
    images.forEach((pair) => pair.toggleAttribute('hidden', pair.getAttribute('data-fraction-media') !== option.value));
  }
  function restoreFraction() {
    const saved = history.state?.materialFraction;
    if ([...fraction.options].some(option => option.value === saved)) fraction.value = saved;
    syncFraction();
  }
  fraction.addEventListener('change', () => {
    history.replaceState({...history.state, materialFraction: fraction.value}, '');
    syncFraction();
  });
  window.addEventListener('pageshow', restoreFraction);
  restoreFraction();
  fraction.closest('.product-fraction').removeAttribute('hidden');
}

for (const catalog of document.querySelectorAll('[data-catalog]')) {
  const search = catalog.querySelector('input');
  const entries = [...catalog.querySelectorAll('[data-group]')].filter((entry) => entry instanceof HTMLElement);
  const buttons = [...catalog.querySelectorAll('button')];
  const result = catalog.querySelector('[role="status"]');

  function filterMaterials() {
    const query = (search?.value || '').trim().toLocaleLowerCase('uk');
    const category = buttons.find((button) => button.getAttribute('aria-pressed') === 'true')?.dataset.filter;
    for (const entry of entries) {
      const text = entry.textContent.toLocaleLowerCase('uk');
      entry.hidden = !(text.includes(query) && (!category || entry.dataset.group === category));
    }
    const count = entries.filter((entry) => !entry.hidden).length;
    result.textContent = count
      ? `Знайдено позицій: ${count}`
      : 'Нічого не знайдено. Спробуйте інший запит або категорію.';
    result.classList.toggle('catalog-count', count > 0);
  }

  function saveCatalog() {
    const category = buttons.find((button) => button.getAttribute('aria-pressed') === 'true')?.dataset.filter;
    history.replaceState({...history.state, catalog: {...history.state?.catalog, category, query: search?.value || ''}}, '');
  }

  function restoreCatalog() {
    const saved = history.state?.catalog;
    if (!saved) return;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === saved.category)));
    if (search) search.value = saved.query;
    filterMaterials();
  }

  // Apply before paint and before a reverse view transition takes its snapshot.
  restoreCatalog();
  catalog.addEventListener('click', (event) => {
    if (!(event instanceof MouseEvent)) return;
    const link = event.target instanceof Element && event.target.closest('a.surface-link');
    if (!(link instanceof HTMLAnchorElement) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    saveCatalog();
    history.replaceState({...history.state, catalog: {...history.state.catalog, focus: event.detail === 0 ? link.pathname : null}}, '');
  });
  function restoreOriginFocus() {
    const path = history.state?.catalog?.focus;
    const link = [...catalog.querySelectorAll('a')].find((item) => item.matches('.surface-link') && item.pathname === path);
    link?.focus({preventScroll: true});
  }
  window.addEventListener('pageshow', (event) => {
    const visit = performance.getEntriesByType('navigation')[0];
    if (event.persisted || (visit instanceof PerformanceNavigationTiming && visit.type === 'back_forward')) restoreOriginFocus();
  });

  const cards = [...catalog.querySelectorAll('.material-card')].filter((card) => card instanceof HTMLElement);
  let cardMotion = [];
  function stopCardMotion() {
    cardMotion.forEach((animation) => animation.cancel());
    cardMotion = [];
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      stopCardMotion();
      const animate = motionEnabled();
      const before = animate ? new Map(cards.filter((card) => !card.hidden)
        .map((card) => [card, card.getBoundingClientRect()])) : new Map();
      buttons.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
      filterMaterials();
      saveCatalog();
      if (!animate) return;

      // Measure the final grid before creating any animations.
      const visible = cards.filter((card) => !card.hidden);
      const after = new Map(visible.filter((card) => before.has(card))
        .map((card) => [card, card.getBoundingClientRect()]));
      visible.forEach((card, index) => {
        const previous = before.get(card);
        if (previous) {
          const current = after.get(card);
          const x = previous.left - current.left;
          const y = previous.top - current.top;
          if (x || y) cardMotion.push(card.animate(
            [{translate: `${x}px ${y}px`}, {translate: '0 0'}],
            {duration: 320, easing: actuator},
          ));
        } else {
          const image = card.querySelector('.material-image');
          cardMotion.push(image.animate(
            [{clipPath: 'inset(0 58% 0 0)'}, {clipPath: 'inset(0)'}],
            {duration: 340, delay: index * 28, easing: actuator, fill: 'backwards'},
          ));
        }
      });
    });
  }
  search?.addEventListener('input', () => {
    stopCardMotion();
    filterMaterials();
    saveCatalog();
  });
  const controls = catalog.querySelector('.catalog-controls');
  if (controls instanceof HTMLElement) controls.hidden = false;
}

window.addEventListener('pagereveal', (event) => {
  nameProductPhoto(event, window.navigation?.activation?.from?.url);
  // A new homepage visit uses the intro instead of the navigation snapshot.
  if (shouldPlaySignal && !motionPreference.matches) event.viewTransition?.skipTransition();
});

if ('IntersectionObserver' in window && !motionPreference.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      entry.target.classList.add('reveal-entered');
      setTimeout(() => entry.target.classList.remove('reveal-entered'), 650);
    }
  }, {threshold: 0.12});

  for (const element of document.querySelectorAll('[data-reveal]')) {
    // The first screen and all content without JavaScript render immediately.
    if (element.getBoundingClientRect().top >= innerHeight) observer.observe(element);
  }
}

const locationMaps = document.querySelectorAll('[data-location-map]');
if (locationMaps.length && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const component = entry.target.closest('[data-location-map]');
      import(new URL(component.getAttribute('data-module'), document.baseURI).href)
        .then(module => module.mountLocationMap(component))
        .catch(() => {
          const status = component.querySelector('.location-status');
          status.textContent = 'Карта тимчасово недоступна. Відкрийте локацію в Google Maps.';
          status.hidden = false;
        });
    }
  });
  locationMaps.forEach(component => observer.observe(component.querySelector('.location-stage')));
}

const process = document.querySelector('[data-process]');
if (process instanceof HTMLElement) {
  const photos = [...process.querySelectorAll('.process-slide')];
  const segments = [...process.querySelectorAll('[data-process-slide]')];
  const fills = segments.map(segment => segment.querySelector('span'));
  const photoButton = process.querySelector('.process-photo-next');
  const caption = process.querySelector('.process-caption');
  const announcement = process.querySelector('[role="status"]');
  const duration = 5000;
  const ready = new Set();
  const unavailable = new Set();
  let active = 0;
  let elapsed = 0;
  let frame = 0;
  let clockAt = 0;
  let inViewport = false;
  let pageActive = true;
  let hovered = false;
  /** @type {{index:number, announce:boolean}|null} */
  let pending = null;
  /** @type {{id:number, x:number, y:number}|null} */
  let swipe = null;
  let suppressPhotoClick = false;

  const wrap = (index) => (index + photos.length) % photos.length;
  const paintProgress = () => fills[active].style.setProperty('--process-progress', String(elapsed / duration));
  const canPlay = () => {
    if (!pageActive || !process.isConnected || !inViewport || document.hidden ||
        motionPreference.matches || hovered || swipe || !ready.has(active) || pending ||
        photos.length - unavailable.size < 2) return false;
    const focused = document.activeElement;
    return !process.contains(focused) || !focused.matches(':focus-visible');
  };

  function syncPlayback() {
    if (canPlay()) {
      if (!frame) {
        clockAt = performance.now();
        frame = requestAnimationFrame(tick);
      }
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      elapsed = Math.min(duration, elapsed + performance.now() - clockAt);
      paintProgress();
    }
  }

  function renderSlide(announce) {
    photos.forEach((photo, index) => {
      photo.classList.toggle('is-active', index === active);
      if (index === active) photo.removeAttribute('aria-hidden');
      else photo.setAttribute('aria-hidden', 'true');
      segments[index].classList.toggle('is-complete', index < active);
      if (index === active) segments[index].setAttribute('aria-current', 'true');
      else segments[index].removeAttribute('aria-current');
    });
    const label = photos[active].getAttribute('data-caption');
    caption.textContent = label;
    if (announce) announcement.textContent = label;
    paintProgress();
  }

  function selectSlide(index, announce = false) {
    index = wrap(index);
    if (unavailable.has(index)) return;
    if (!ready.has(index)) {
      pending = {index, announce};
      syncPlayback();
      return;
    }
    const changed = index !== active;
    pending = null;
    active = index;
    elapsed = 0;
    clockAt = performance.now();
    renderSlide(announce && changed);
    syncPlayback();
  }

  function tick(now) {
    frame = 0;
    elapsed = Math.min(duration, elapsed + Math.max(0, now - clockAt));
    clockAt = now;
    paintProgress();
    if (!canPlay()) return;
    if (elapsed === duration) {
      let index = wrap(active + 1);
      while (unavailable.has(index)) index = wrap(index + 1);
      selectSlide(index);
    } else {
      frame = requestAnimationFrame(tick);
    }
  }

  photos.forEach((slide, index) => {
    const image = slide.querySelector('img');
    const failed = () => {
      unavailable.add(index);
      if (pending?.index === index) pending = null;
      syncPlayback();
    };
    const prepare = async () => {
      if (!image.naturalWidth) return failed();
      try { await image.decode?.(); }
      catch { return failed(); }
      ready.add(index);
      if (pending?.index === index) selectSlide(index, pending.announce);
      else syncPlayback();
    };
    if (image.complete) prepare();
    else {
      image.addEventListener('load', prepare, {once:true});
      image.addEventListener('error', failed, {once:true});
    }
  });

  process.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('button');
    if (!button) return;
    if (button === photoButton && suppressPhotoClick && event.detail) {
      suppressPhotoClick = false;
      return;
    }
    const index = button.getAttribute('data-process-slide');
    const step = button.dataset.processAction === 'prev' ? -1 : 1;
    selectSlide(index === null ? (pending?.index ?? active) + step : Number(index), true);
  });
  process.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    selectSlide((pending?.index ?? active) + (event.key === 'ArrowLeft' ? -1 : 1), true);
  });
  process.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    hovered = true;
    syncPlayback();
  });
  process.addEventListener('pointerleave', () => {
    hovered = false;
    syncPlayback();
  });
  process.addEventListener('focusin', syncPlayback);
  process.addEventListener('focusout', () => queueMicrotask(syncPlayback));

  photoButton.addEventListener('pointerdown', (event) => {
    suppressPhotoClick = false;
    if (!event.isPrimary || event.pointerType !== 'touch') return;
    swipe = {id:event.pointerId, x:event.clientX, y:event.clientY};
    syncPlayback();
  });
  photoButton.addEventListener('pointerup', (event) => {
    if (swipe?.id !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
      suppressPhotoClick = true;
      selectSlide((pending?.index ?? active) + (dx < 0 ? 1 : -1), true);
    }
    syncPlayback();
  });
  photoButton.addEventListener('pointercancel', (event) => {
    if (swipe?.id !== event.pointerId) return;
    swipe = null;
    syncPlayback();
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(process);
  }
  document.addEventListener('visibilitychange', syncPlayback);
  motionPreference.addEventListener('change', syncPlayback);
  window.addEventListener('pagehide', () => {
    pageActive = false;
    syncPlayback();
  });
  window.addEventListener('pageshow', () => {
    pageActive = true;
    syncPlayback();
  });
  process.querySelectorAll('[hidden]').forEach(control => control.removeAttribute('hidden'));
}

const form = document.querySelector('#inquiry-form');
if (form instanceof HTMLFormElement) {
  const params = new URLSearchParams(location.search);
  const topic = required('#topic', HTMLSelectElement);
  const name = required('#name', HTMLInputElement);
  const phone = required('#phone', HTMLInputElement);
  const message = required('#message', HTMLTextAreaElement);
  const preview = required('#message-preview', HTMLElement);
  const output = required('#message-output', HTMLTextAreaElement);
  const sms = required('#open-sms', HTMLAnchorElement);
  const productContacts = JSON.parse(form.dataset.productContacts || '{}');
  const productKey = params.get('product');
  const product = Object.hasOwn(productContacts, productKey) ? productContacts[productKey] : null;
  const status = required('#form-status', HTMLElement);

  const selectedTopic = product?.topic || params.get('topic');
  if ([...topic.options].some(({value}) => value === selectedTopic)) topic.value = selectedTopic;
  const item = product?.title || params.get('item');
  if (item) message.value = `Цікавить: ${item.slice(0, 140)}.\n`;
  form.hidden = false;
  const details = form.closest('details');
  if (details && (item || [...topic.options].some(({value}) => value === selectedTopic))) {
    details.open = true;
    if (item && location.hash === '#inquiry') {
      requestAnimationFrame(() => details.scrollIntoView({behavior:'instant', block:'start'}));
    }
  }

  function updateSms(includeText = false) {
    const selected = topic.selectedOptions[0];
    sms.href = selected.dataset.sms;
    if (!includeText) return;

    output.value = [
      selected.textContent,
      `Ім’я: ${name.value.trim()}`,
      `Телефон: ${phone.value.trim()}`,
      message.value.trim(),
    ].filter(Boolean).join('\n');

    const separator = /iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?';
    sms.href += separator + 'body=' + encodeURIComponent(output.value);
  }

  updateSms();
  topic.addEventListener('change', () => {
    updateSms(!preview.hidden);
    status.textContent = preview.hidden ? '' : 'Текст і номер отримувача оновлено.';
  });

  form.addEventListener('input', (event) => {
    if (event.target === topic) return;
    name.setCustomValidity('');
    phone.setCustomValidity('');
    preview.hidden = true;
    status.textContent = '';
    updateSms();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const digits = phone.value.replace(/\D/g, '');
    name.setCustomValidity(name.value.trim() ? '' : 'Введіть ім’я.');
    phone.setCustomValidity(/^[+\d\s().-]+$/.test(phone.value) && digits.length >= 9 && digits.length <= 15 ? '' : 'Перевірте номер телефону. Він має містити від 9 до 15 цифр.');
    if (!form.reportValidity()) return;

    updateSms(true);
    preview.hidden = false;
    status.textContent = 'Текст підготовлено. Тепер відкрийте SMS або скопіюйте повідомлення.';
  });

  required('#copy-text', HTMLButtonElement).addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      status.textContent = 'Текст скопійовано.';
    } catch {
      output.focus();
      output.select();
      status.textContent = 'Виділений текст можна скопіювати вручну.';
    }
  });
}
