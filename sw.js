/* Bump BUILD for every published code OR data change. Never touch localStorage. */
/* The DAY 1 route works offline with local code; online map tiles are not precached. */
const BUILD='0.4.19',PREFIX='tohoku-2027-',CACHE=PREFIX+BUILD;
const FILES=["./", "./index.html", "./manifest.json", "./tohoku-app-icon.svg", "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(path => new Request(path, { cache: 'reload' })));
  // The previous version requires a button. Enable automatic updates on that first upgrade.
  if (BUILD === '0.4.19' && self.registration.active) await self.skipWaiting();
})()));
self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
/* Atomic release snapshot: The HTML contains the itinerary data and photos.
   A visible app requests activation after the complete cache has been installed. */
self.addEventListener('fetch',event=>{const u=new URL(event.request.url);if(event.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;event.respondWith((async()=>{const c=await caches.open(CACHE);const manifestAlias=u.pathname===new URL('./manifest.webmanifest',self.registration.scope).pathname;const r=await c.match(manifestAlias?'./manifest.json':event.request,{ignoreSearch:true});if(r)return r;try{return await fetch(event.request)}catch{if(event.request.mode==='navigate')return await c.match('./index.html');return Response.error()}})())});
