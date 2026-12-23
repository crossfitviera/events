// Always shows the newest version; falls back to a saved copy with no signal. Videos are not saved.
const C='cfv-14',CORE=['./','index.html','style.css','events.js','app.js','manifest.json','img/badge.png','img/wide.png','img/icon-192.png','fonts/anton.ttf','fonts/oswald.ttf','fonts/stencil.ttf','fonts/montserrat.woff2','img/eggmazing-race/main.webp','img/eggmazing-race/square.webp','img/eggmazing-race/pattern.webp','img/labor-day-workout/main.webp','img/labor-day-workout/square.webp','img/labor-day-workout/pattern.webp','fonts/playfair-italic.woff2','fonts/playfair.woff2','fonts/cinzel.woff2','img/friendsgiving/main.webp','img/friendsgiving/square.webp','img/friendsgiving/pattern.webp','img/winter-workout/main.webp','img/winter-workout/square.webp','img/winter-workout/pattern.webp','fonts/limelight.woff2','img/christmas-party/main.webp','img/christmas-party/square.webp','img/christmas-party/pattern.webp','img/christmas-party/cfv-gold.webp','fonts/amatic.woff2','fonts/specialelite.woff2','img/halloween-workout/main.webp','img/halloween-workout/square.webp','img/halloween-workout/pattern.webp','fonts/alfaslab.woff2','img/stars-vs-stripes/main.webp','img/stars-vs-stripes/square.webp','img/stars-vs-stripes/pattern.webp','fonts/luckiest.woff2','img/beach-workout/main.webp','img/beach-workout/square.webp','img/beach-workout/pattern.webp','fonts/saira.woff2','img/murph/header.webp','img/murph/square.webp','img/murph/pattern.webp','img/shield/main.webp','img/shield/square.webp','img/shield/pattern.webp'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)))});
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await clients.claim()})()));
addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range')||/\.(mp4|webm)$/.test(u.pathname))return;
  e.respondWith((async()=>{
    try{const q=r.mode==='navigate'?await fetch(r):await fetch(r,{cache:'no-cache'});if(q.ok){const c=q.clone();e.waitUntil(caches.open(C).then(k=>k.put(r,c)))}return q}
    catch{return await caches.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&await caches.match('./'))||Response.error()}
  })());
});
