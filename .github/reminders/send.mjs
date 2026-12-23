// Sends the sign-up reminders at 12:00 PM Eastern, 20, 10 and 5 days before each event.
// An event's countdown only starts once every earlier event is over (remindAlways lists exceptions). Reads dates from events.js.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const LOG=new URL('./sent.json',import.meta.url),SITE='https://crossfitviera.github.io/events/',ZONE='America/New_York',DAYS=[20,10,5];
const load=()=>new Function(readFileSync(new URL('../../events.js',import.meta.url),'utf8')+';return{EVENTS,PUSH_APP_ID}')();
const add=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const nice=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'});
export function message(e,n){
  const team=/^(\d)-person/.exec(e.team||''),r=e.remind||{},fill=s=>s.replaceAll('{days}',n).replaceAll('{date}',nice(e.date));
  const who=team?(team[1]==='2'?'Grab your partner and sign up':`Grab your ${team[1]-1} teammates and sign up`):'Sign up';
  return{title:fill(r.title||`${e.name} is {days} days away!`),text:fill(r.text||`${who} at the gym. Already signed up? See you there!`)};
}
export function plan(events){
  const dated=events.filter(e=>e.date).sort((a,b)=>a.date.localeCompare(b.date)),out=[];
  for(const e of dated){
    const cleared=dated.filter(p=>p.date<e.date).map(p=>p.endDate||p.date).sort().pop()||'';
    for(const n of DAYS){const on=add(e.date,-n);out.push({id:e.id,days:n,on,skip:on<=cleared&&!e.remindAlways?.includes(n),...message(e,n)})}
  }
  return out;
}
// 12:00 PM Eastern on a day, as UTC, in both winter and summer time
export function noon(d){for(const h of[16,17]){const t=new Date(`${d}T${h}:00:00Z`);if(new Intl.DateTimeFormat('en-US',{timeZone:ZONE,hour:'numeric',hourCycle:'h23'}).format(t)==='12')return t}}
const eastern=t=>new Intl.DateTimeFormat('en-CA',{timeZone:ZONE}).format(t);
const uuid=s=>{const h=createHash('sha256').update(s).digest('hex');return`${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-a${h.slice(17,20)}-${h.slice(20,32)}`};
const NOBODY='nobody subscribed';
// Ways to say "everyone subscribed", in order; the next is only tried when OneSignal finds nobody.
const EVERYONE=[{included_segments:['Subscribed Users']},{included_segments:['Total Subscriptions']},{filters:[{field:'session_count',relation:'>',value:'0'}]}];
const auth=()=>{const key=process.env.ONESIGNAL_API_KEY;if(!key)throw new Error('ONESIGNAL_API_KEY is not set in the repository secrets');return{'Content-Type':'application/json',Authorization:'Key '+key}};
async function push(app,m,extra={}){
  for(const[i,who]of EVERYONE.entries()){
    const key=extra.idempotency_key?{idempotency_key:uuid(extra.idempotency_key+'|'+i)}:{};
    const q=await fetch('https://api.onesignal.com/notifications',{method:'POST',headers:auth(),
      body:JSON.stringify({app_id:app,target_channel:'push',...who,headings:{en:m.title},contents:{en:m.text},url:SITE+(m.id?'#'+m.id:''),chrome_web_icon:SITE+'img/icon-192.png',ttl:86400,...extra,...key})});
    const b=await q.json().catch(()=>({}));
    console.log('Audience',JSON.stringify(who),'->',q.status,JSON.stringify(b));
    if(q.ok&&b.id)return b.id;
    if(!/not subscribed|no subscri|segment/i.test(JSON.stringify(b.errors||'')))throw new Error(`OneSignal answered ${q.status}: ${JSON.stringify(b)}`);
  }
  return NOBODY;
}
async function main(){
  const{EVENTS,PUSH_APP_ID}=load(),mode=process.argv[2];
  if(mode==='list'){for(const r of plan(EVENTS))console.log(r.skip?'skip':'send',r.on,'|',r.id,r.days,'|',r.title,'|',r.text);return}
  if(!PUSH_APP_ID){console.log('Reminders are not set up yet.');return}
  if(mode==='test'){
    const g=await fetch(`https://api.onesignal.com/apps/${PUSH_APP_ID}/segments`,{headers:auth()});console.log('Audiences:',g.status,((await g.json().catch(()=>({}))).segments||[]).map(x=>x.name).join(', '));
    const id=await push(PUSH_APP_ID,{title:'CFV event reminders are working!',text:'This is a test. Tap to open the events app.'});
    if(id===NOBODY)throw new Error('OneSignal says nobody is subscribed, so nothing was sent.');
    console.log('Test sent:',id);return}
  const now=new Date(),today=eastern(now),sent=existsSync(LOG)?JSON.parse(readFileSync(LOG)):{};
  if(now>noon(today).getTime()+9*36e5){console.log('Too late in the day to send.');return}
  for(const r of plan(EVENTS).filter(r=>r.on===today&&!r.skip)){
    const k=`${r.id} ${r.days} days ${r.on}`;if(sent[k]){console.log('Already sent:',k);continue}
    const at=noon(today);
    const id=await push(PUSH_APP_ID,r,{idempotency_key:k,...(at>now?{send_after:at.toISOString()}:{})});
    if(id===NOBODY){console.log('Nobody is subscribed yet:',k);continue}
    sent[k]=id;writeFileSync(LOG,JSON.stringify(sent,null,1)+'\n');console.log('Scheduled:',k,sent[k]);
  }
}
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1].split('/').pop()))await main();
