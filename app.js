{
const M=['January','February','March','April','May','June','July','August','September','October','November','December'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const list=(a,t='ul',c='')=>`<${t} class="${c}">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</${t}>`;
const day=(e,k='date')=>{if(!e[k])return null;const[y,m,d]=e[k].split('-').map(Number);return new Date(y,m-1,d)};
const mon=e=>+(e.date||e.month).split('-')[1]-1;
const when=e=>e.dateText||(e.date?day(e).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}):M[mon(e)]+', day to be announced');
const n=new Date(),today=new Date(n.getFullYear(),n.getMonth(),n.getDate());
const evs=[...EVENTS].sort((a,b)=>(a.date||a.month+'-99').localeCompare(b.date||b.month+'-99'));
const past=e=>e.date&&(day(e,'endDate')||day(e))<today;
const root=document.getElementById('app');

const video=v=>{
  const t=esc(v.title),id=encodeURIComponent(v.youtube||'');
  if(v.file)return `<div class="vid"><video class="scr" controls playsinline preload="${v.poster?'none':'metadata'}" ${v.poster?`poster="${esc(v.poster)}"`:''} src="${esc(v.file)}" aria-label="${t||'Event video'}"></video>${t}</div>`;
  if(id&&EMBED_YOUTUBE)return `<div class="vid"><iframe class="scr" src="https://www.youtube-nocookie.com/embed/${id}" title="${t}" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>${t}</div>`;
  if(id)return `<a class="vid" href="https://youtu.be/${id}" target="_blank" rel="noopener"><div class="scr"><i></i></div>${t}</a>`;
  return `<div class="vid"><div class="scr"><i></i></div>${t}</div>`;
};
const vids=a=>a?.length?`<div class="vids">${a.map(video).join('')}</div>`:'';

const wod=w=>`<article class="wod"><h3>${esc(w.name)}</h3><p class="f">${esc(w.format)}</p>${w.cap?`<p>Time cap ${esc(w.cap)}</p>`:''}
<ul class="moves${w.setOf?' sets':''}">${(w.moves||[]).map((m,i)=>`<li${w.setOf?` class="s${Math.floor(i/w.setOf)%2}${i%w.setOf?'':' first'}"`:''}><b>${esc(m.n)}</b><span><strong>${esc(m.move)}</strong>${m.note?`<span>${esc(m.note)}</span>`:''}</span></li>`).join('')}</ul>
${w.notes?`<p>${esc(w.notes)}</p>`:''}${w.scaling?`<h4>Scaling options</h4>${list(w.scaling)}`:''}${w.standards?`<h4>Movement standards</h4>${list(w.standards)}`:''}${vids(w.videos)}</article>`;

const opts=o=>`<div class="opts"><h3>${esc(o.title)}</h3>${o.text?`<p>${esc(o.text)}</p>`:''}${o.list?list(o.list,'ul','steps'):''}${o.cards?`<div class="ogrid">${o.cards.map(c=>`<article><h4>${esc(c.name)}</h4>${c.parts.map(([h,...m])=>`<p>${esc(h)}</p>${list(m)}`).join('')}</article>`).join('')}</div>`:''}</div>`;

function home(){
  const nx=evs.find(e=>!past(e)),d=nx&&day(nx),left=d?Math.max(0,Math.round((d-today)/864e5)):null;
  return `<header class="dark hero"><div class="in"><div><h1>${YEAR} events</h1><p>Dates, workouts, courses and videos for every CrossFit Viera event.</p></div><img src="img/badge.png" alt="CrossFit Viera" width="900" height="1104"></div></header>
<section class="band green next">${nx?`<a class="in" href="#${esc(nx.id)}">${nx.thumb?`<img class="nx" src="${esc(nx.thumb)}" alt="" width="120" height="120">`:''}<div><p>Next up</p><h2>${esc(nx.name)}</h2><p>${esc(when(nx))}${nx.time?', '+esc(nx.time):''}</p></div>${left!=null?`<div class="count"><b>${left||(nx.endDate?'Now':'Today')}</b>${left?(left==1?'day to go':'days to go'):''}</div>`:''}</a>`
  :`<div class="in"><div><h2>The ${YEAR} lineup is on its way</h2><p>Events will show up here as they are announced.</p></div></div>`}</section>
${remind()}<main class="band"><div class="in"><h2>The year</h2><ul class="year">${M.map((m,i)=>{const a=evs.filter(e=>mon(e)==i);
  return `<li class="${a.length?'':'open'}"><span class="m">${m.slice(0,3)}</span><div>${a.map(e=>`<a class="ev ${past(e)?'past':''}" href="#${esc(e.id)}">${e.thumb||e.image?`<img src="${esc(e.thumb||e.image)}" alt="" width="72" height="72">`:''}<span><strong>${esc(e.name)}</strong>${esc(when(e))}${e.time?', '+esc(e.time):''}</span></a>`).join('')||'<span>Nothing scheduled</span>'}</div></li>`}).join('')}</ul>
${!SHOW_SAMPLE?'':'<a class="btn" href="#sample">See a sample event page</a>'}</div></main>${foot()}`;
}
const foot=e=>`<footer><div class="in"><img src="${e?.theme?.logo||'img/wide.png'}" alt="CrossFit Viera"><p>Sign up for events at the gym. Ask any coach.</p>${top===self&&!matchMedia('(display-mode:standalone)').matches?`<details><summary>Save this app to your home screen</summary><p>iPhone: open in Safari, tap Share, then Add to Home Screen.</p><p>Android: open in Chrome, tap the menu, then Add to Home screen.</p></details>`:''}</div></footer>`;

// Sign-up reminders (OneSignal). Hidden until PUSH_APP_ID is filled in.
const iosTab=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),installed=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const pushOK=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
let OS=null,pushState=iosTab&&!installed?'save':!pushOK()?'none':'wait';
const remind=()=>!PUSH_APP_ID||pushState==='none'?'':`<section class="band remind" id="s-remind" aria-live="polite">${remindIn()}</section>`;
const remindIn=()=>`<div class="in"><h2>${pushState==='on'?'Reminders are on':'Never miss a sign-up'}</h2>${{
  save:'<p>Get a reminder on your phone before each event. First save this app: in Safari, tap Share, then Add to Home Screen. Then open it from your home screen and turn on reminders here.</p>',
  wait:'<p>Get a reminder on your phone as each event gets close.</p><button type="button" class="btn" disabled>Turn on event reminders</button>',
  off:'<p>Get a reminder on your phone as each event gets close.</p><button type="button" class="btn" data-push="on">Turn on event reminders</button>',
  busy:'<p>Tap Allow when your phone asks.</p><button type="button" class="btn" disabled>Turning on…</button>',
  on:'<p>We\'ll remind you before each event. Sign up at the gym with any coach.</p><button type="button" class="lnk" data-push="off">Turn off reminders</button>',
  blocked:'<p>Notifications are blocked for this app. Open your phone\'s Settings, find CFV Events under Notifications and allow them, then come back here.</p>',
  fail:'<p>Reminders couldn\'t load. Check your connection, then close and reopen the app.</p>'}[pushState]}</div>`;
const setPush=s=>{pushState=s;const x=document.getElementById('s-remind');if(x){if(s==='none')x.remove();else x.innerHTML=remindIn()}};
const readPush=()=>setPush(OS.User.PushSubscription.optedIn&&Notification.permission==='granted'?'on':Notification.permission==='denied'?'blocked':'off');
if(PUSH_APP_ID&&pushState==='wait'&&top===self){
  (window.OneSignalDeferred=window.OneSignalDeferred||[]).push(async o=>{
    try{
      await o.init({appId:PUSH_APP_ID,serviceWorkerPath:'events/push/OneSignalSDKWorker.js',serviceWorkerParam:{scope:'/events/push/'},autoResubscribe:true,notifyButton:{enable:false},promptOptions:{slidedown:{prompts:[]}},welcomeNotification:{title:'Reminders are on',message:"We'll let you know before each CFV event."}});
      OS=o;o.User.PushSubscription.addEventListener('change',readPush);o.Notifications.addEventListener('permissionChange',readPush);readPush();
    }catch(err){console.warn('Reminders unavailable',err);setPush('fail')}
  });
  const s=document.createElement('script');s.src='https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';s.defer=true;s.onerror=()=>setPush('fail');document.head.append(s);
}
root.addEventListener('click',async ev=>{const b=ev.target.closest('[data-push]');if(!b||!OS)return;const on=b.dataset.push==='on';
  const go=on?OS.User.PushSubscription.optIn():OS.User.PushSubscription.optOut();if(on)setPush('busy');
  try{await go}catch{}readPush()});

function event(e){
  const c=e.course,hasW=e.workouts?.length||e.workoutsHidden;
  const tabs=[['info','Info',1],['workouts','Workouts',hasW],['course','Course',c],['bring','What to bring',e.bring]].filter(t=>t[2]);
  const f=[['Date',when(e),'w'],[e.timeLabel||'Start',e.time],['Check-in',e.checkIn],['Where',e.place],['Teams',e.team]].filter(x=>x[1]);
  return `<nav class="top" aria-label="Event sections"><div class="in" style="padding-inline:max(5vw,16px)"><a href="#home">All events</a>${tabs.map(t=>`<button type="button" data-go="${t[0]}">${t[1]}</button>`).join('')}</div></nav>
${e.sample?'<p class="note">Sample page showing the layout. All details and workouts here are examples.</p>':''}
<header class="band dark ${e.image?'art':''}" id="s-info"><div class="in poster"><div class="pic">${e.image?`<img class="full" src="${esc(e.image)}" alt="${esc(e.imageAlt||e.name)}">`:'<img src="img/wide.png" alt="CrossFit Viera">'}</div>
<div><h1 class="${e.imageHasName?'sr':''}">${esc(e.name)}</h1><dl class="facts">${f.map(x=>`<div class="${x[2]||''}"><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>${e.about?`<p class="about">${esc(e.about)}</p>`:''}</div></div></header>
${e.how?`<section class="band green"><div class="in"><h2>How it works</h2>${list(e.how,'ol','steps')}${e.sides?`<div class="sides">${e.sides.map(s=>`<b style="background:${esc(s.color)}">${esc(s.name)}</b>`).join('<i>VS</i>')}</div>`:''}</div></section>`:''}
${e.matt?`<section class="band green"><div class="in"><h2>${esc(e.matt.title)}</h2>${e.matt.text?`<p>${esc(e.matt.text)}</p>`:''}${vids([{...e.matt,title:''}])}</div></section>`:''}
${hasW?`<section class="band" id="s-workouts"><div class="in"><h2>Workouts</h2>${e.workoutsHidden?'<p>Workouts coming soon. Check back here.</p>':e.workouts.map(wod).join('')+(e.options||[]).map(opts).join('')}</div></section>`:''}
${c?`<section class="band green" id="s-course"><div class="in"><h2>The course</h2>${c.distance?`<h3>${esc(c.distance)}</h3>`:''}${c.image?`<img class="course" src="${esc(c.image)}" alt="Course map">`:e.sample?'<div class="slot">Your course map goes here</div>':''}${c.text?`<p>${esc(c.text)}</p>`:''}${c.steps?list(c.steps,'ol','steps'):''}${vids(c.videos)}</div></section>`:''}
${e.bring?`<section class="band" id="s-bring"><div class="in"><h2>What to bring</h2>${list(e.bring,'ul','steps')}</div></section>`:''}${past(e)||e.sample?'':remind()}${foot(e)}`;
}
let homeY=0,shown=null;
function route(){
  const id=location.hash.slice(1),e=[...evs,...(SHOW_SAMPLE?[SAMPLE]:[])].find(x=>x.id===id);
  if(shown==='home'&&e)homeY=lastY;
  root.innerHTML=e?event(e):home();
  const th=e?.theme;root.removeAttribute('style');
  if(th)for(const[k,v]of Object.entries({bg:th.bg,accent:th.accent,accent2:th.accent2||th.accent,text:th.text,pattern:th.pattern&&`url("${new URL(th.pattern,location.href.split('#')[0])}")`,face:th.font&&`"${th.font}"`,hi:th.hi,card:th.card,cardline:th.cardline,head:th.head,label:th.label,case:th.case}))if(v)root.style.setProperty('--t-'+k,v);
  document.body.style.background=th?th.bg:'';document.querySelector('meta[name=theme-color]').content=th?th.bg:'#231f20';
  const base=th?'themed '+(th.head?'headed ':'')+(th.caution?'caution ':'')+(th.label?'labeled ':''):'';root.className=base;void root.offsetWidth;root.className=base+(shown===null?'':e?'fwd':'back');
  shown=e?'event':'home';scrollTo(0,e?0:homeY);
}
root.addEventListener('click',ev=>{const b=ev.target.closest('[data-go]');if(b)document.getElementById('s-'+b.dataset.go).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
let lastY=0;addEventListener('scroll',()=>{lastY=scrollY},{passive:true});
history.scrollRestoration='manual';
// Only one video plays at a time.
root.addEventListener('play',ev=>root.querySelectorAll('video').forEach(v=>{if(v!==ev.target)v.pause()}),true);
// If a phone refuses to stream the file, load it whole and play that.
root.addEventListener('error',async ev=>{const v=ev.target;if(v.tagName!=='VIDEO'||v.dataset.retry)return;v.dataset.retry=1;
  try{const q=await fetch(v.getAttribute('src'));if(q.ok)v.src=URL.createObjectURL(await q.blob())}catch{}},true);
addEventListener('hashchange',route);route();
if(top===self&&'serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
