const division = document.querySelector('[data-landscape]');

if (division) {
  const scrollport = division.querySelector('.landscape-scroll');
  const scene = division.querySelector('.landscape-scene');
  const controls = scene.querySelector('.landscape-controls');
  const tip = controls.querySelector('.landscape-tip');
  const summaryTitle = division.querySelector('[data-selection-title]');
  const summaryDescription = division.querySelector('[data-selection-description]');
  const summaryLink = division.querySelector('[data-selection-link]');
  const initialSelection = [summaryTitle.textContent, summaryDescription.textContent, summaryLink.href, summaryLink.textContent];
  const pulse = division.querySelector('.landscape-motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pins = new Map([...controls.querySelectorAll('.landscape-pin')].map(pin => [pin.dataset.object, pin]));
  const shapes = new Map([...controls.querySelectorAll('polygon')].map(shape => [shape.dataset.object, shape]));
  const cards = new Map([...division.querySelectorAll('[data-card]')].map(card => [card.dataset.card, card]));
  let hovered = '';
  let focused = '';
  let selected = '';
  let active = '';
  let visible = false;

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
    tip.style.top = `${above < 8 ? pinY + 28 : above}px`;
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

  function select(id) {
    selected = id;
    const pin = pins.get(id);
    for (const [key, element] of pins) {
      if (element instanceof HTMLButtonElement) element.setAttribute('aria-pressed', String(id === key));
      cards.get(key)?.classList.toggle('is-selected', id === key);
    }
    const state = pin
      ? [pin.dataset.label, pin.dataset.description, `#precast-${id}`, 'До категорії ↓']
      : initialSelection;
    // The site uses an absolute base path, so keep fragment links on this document.
    summaryTitle.textContent = state[0];
    summaryDescription.textContent = state[1];
    summaryLink.href = new URL(state[2], location.href).href;
    summaryLink.textContent = state[3];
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
    if (id !== 'truck') pin.addEventListener('click', () => select(id));
    shape.addEventListener('click', () => pin.click());
  }

  for (const [id, card] of cards) {
    bindHover(card, id);
    card.querySelector('[data-show-object]').addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(id);
      const pin = pins.get(id);
      scrollport.scrollTo({left: pin.offsetLeft - scrollport.clientWidth / 2});
      scrollport.scrollIntoView({block:'start'});
      pin.focus({preventScroll:true});
    });
  }

  division.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    hovered = '';
    focused = '';
    select('');
  });
  scrollport.addEventListener('scroll', positionTip, {passive:true});
  new ResizeObserver(positionTip).observe(scrollport);

  function syncMotion() {
    const paused = pulse.getAttribute('aria-pressed') === 'true';
    pulse.hidden = reduced.matches;
    scene.classList.toggle('is-pulsing', visible && !document.hidden && !paused && !reduced.matches);
  }

  pulse.addEventListener('click', () => {
    const paused = pulse.getAttribute('aria-pressed') !== 'true';
    pulse.setAttribute('aria-pressed', String(paused));
    syncMotion();
  });
  document.addEventListener('visibilitychange', syncMotion);
  reduced.addEventListener('change', syncMotion);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }, {threshold:.1}).observe(scrollport);

  controls.hidden = false;
  syncMotion();
}
