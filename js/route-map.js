import '../vendor/leaflet/leaflet.js';
import { esc, mapLink } from './itinerary.js';

const VISIBLE_STOPS = 6;
const showAllStopsLabel = count => `顯示全部 ${count} 站`;
const modes = {
  walk: { label: '步行', color: '#97541e', dash: '3 7' },
  train: { label: '電車／新幹線', color: '#18557a' },
  bus: { label: '巴士', color: '#60458b', dash: '10 5' },
  shuttle: { label: '旅館接駁', color: '#406621', dash: '8 5' },
  drive: { label: '自駕', color: '#00695f' },
  ropeway: { label: '纜車', color: '#a92956', dash: '12 4 3 4' }
};
const readStops = (route, places) => route.stops.map(stop => ({ ...places[stop.place], ...stop }));
const hasMode = (stops, start, end, mode) =>
  stops.slice(start + 1, end).some(stop => stop.via === mode);

export function routeMap(day, places) {
  const route = day.routeMap;
  if (!route) return '';
  const stops = readStops(route, places);
  const usedModes = Object.keys(modes).filter(mode => stops.some(stop => stop.via === mode));
  return `<section class="card route-map" aria-labelledby="route-map-title">
    <div class="route-map-heading">
      <h2 id="route-map-title">${esc(route.title)}</h2>
      <div class="route-map-actions">
        ${route.localStopCount ? '<button type="button" data-route-local>松島海岸</button>' : ''}
        <button type="button" data-route-reset>查看全程</button>
      </div>
    </div>
    <div class="route-map-canvas" aria-label="${esc(route.title)}路線地圖"></div>
    <p class="route-map-legend">${usedModes.map(mode => {
      const { label, color, dash } = modes[mode];
      return `<span class="route-mode" data-route-mode="${mode}" style="--route-color:${color};--route-dash:${dash ? 'dashed' : 'solid'}">${label}</span>`;
    }).join('')}<span>連線示意 · 底圖需連網</span></p>
    <ol id="route-map-stops" class="route-map-stops">${stops.map((stop, index) => `<li${index >= VISIBLE_STOPS ? ' hidden' : ''}>
      <button type="button" data-route-stop="${index}"${stop.featured ? ' data-route-featured' : ''} aria-pressed="false" aria-controls="route-stop-detail">
        <span class="route-stop-number" aria-hidden="true">${index + 1}</span>
        <span class="route-stop-name">${esc(stop.shortName || stop.name)}</span>
      </button></li>`).join('')}</ol>
    ${stops.length > VISIBLE_STOPS ? `<button type="button" class="route-map-more"
      aria-expanded="false" aria-controls="route-map-stops">${showAllStopsLabel(stops.length)}</button>` : ''}
    <div id="route-stop-detail" class="route-stop-detail" aria-live="polite"></div>
  </section>`;
}

let activeMap;

export function bindRouteMap(section, day, places) {
  activeMap?.remove();
  activeMap = undefined;
  if (!section) return;

  const L = window.L;
  const route = day.routeMap;
  const stops = readStops(route, places);
  const points = stops.map(({ lat, lng }) => [lat, lng]);
  const localStart = route.localStopStart ?? 0;
  const localCount = route.localStopCount ?? stops.length;
  const localEnd = localStart + localCount;
  const isLocal = index => index >= localStart && index < localEnd;
  let visibleStart = 0;
  let visibleCount = stops.length;
  let expanded = false;
  const canvas = section.querySelector('.route-map-canvas');
  const map = L.map(canvas, { scrollWheelZoom: false, maxZoom: 19 });
  activeMap = map;
  const overview = { padding: [52, 45], animate: false };
  map.fitBounds(points, overview);
  const outerLayers = L.layerGroup().addTo(map);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxNativeZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  const drawnSegments = new Set();
  stops.slice(1).forEach((stop, index) => {
    const key = [stops[index].place, stop.place].sort().concat(stop.via).join(':');
    if (drawnSegments.has(key)) return;
    drawnSegments.add(key);
    const { color, dash } = modes[stop.via];
    const segment = points.slice(index, index + 2);
    const layer = isLocal(index) && isLocal(index + 1) ? map : outerLayers;
    L.polyline(segment, { color: '#fff', weight: 8, interactive: false }).addTo(layer);
    L.polyline(segment, { color, weight: 5, dashArray: dash, interactive: false }).addTo(layer);
  });

  const detail = section.querySelector('#route-stop-detail');
  const controls = [...section.querySelectorAll('[data-route-stop]')];
  const more = section.querySelector('.route-map-more');
  const items = [...section.querySelectorAll('.route-map-stops > li')];
  function updateStopList() {
    const limit = visibleStart + (expanded ? visibleCount : Math.min(visibleCount, VISIBLE_STOPS));
    items.forEach((item, index) => { item.hidden = index < visibleStart || index >= limit; });
    if (!more) return;
    more.hidden = visibleCount <= VISIBLE_STOPS;
    more.setAttribute('aria-expanded', expanded);
    more.textContent = expanded ? '收合站點' : showAllStopsLabel(visibleCount);
  }
  if (more) {
    more.addEventListener('click', () => {
      expanded = !expanded;
      updateStopList();
    });
  }
  const stopGroups = new Map();
  stops.forEach((stop, index) => {
    if (!stopGroups.has(stop.place)) stopGroups.set(stop.place, []);
    stopGroups.get(stop.place).push(index);
  });
  let selectedStop = -1;
  const markers = [...stopGroups.values()].map(indices => {
    const first = indices[0];
    const inLocal = indices.some(isLocal);
    const numbers = indices.map(index => index + 1).join('·');
    const label = `${numbers}. ${stops[first].name}`;
    const marker = L.marker(points[first], {
      title: label,
      icon: L.divIcon({
        className: indices.some(index => stops[index].featured) ? 'route-pin route-pin-featured' : 'route-pin',
        html: `<span aria-hidden="true">${numbers}</span>`,
        iconSize: [32, 32]
      })
    });
    marker.on('add', () => marker.getElement().setAttribute('aria-label', label));
    marker.addTo(inLocal ? map : outerLayers);
    marker.on('click', () => select(indices[(indices.indexOf(selectedStop) + 1) % indices.length]));
    return { marker, indices, point: points[first] };
  });

  function updateSelection(selected) {
    selectedStop = selected;
    controls.forEach((control, index) => control.setAttribute('aria-pressed', index === selected));
    markers.forEach(({ marker, indices }) => {
      const pressed = indices.includes(selected);
      marker.getElement()?.classList.toggle('is-selected', pressed);
      marker.setZIndexOffset(pressed ? 1000 : 0);
    });
  }

  function select(index) {
    const stop = stops[index];
    if (index - visibleStart >= VISIBLE_STOPS) {
      expanded = true;
      updateStopList();
    }
    updateSelection(index);
    map.setView(points[index], 17, { animate: false });
    detail.innerHTML = `<h3>${esc(stop.name)}</h3><p>${esc(stop.hint)}</p>${mapLink(stop.query)}`;
  }

  function setScope(start, end) {
    visibleStart = start;
    visibleCount = end - start;
    if (start !== localStart || end !== localEnd) outerLayers.addTo(map);
    else outerLayers.remove();
    section.querySelectorAll('[data-route-mode]').forEach(item => {
      item.hidden = !hasMode(stops, start, end, item.dataset.routeMode);
    });
    updateStopList();
  }

  function showOverview(start, end) {
    setScope(start, end);
    updateSelection(-1);
    map.fitBounds(points.slice(start, end), overview);
    separatePins();
    detail.replaceChildren();
  }

  // Nearby stops need separate hit targets when the whole day is visible.
  const separatePins = () => {
    const used = [];
    const offsets = [[0, 0], [44, 0], [-44, 0], [0, -38], [0, 38],
      [44, -38], [-44, -38], [44, 38], [-44, 38]];
    markers.forEach(({ marker, point }) => {
      const element = marker.getElement();
      if (!element) return;
      const origin = map.latLngToLayerPoint(point);
      const [x, y] = offsets.find(([dx, dy]) => used.every(
        other => Math.abs(origin.x + dx - other.x) >= 42 || Math.abs(origin.y + dy - other.y) >= 34
      )) || offsets[0];
      used.push({ x: origin.x + x, y: origin.y + y });
      element.style.setProperty('--pin-x', `${x}px`);
      element.style.setProperty('--pin-y', `${y}px`);
    });
  };
  map.on('zoomend resize', separatePins);
  controls.forEach((button, index) => button.addEventListener('click', () => select(index)));
  section.querySelector('[data-route-local]')?.addEventListener('click', () => showOverview(localStart, localEnd));
  section.querySelector('[data-route-reset]').addEventListener('click', () => showOverview(0, stops.length));
  separatePins();
}
