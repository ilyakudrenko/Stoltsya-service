const division = document.querySelector('[data-landscape]');

if (division) {
  const scrollport = division.querySelector('.landscape-scroll');
  const scene = division.querySelector('.landscape-scene');
  const controls = scene.querySelector('.landscape-controls');
  const tip = controls.querySelector('.landscape-tip');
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

  function syncMotion() {
    const paused = pulse.getAttribute('aria-pressed') === 'true';
    pulse.hidden = reduced.matches;
    scene.classList.toggle('is-pulsing', visible && !document.hidden && !paused && !reduced.matches);
  }

  pulse.addEventListener('click', () => {
    const paused = pulse.getAttribute('aria-pressed') !== 'true';
    pulse.setAttribute('aria-pressed', String(paused));
    pulse.title = paused ? 'Відновити пульсацію' : 'Призупинити пульсацію';
    syncMotion();
  });
  document.addEventListener('visibilitychange', syncMotion);
  reduced.addEventListener('change', syncMotion);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }, {threshold:.1}).observe(scrollport);

  controls.querySelector('svg').removeAttribute('hidden');
  syncMotion();
}
