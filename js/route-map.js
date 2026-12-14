import '../vendor/leaflet/leaflet.js';
import { esc, mapLink } from './itinerary.js';

export function routeMap(day) {
  const stops = day.routeMap;
  if (!stops) return '';
  return `<section class="card route-map" aria-labelledby="route-map-title">
    <div class="route-map-heading">
      <h2 id="route-map-title">機場到飯店</h2>
      <button type="button" data-route-reset>查看全程</button>
    </div>
    <div class="route-map-canvas" aria-label="仙台機場到飯店路線地圖"></div>
    <p class="route-map-legend"><span class="route-walk">步行</span>
      <span class="route-train">電車</span><span>連線示意 · 底圖需連網</span></p>
    <ol class="route-map-stops">${stops.map((stop, index) => `<li>
      <button type="button" data-route-stop="${index}" aria-pressed="false" aria-controls="route-stop-detail">
        <span aria-hidden="true">${index + 1}</span>${esc(stop.name)}
      </button></li>`).join('')}</ol>
    <div id="route-stop-detail" class="route-stop-detail" aria-live="polite"></div>
  </section>`;
}

let activeMap;

export function bindRouteMap(section, day) {
  activeMap?.remove();
  activeMap = undefined;
  if (!section) return;

  const L = window.L;
  const stops = day.routeMap;
  const points = stops.map(({ lat, lng }) => [lat, lng]);
  const canvas = section.querySelector('.route-map-canvas');
  const map = L.map(canvas, { scrollWheelZoom: false, maxZoom: 19 });
  activeMap = map;
  const overview = { padding: [52, 45], animate: false };
  map.fitBounds(points, overview);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxNativeZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  stops.slice(1).forEach((stop, index) => {
    const walking = stop.via === 'walk';
    const segment = points.slice(index, index + 2);
    L.polyline(segment, { color: '#fff', weight: 8, interactive: false }).addTo(map);
    L.polyline(segment, {
      color: walking ? '#97541e' : '#18557a',
      weight: 5,
      dashArray: walking ? '3 7' : undefined,
      interactive: false
    }).addTo(map);
  });

  const detail = section.querySelector('#route-stop-detail');
  const controls = [...section.querySelectorAll('[data-route-stop]')];
  const markers = stops.map((stop, index) => {
    const marker = L.marker(points[index], {
      title: `${index + 1}. ${stop.name}`,
      icon: L.divIcon({
        className: `route-pin route-pin-${index + 1}`,
        html: `<span aria-hidden="true">${index + 1}</span>`,
        iconSize: [32, 32]
      })
    }).addTo(map);
    marker.getElement().setAttribute('aria-label', `${index + 1}. ${stop.name}`);
    marker.on('click', () => select(index));
    return marker;
  });

  function updateSelection(selected) {
    markers.forEach((marker, index) => {
      const pressed = index === selected;
      controls[index].setAttribute('aria-pressed', pressed);
      marker.getElement().classList.toggle('is-selected', pressed);
      marker.setZIndexOffset(pressed ? 1000 : 0);
    });
  }

  function select(index) {
    const stop = stops[index];
    updateSelection(index);
    map.setView(points[index], 17, { animate: false });
    detail.innerHTML = `<h3>${esc(stop.name)}</h3><p>${esc(stop.hint)}</p>${mapLink(stop.query)}`;
  }

  function showAll() {
    updateSelection(-1);
    map.fitBounds(points, overview);
    detail.replaceChildren();
  }

  const separatePins = () => canvas.classList.toggle('route-pin-spread', map.getZoom() < 15);
  map.on('zoomend', separatePins);
  controls.forEach((button, index) => button.addEventListener('click', () => select(index)));
  section.querySelector('[data-route-reset]').addEventListener('click', showAll);
  separatePins();
}
