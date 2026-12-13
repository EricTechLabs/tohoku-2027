export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const mapLink=q=>`<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}" target="_blank" rel="noopener">Google Maps 導航 ↗</a>`;
export const statuses={booked:'已訂票',confirmed:'已確認',pending:'待確認／待預約',planned:'預計搭乘',onsite:'現場購票'};
export const badge=t=>`<span class="pill status-${esc(t.status)}">${statuses[t.status]}</span>`;
export function returnTrip(item) {
  return {
    ...item,
    name: item.name + '還車',
    date: item.returnDate,
    departure: item.returnDeadline + ' 前',
    arrival: '',
    route: '返回仙台・加油・還車',
    notes: item.returnNotes
  };
}

export function transportTime(item, separator = ' — ') {
  const departure = item.departure && [item.departure, item.departureZone].filter(Boolean).join(' ');
  const arrival = item.arrival && [item.arrival, item.arrivalZone].filter(Boolean).join(' ');
  return [departure, arrival].filter(Boolean).join(separator);
}

function eventData(event, data) {
  if (!event.transportId) {
    return { name: event.title, departure: event.time, notes: event.detail,
      mapQuery: event.mapQuery, sources: event.sources };
  }
  const item = data.transport.find(transport => transport.id === event.transportId);
  return event.transportLeg === 'return' ? returnTrip(item) : item;
}

export function timeline(day, data) {
  return `<div class="timeline">${day.events.map(event => {
    const item = eventData(event, data);
    const time = transportTime(item);
    return `<article class="event">
      <time>${esc(time || '依現場安排')}</time><h3>${esc(item.name)}</h3>
      ${item.route ? `<p>${esc(item.route)}</p>` : ''}
      ${item.boarding ? `<p class="boarding">${esc(item.boarding)}</p>` : ''}
      <p>${esc(item.notes)}</p>${item.status ? badge(item) : ''}
      <div class="travel-links">
        ${item.mapQuery ? mapLink(item.mapQuery) : ''}
        ${(item.sources || []).map(({ label, url }) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`).join('')}
      </div>
    </article>`;
  }).join('')}</div>`;
}

export function routeGuide(day, data) {
  const guide = day.routeGuide;
  const routeSteps = guide.steps.filter(step => !step.backup);
  const backupSteps = guide.steps.filter(step => step.backup);
  const renderStep = step => {
    const item = step.transportId ? eventData(step, data) : null;
    let time = item ? transportTime(item) : '';
    if (step.timePart === 'arrival') time = [item.arrival, item.arrivalZone].filter(Boolean).join(' ');
    if (step.timePart === 'departure') time = [item.departure, item.departureZone].filter(Boolean).join(' ');
    return `<li>
      <h3>${esc(step.title)}</h3>
      ${time ? `<span class="route-step-time">${esc(time)}</span>` : ''}
      <p>${esc(step.detail)}</p>
      ${step.mapQuery ? mapLink(step.mapQuery) : ''}
    </li>`;
  };
  return `<section class="card route-guide" aria-labelledby="route-guide-title">
    <h2 id="route-guide-title">交通逐步指引</h2>
    <p class="subtle">步驟可離線查看。Google Maps 和官方連結需要網路。</p>
    <ol>${routeSteps.map(renderStep).join('')}</ol>
    ${backupSteps.length ? `<div class="route-backup"><h3>交通備案</h3><ul>${backupSteps.map(renderStep).join('')}</ul></div>` : ''}
    <details><summary>官方交通資訊</summary><ul>${guide.sources.map(source =>
      `<li><a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(source.label)}</a></li>`
    ).join('')}</ul></details>
  </section>`;
}
