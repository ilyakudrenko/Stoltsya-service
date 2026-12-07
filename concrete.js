const division = document.querySelector('[data-landscape]');

if (division) {
  const scrollport = division.querySelector('.landscape-scroll');
  const scene = division.querySelector('.landscape-scene');
  const controls = scene.querySelector('.landscape-controls');
  const tip = controls.querySelector('.landscape-tip');
  const contour = controls.querySelector('svg');
  const portrait = matchMedia(scene.querySelector('source').media);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pins = new Map([...controls.querySelectorAll('.landscape-pin')].map(pin => [pin.dataset.object, pin]));
  const shapes = new Map([...controls.querySelectorAll('polygon')].map(shape => [shape.dataset.object, shape]));
  const desktopPoints = new Map([...shapes].map(([id, shape]) => [id, shape.getAttribute('points')]));
  const cards = new Map([...division.querySelectorAll('[data-card]')].map(card => [card.dataset.card, card]));
  let hovered = '';
  let focused = '';
  let selected = '';
  let active = '';
  let visible = false;

  function syncComposition() {
    contour.setAttribute('viewBox', portrait.matches ? '0 0 941 1672' : '0 0 1942 810');
    for (const [id, shape] of shapes) {
      shape.setAttribute('points', portrait.matches ? shape.dataset.portrait : desktopPoints.get(id));
    }
    if (portrait.matches) scrollport.removeAttribute('tabindex');
    else scrollport.tabIndex = 0;
    positionTip();
  }

  function positionTip() {
    if (!active) return;
    const pin = pins.get(active);
    const pinX = pin.offsetLeft;
    const pinY = pin.offsetTop;
    const width = tip.offsetWidth;
    const left = scrollport.scrollLeft + 8;
    const right = scrollport.scrollLeft + scrollport.clientWidth - width - 8;
    const above = pinY - tip.offsetHeight - 28;
    tip.style.left = `${Math.max(left, Math.min(right, pinX - width / 2))}px`;
    const below = above < 8 ? pinY + 28 : above;
    tip.style.top = `${portrait.matches ? Math.min(below, controls.clientHeight - tip.offsetHeight - 8) : below}px`;
  }

  function paint() {
    const next = hovered || focused || selected;
    if (active === next) return;
    for (const [id, pin] of pins) {
      pin.classList.toggle('is-active', id === next);
      shapes.get(id).classList.toggle('is-active', id === next);
      cards.get(id)?.classList.toggle('is-active', id === next);
    }
    active = next;
    tip.textContent = next ? pins.get(next).dataset.label + (next === 'truck' ? ' · Замовити →' : '') : '';
    tip.classList.toggle('is-active', Boolean(next));
    positionTip();
  }

  function selectFromHash() {
    const id = location.hash.startsWith('#precast-') ? location.hash.slice('#precast-'.length) : '';
    selected = cards.has(id) ? id : '';
    for (const [key, pin] of pins) {
      if (key === selected) pin.setAttribute('aria-current', 'location');
      else pin.removeAttribute('aria-current');
    }
    paint();
  }

  function bindHover(element, id) {
    element.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      hovered = id;
      paint();
    });
    element.addEventListener('pointerleave', event => {
      if (event.pointerType === 'touch' || hovered !== id) return;
      const sibling = event.relatedTarget?.closest?.('[data-object]');
      if (sibling?.dataset.object === id) return;
      hovered = '';
      paint();
    });
  }

  for (const [id, pin] of pins) {
    const shape = shapes.get(id);
    bindHover(pin, id);
    bindHover(shape, id);
    pin.addEventListener('focus', () => { focused = id; paint(); });
    pin.addEventListener('blur', () => { focused = ''; paint(); });
    shape.addEventListener('click', () => pin.click());
  }

  window.addEventListener('hashchange', selectFromHash);
  selectFromHash();

  division.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    hovered = '';
    focused = '';
    paint();
  });
  scrollport.addEventListener('scroll', positionTip, {passive:true});
  new ResizeObserver(positionTip).observe(scrollport);
  portrait.addEventListener('change', syncComposition);

  function syncMotion() {
    const running = visible && !document.hidden && !reduced.matches;
    if (running) scene.classList.add('is-pulsing');
    scene.classList.toggle('is-pulse-paused', !running);
  }

  document.addEventListener('visibilitychange', syncMotion);
  reduced.addEventListener('change', syncMotion);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }, {threshold:.1}).observe(scrollport);

  syncComposition();
  contour.removeAttribute('hidden');
  syncMotion();
}
