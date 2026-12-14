import { routeMap, bindRouteMap } from './route-map.js';
import { sourceLinks, photoFigure, hotelAddress } from './media.js';
import{esc,mapLink,badge,timeline,returnTrip,transportTime,routeGuide}from'./itinerary.js';import{packingView,bindPacking}from'./packing.js';import{weather}from'./weather.js';
const $=s=>document.querySelector(s);let data,registration,noticeTimer;const notify=s=>{$('#notice').textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').textContent='',6000)};
const japanDateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit'
});
function today() {
  const parts = Object.fromEntries(japanDateFormat.formatToParts(new Date())
    .map(({ type, value }) => [type, value]));
  return [parts.year, parts.month, parts.day].join('-');
}
const paths=['<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/>','<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 2v6m8-6v6M4 11h16m-12 4h3m2 0h3"/>','<rect x="5" y="3" width="14" height="16" rx="3"/><path d="M5 11h14M8 22l2-3m4 0 2 3M9 15h.01M15 15h.01"/>','<path d="M3 21V5h18v16M3 12h18M7 8h3m4 0h3M7 16h3m4 0h3"/>','<rect x="5" y="6" width="14" height="15" rx="3"/><path d="M9 6V3h6v3M9 10v7m6-7v7"/>'];const nav=[['home','首頁'],['days','每日行程'],['transport','交通'],['hotels','住宿'],['packing','旅行準備']];
function heading(k,t,s){return `<div class="page-head"><span class="eyebrow">${k}</span><h1>${t}</h1><p>${s}</p></div>`}
function currentDay(){return data.itinerary.days.find(d=>d.date===today())||data.itinerary.days[0]}
function hotel(id){return data.hotels.hotels.find(h=>h.id===id)}
function home() {
  const tripDays = data.itinerary.days;
  const firstDay = tripDays[0];
  const date = today();
  const tripEnded = date > tripDays[tripDays.length - 1].date;
  const d = tripDays.find(day => day.date === date) || firstDay;
  const transportHref = tripEnded ? '#transport' : '#transport/' + d.id;
  const transportLabel = tripEnded ? '查看交通總覽'
    : date < firstDay.date ? '查看 DAY 1 交通' : '查看今日交通';
  const n = Math.max(0, Math.ceil((Date.parse(firstDay.date + 'T00:00:00+09:00') - Date.now()) / 86400000));
  return `<section class="hero"><div class="hero-content"><span class="eyebrow">A WINTER JOURNEY IN JAPAN</span><h1>走進東北，<br>把日子留給雪。</h1><p>仙台的暖燈・銀山的夜色・藏王的樹冰</p><div class="hero-meta"><span>2027.01.09 — 01.16</span><span>8 天 7 夜</span><span>4 人同行</span></div><a class="hero-button" href="#days/${d.id}">翻開我們的旅程</a></div></section><div class="intro-row"><div><span class="eyebrow">OUR LITTLE WINTER ESCAPE</span><p>從城市走進雪山，再沿著海岸慢慢回來。<br>不趕路，讓冬天有自己的節奏。</p></div><div class="countdown"><strong>${n}</strong><div><small>${tripEnded?'旅程已結束':n?'距離出發':'旅程時間'}</small><span>days</span></div></div></div><div class="section-heading"><h2>${d.date===date?'今日，去哪裡？':'先看看，第一天。'}</h2><a class="text-link" href="#days/${d.id}">完整行程</a></div><div class="grid"><section class="card"><span class="eyebrow">DAY ${d.id.split('-')[1]} · ${d.date.slice(5).replace('-',' / ')}</span><h3>${esc(d.title)}</h3><p>${esc(d.description)}</p><div class="route"><span>${esc(data.itinerary.locations.find(l=>l.id===d.locationId).name)}</span><span>${d.hotelId?esc(hotel(d.hotelId).name):'返台'}</span></div>
<div class="day-actions">
  <a class="day-transport-link" href="${esc(transportHref)}">${transportLabel}</a>
</div></section><section id="weather-home" class="card"></section></div><div class="section-heading"><h2>旅行之前，記在心上。</h2><span class="eyebrow">TRAVEL NOTES</span></div><div class="grid"><section class="card"><span class="eyebrow">RESERVATIONS</span><h3>車票已備好，樹冰還在等。</h3><p>${['ts133','ts140','express','ropeway'].map(id=>{const t=data.transport.find(x=>x.id===id);return esc(t.name)+'：'+badge(t)}).join('<br>')}</p><a class="text-link" href="#transport">查看交通與預約狀態</a></section><section class="card"><span class="eyebrow">SNOW COUNTRY ESSENTIALS</span><h3>保暖，也要走得穩。</h3><p>防滑鞋、手套、帽子與防風外套。雪地車程保留彈性，出發前確認營運與路況。</p><a class="text-link" href="#packing">打開我的行李清單</a></section></div><div class="section-heading"><h2>八天，八頁冬日風景。</h2></div><div class="journey-grid">${data.itinerary.days.map((x,i)=>`<a class="journey" href="#days/${x.id}"><span class="eyebrow">DAY ${i+1} · ${x.date.slice(5).replace('-','/')}</span><strong>${esc(x.title)}</strong><small>${esc(data.itinerary.locations.find(l=>l.id===x.locationId).name)}</small></a>`).join('')}</div>`}
function dateNavigation(view, selectedId, showAll = false) {
  const label = nav.find(([id]) => id === view)[1];
  const all = showAll ? `<a href="#${view}" ${!selectedId ? 'aria-current="page"' : ''}>全部</a>` : '';
  const links = data.itinerary.days.map((day, index) =>
    `<a href="#${view}/${day.id}" ${day.id === selectedId ? 'aria-current="page"' : ''}>
      DAY ${index + 1}<span>${day.date.slice(5).replace('-', '/')}</span>
    </a>`
  ).join('');
  return `<nav class="day-tabs" aria-label="${label}日期">${all}${links}</nav>`;
}

function days(id){const d=data.itinerary.days.find(x=>x.id===id)||currentDay(),h=hotel(d.hotelId);return heading('THE DAILY JOURNAL','每日行程','行程以日本時間顯示，航班標示起降地當地時間。')+dateNavigation('days',d.id)+`<div class="day-summary"><span class="eyebrow">${d.date}</span><h2>${esc(d.title)}</h2><p class="subtle">${esc(d.description)}</p>
<div class="day-actions">
  <a class="day-transport-link" href="#transport/${esc(d.id)}">查看當日交通</a>
  ${mapLink(data.itinerary.locations.find(l=>l.id===d.locationId).name)}
</div></div>${d.photoIds?.length ? `<div class="photo-gallery">${d.photoIds.map(id => photoFigure(data.photos[id])).join('')}</div>` : ''}<div class="grid content-grid"><section>${timeline(d,data)}</section><aside class="sidebar"><section class="card"><h3>今日餐食</h3>${d.meals.map(m=>`<p>${esc(m)}</p>`).join('')}</section><section class="card"><h3>今晚住宿</h3><p>${h?esc(h.name):'返台，無住宿安排'}</p>${h?`<a href="#hotels/${d.id}">查看住宿資訊</a>`:''}</section><section class="card"><h3>天候與交通備案</h3><p>${esc(d.backup)}</p></section><section id="weather-day" class="card"></section>${d.id==='day-4'?'<section id="weather-summit" class="card"></section>':''}</aside></div>`;}
function transport(day) {
  const items = day ? data.transport.flatMap(item => {
    if (item.date === day.date) return [item];
    return item.returnDate === day.date ? [returnTrip(item)] : [];
  }) : data.transport;
  return heading('ON THE WAY', '交通', '行程以日本時間顯示，航班標示起降地當地時間。') +
    dateNavigation('transport', day?.id, true) +
    (day ? `<div class="day-actions transport-day-actions">
      <a class="day-transport-link" href="#days/${esc(day.id)}">返回當日行程</a>
    </div>${routeMap(day, data.itinerary.routeMapPlaces)}${routeGuide(day, data)}` : '') +
    `<div class="stack">${items.length ? items.map(item => `
      <article class="card" id="transport-${item.id}">
        <div class="transport-top">
          <div><span class="transport-date">${item.date}</span><h3>${esc(item.name)}</h3></div>
          ${badge(item)}
        </div>
        <div class="transport-time">${esc(transportTime(item) || '時間依現場')}</div>
        <p>${esc(item.route)}</p>
        ${item.boarding ? `<p class="boarding">${esc(item.boarding)}</p>` : ''}
        <p>${esc(item.notes)}</p>
        ${item.returnDate && (!day || day.date !== item.returnDate) ?
          `<p>還車 ${esc(item.returnDate.slice(5).replace('-', '/'))} ${esc(item.returnDeadline)} 前</p>` : ''}
        <div class="travel-links">${mapLink(item.mapQuery || item.route.split(' → ')[0])}${sourceLinks(item.sources)}</div>
      </article>`).join('') : '<p class="card">今天沒有列出的交通班次。</p>'}</div>`;
}

function hotels(day) {
  const stays = day ? data.hotels.stays.filter(stay =>
    stay.checkIn <= day.date && day.date < stay.checkOut
  ) : data.hotels.stays;
  return heading('A WARM PLACE TO STAY', '住宿', '仙台四晚、銀山一晚、藏王兩晚。') +
    dateNavigation('hotels', day?.id, true) +
    (stays.length ? `<div class="stack hotel-grid">${stays.map(stay => {
      const h = hotel(stay.hotelId);
      const dateLabel = !day ? '' : day.date === stay.checkIn ? '今日入住' : '今晚續住';
      const photoId = stay.photoId || h.photoId;
      const showPhoto = photoId && (!day || day.date === stay.checkIn);
      return `<article class="card">
        ${showPhoto ? photoFigure(data.photos[photoId], h.photoContext) : ''}
        <span class="eyebrow">入住 ${stay.checkIn} ／ 退房 ${stay.checkOut}</span>
        <h3>${esc(h.name)}</h3>
        ${dateLabel ? `<span class="pill">${dateLabel}</span>` : ''}
        <span class="pill">${esc(h.meals)}</span>
        <div class="hotel-address">${hotelAddress(h)}</div>
        <p>${esc(h.access)}</p>${sourceLinks(h.sources)}
        ${h.transportIds?.length ? `<div class="travel-links">${h.transportIds.map(id => {
          const t = data.transport.find(item => item.id === id);
          return `<a href="#transport/${id}">${esc(t.name)} · ${esc(t.departure)}</a>`;
        }).join('')}</div>` : ''}
      </article>`;
    }).join('')}</div>` : '<p class="card">今晚無住宿</p>');
}
function render() {
  if (!data) return;
  const [view = 'home', id] = (location.hash.slice(1) || 'home').split('/');
  const selectedDay = data.itinerary.days.find(day => day.id === id);
  $('.bottom-nav').innerHTML = nav.map(([key, name], index) =>
    `<a href="#${key}" ${key === view ? 'aria-current="page"' : ''}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${paths[index]}</svg>${name}
    </a>`
  ).join('');
  $('#main').innerHTML = view === 'days' ? days(id)
    : view === 'transport' ? transport(selectedDay)
    : view === 'hotels' ? hotels(selectedDay)
    : view === 'packing' ? packingView(data.packing) : home();
  bindRouteMap($('.route-map'), selectedDay, data.itinerary.routeMapPlaces);
  if (view === 'packing') bindPacking(data.packing, notify);
  const tabs = $('.day-tabs');
  const selectedTab = tabs?.querySelector('[aria-current="page"]');
  if (selectedTab) tabs.scrollLeft = selectedTab.offsetLeft - (tabs.clientWidth - selectedTab.offsetWidth) / 2;
  if (view === 'transport' && id && !selectedDay) {
    document.getElementById('transport-' + id)?.scrollIntoView();
  }
  const day = view === 'days' ? selectedDay || currentDay() : currentDay();
  const destination = data.itinerary.locations.find(location => location.id === day.locationId);
  const weatherCard = $('#weather-day') || $('#weather-home');
  if (weatherCard) weather(weatherCard, destination, day.date);
  const summit = $('#weather-summit');
  if (summit) weather(summit, data.itinerary.locations.find(location => location.id === 'summit'), day.date);
}
async function load(){const keys=['itinerary','hotels','transport','packing','version','photos'];data=Object.fromEntries(await Promise.all(keys.map(async k=>{const r=await fetch('./data/'+k+'.json',{cache:'no-cache'});if(!r.ok)throw Error(k);return[k,await r.json()]})));$('#version').textContent=`資料版本 ${data.version.version} · 最後更新 ${new Date(data.version.updatedAt).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})}（台灣）`;render();}
window.addEventListener('hashchange',()=>{render();const [view,id]=(location.hash.slice(1) || 'home').split('/');const target=view==='transport'&&id?document.getElementById('transport-'+id):null;if(target)target.scrollIntoView();else window.scrollTo(0,0)});const connection=()=>$('#connection').textContent=navigator.onLine?'可連線':'離線瀏覽';connection();window.addEventListener('online',()=>{connection();render()});window.addEventListener('offline',connection);load().catch(()=>{$('#main').innerHTML='<div class="card"><h1>行程尚未載入</h1><p>首次使用請先連線下載完整旅誌，再離線瀏覽。</p><button onclick="location.reload()">重新載入</button></div>'});
if('serviceWorker'in navigator){navigator.serviceWorker.register('./sw.js').then(r=>{registration=r;const ready=()=>{$('#update').hidden=false};if(r.waiting)ready();r.addEventListener('updatefound',()=>{const w=r.installing;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)ready()})});navigator.serviceWorker.ready.then(()=>notify('完整旅誌已可離線瀏覽；天氣及導航需網路。'));}).catch(()=>notify('離線快取未完成，請保持網路並重新整理。'));let refreshing=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!refreshing){refreshing=true;location.reload()}});navigator.serviceWorker.addEventListener('message',e=>{if(e.data==='DATA_UPDATED')load().catch(()=>{})});$('#apply-update').onclick=()=>registration?.waiting?.postMessage('SKIP_WAITING');document.addEventListener('visibilitychange',()=>{if(!document.hidden){registration?.update();load().catch(()=>{})}});}
