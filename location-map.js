const leafletDir = new URL('assets/vendor/leaflet/', import.meta.url);
const tileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const tileAttribution = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const failureMessage = 'Карта тимчасово недоступна. Відкрийте локацію в Google Maps.';
let leaflet;

function loadResource(element) {
  return new Promise((resolve, reject) => {
    element.addEventListener('load', resolve, {once:true});
    element.addEventListener('error', reject, {once:true});
    document.head.append(element);
  });
}

function loadLeaflet() {
  if (!leaflet) {
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('leaflet.css', leafletDir).href;
    const script = document.createElement('script');
    script.src = new URL('leaflet.js', leafletDir).href;
    leaflet = Promise.all([loadResource(stylesheet),loadResource(script)]).then(() => window.L);
  }
  return leaflet;
}

function coordinates(location) {
  if (!location || !Number.isFinite(location.latitude) || !Number.isFinite(location.longitude) ||
      Math.abs(location.latitude) > 90 || Math.abs(location.longitude) > 180) return null;
  return [location.latitude,location.longitude];
}

function companyMarker(L, map, point, location, verified) {
  const logo = document.createElement('img');
  logo.src = new URL(location.logo, document.baseURI).href;
  logo.alt = '';
  logo.width = 30;
  logo.height = 30;
  const pin = document.createElement('span');
  pin.className = 'location-pin';
  pin.append(logo);

  const popup = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = location.name;
  popup.append(title);
  if (verified && location.address) {
    const address = document.createElement('p');
    address.textContent = location.address;
    popup.append(address);
  } else if (!verified) {
    const note = document.createElement('p');
    note.textContent = 'Точка з панорами Google Maps';
    popup.append(note);
  }
  const link = document.createElement('a');
  link.href = location.googleMapsUrl;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Відкрити в Google Maps';
  popup.append(link);

  const icon = L.divIcon({className:'location-marker', html:pin, iconSize:[48,55], iconAnchor:[24,54], popupAnchor:[0,-49]});
  const marker = L.marker(point, {icon, title:location.name}).addTo(map);
  marker.getElement().setAttribute('aria-label', location.name);
  marker.bindPopup(popup, {maxWidth:230, minWidth:145, autoPanPaddingBottomRight:[56,20]});
  map.on('popupopen', () => {
    const dialog = marker.getPopup().getElement();
    dialog.querySelector('.leaflet-popup-close-button').setAttribute('aria-label','Закрити відомості про локацію');
    dialog.onkeydown = (event) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      marker.closePopup();
      marker.getElement().focus({preventScroll:true});
    };
    marker.getElement().setAttribute('aria-expanded','true');
  });
  map.on('popupclose', () => marker.getElement().setAttribute('aria-expanded','false'));
  marker.getElement().setAttribute('aria-expanded','false');
  return marker;
}

export async function mountLocationMap(component) {
  const status = component.querySelector('.location-status');
  const location = JSON.parse(component.dataset.locationMap);
  const verifiedPoint = coordinates(location);
  const point = verifiedPoint || coordinates(location.referenceView);
  if (!point) return;

  status.textContent = 'Завантажуємо карту…';
  let L;
  try { L = await loadLeaflet(); }
  catch {
    status.textContent = failureMessage;
    return;
  }
  if (!component.isConnected) return;

  const viewport = component.querySelector('.location-map');
  const panel = component.querySelector('.location-panel');
  const controls = component.querySelector('.location-controls');
  const mobile = matchMedia('(max-width: 850px)');
  const coarse = matchMedia('(pointer: coarse)');
  const zoom = 16;
  const map = L.map(viewport, {
    zoomControl:false, scrollWheelZoom:false, dragging:!coarse.matches, inertia:false,
    minZoom:3, maxZoom:19, zoomAnimation:false, fadeAnimation:false, markerZoomAnimation:false,
  });
  map.attributionControl.setPrefix(false);
  let atHome = true;
  let marker = null;

  function centerHome() {
    const size = map.getSize();
    const overlap = mobile.matches ? 0 : panel.offsetLeft + panel.offsetWidth + 12;
    const offset = L.point(overlap / 2, 26);
    if (marker) marker.getPopup().options.autoPanPaddingTopLeft = [overlap + 12,12];
    map.setView(map.unproject(map.project(point,zoom).subtract(offset),zoom),zoom,{animate:false});
    atHome = true;
  }

  centerHome();
  marker = companyMarker(L,map,point,location,Boolean(verifiedPoint));
  centerHome();
  if (!mobile.matches) marker.openPopup();
  map.on('dragstart zoomstart', () => { atHome = false; });
  controls.addEventListener('click', (event) => {
    const action = event.target.closest('[data-map-action]')?.dataset.mapAction;
    if (action === 'reset') centerHome();
    else if (action === 'in') map.zoomIn(1,{animate:false});
    else if (action === 'out') map.zoomOut(1,{animate:false});
  });

  function resize() {
    map.invalidateSize({pan:false});
    if (atHome) centerHome();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(viewport);

  let loadedInBatch = false;
  let loadTimeout;
  const tiles = L.tileLayer(tileUrl, {
    attribution:tileAttribution, referrerPolicy:'strict-origin-when-cross-origin',
    maxZoom:19, updateWhenIdle:true, updateWhenZooming:false,
  });
  tiles.on('loading', () => {
    loadedInBatch = false;
    clearTimeout(loadTimeout);
    loadTimeout = setTimeout(() => {
      status.textContent = failureMessage;
      status.hidden = false;
    },12000);
  });
  tiles.on('tileload', () => {
    loadedInBatch = true;
    clearTimeout(loadTimeout);
    viewport.classList.add('has-map-tiles');
    status.hidden = true;
    controls.hidden = false;
  });
  tiles.on('load', () => {
    clearTimeout(loadTimeout);
    if (loadedInBatch) return;
    status.textContent = failureMessage;
    status.hidden = false;
  });
  tiles.addTo(map);

  function onPageHide(event) {
    if (event.persisted) return;
    clearTimeout(loadTimeout);
    resizeObserver.disconnect();
    map.remove();
    window.removeEventListener('pagehide', onPageHide);
  }
  window.addEventListener('pagehide', onPageHide);
}
