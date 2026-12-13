import { esc, mapLink } from './itinerary.js';

export function sourceLinks(sources = []) {
  return sources.map(({ label, url }) =>
    `<a class="source-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`
  ).join(' ');
}

export function photoFigure(photo, caption = photo.label) {
  return `<figure class="travel-photo">
    <img src="${esc(photo.path)}" alt="${esc(photo.label)}" loading="lazy" decoding="async">
    <figcaption>${esc(caption)} · ${sourceLinks([
      { label: photo.author, url: photo.source },
      ...(photo.localOnly ? [] : [{ label: photo.license, url: photo.licenseUrl }])
    ])}${photo.localOnly ? ' · 本機參考照片' : ''}</figcaption>
  </figure>`;
}

export function hotelAddress(hotel) {
  if (hotel.addressOptions) {
    return `<p>${esc(hotel.address)}</p><ul class="address-options">${hotel.addressOptions.map(option =>
      `<li><strong>${esc(option.name)}</strong><br>${esc(option.address)}<br>
       ${mapLink(option.name + ' ' + option.address)} · ${sourceLinks([{ label: '飯店官網', url: option.source }])}</li>`
    ).join('')}</ul>`;
  }
  return `<p>${esc(hotel.address)}</p>${mapLink(hotel.mapQuery || hotel.name)}`;
}
