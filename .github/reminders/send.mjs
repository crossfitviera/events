// Event reminders, for every event with a date in events.js:
//   one month, 15 days and 7 days before, at 12:00 PM Eastern, then the day of the event
//   (6:00 AM Eastern for morning events, 12:00 PM for evening ones).
// An event can replace any message with remind:{30:{title,text}, 15:{...}, 7:{...}, 0:{...}}.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const LOG=new URL('./sent.json',import.meta.url),SITE='https://crossfitviera.github.io/events/',ZONE='America/New_York',DAYS=[30,15,7,0];
const load=()=>new Function(readFileSync(new URL('../../events.js',import.meta.url),'utf8')+';return{EVENTS,PUSH_APP_ID}')();
const add=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const monthBefore=d=>{const[y,m,k]=d.split('-').map(Number),last=new Date(Date.UTC(y,m-1,0)).getUTCDate();return new Date(Date.UTC(y,m-2,Math.min(k,last))).toISOString().slice(0,10)};
const morning=e=>/\bAM\b/.test(e.checkIn||e.time||'');
const known=s=>s&&!/announced|confirmed/i.test(s);
export function message(e,n){
  const size=+(/^(\d)-person/.exec(e.team||'')||[])[1],crew=size===2?'partner':size?`${size-1} teammates`:'',r=(e.remind||{})[n]||{};
  const workouts=e.workouts?.length&&!e.workoutsHidden,where=known(e.place)?(/^Starts at/.test(e.place)?` at ${/^Starts at ([^,]+)/.exec(e.place)[1]}`:` at ${e.place}`):'';
  const start=!known(e.time)?'':e.timeLabel==='Start times'?`Start times are ${e.time}`:`We start at ${e.time}`;
  const arrive=known(e.checkIn)&&e.checkIn!==e.time?`Check-in is ${e.checkIn}${where}. ${start}.`:start?`${start}${where}.`:'';
  const d={
    30:[`${e.name} is one month away!`,crew?`Time to find your ${crew} and get signed up at the gym.`:'Get signed up at the gym with any coach.'],
    15:[`${e.name} is 15 days away!`,crew?`Got your ${crew}? Make sure to get signed up at the gym!`:'Make sure to get signed up at the gym!'],
    7:[`${e.name} is one week away!`,`${workouts?'Check out the workout in the app. ':''}Final call to get signed up at the gym!`],
    0:[`${e.name} is today!`,`${arrive} See you there!`.trim()]}[n];
  return{title:r.title||d[0],text:r.text||d[1]};
}
export function plan(events){
  const out=[];
  for(const e of events.filter(e=>e.date))for(const n of DAYS){
    const on=n===30?monthBefore(e.date):add(e.date,-n);
    out.push({id:e.id,days:n,on,at:clock(on,n===0&&morning(e)?6:12),...message(e,n)});
  }
  return out.sort((a,b)=>a.at-b.at);
}
// An Eastern clock hour on a day, as UTC, in both winter and summer time
export function clock(d,hour){for(const h of[4,5]){const t=new Date(`${d}T${String(hour+h).padStart(2,'0')}:00:00Z`);if(+new Intl.DateTimeFormat('en-US',{timeZone:ZONE,hour:'numeric',hourCycle:'h23'}).format(t)===hour)return t}}
const uuid=s=>{const h=createHash('sha256').update(s).digest('hex');return`${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-a${h.slice(17,20)}-${h.slice(20,32)}`};
const NOBODY='nobody subscribed';
// Ways to say "everyone subscribed", in order; the next is only tried when OneSignal finds nobody.
const EVERYONE=[{filters:[{field:'session_count',relation:'>',value:'0'}]},{included_segments:['Total Users']}];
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
  if(mode==='list'){for(const r of plan(EVENTS))console.log(r.at.toLocaleString('en-US',{timeZone:ZONE,month:'short',day:'2-digit',hour:'numeric'}),'|',r.title,'|',r.text);return}
  if(!PUSH_APP_ID){console.log('Reminders are not set up yet.');return}
  if(mode==='test'){
    const g=await fetch(`https://api.onesignal.com/apps/${PUSH_APP_ID}/segments`,{headers:auth()});console.log('Audiences:',g.status,((await g.json().catch(()=>({}))).segments||[]).map(x=>x.name).join(', '));
    const id=await push(PUSH_APP_ID,{title:'CFV event reminders are working!',text:'This is a test. Tap to open the events app.'});
    if(id===NOBODY)throw new Error('OneSignal says nobody is subscribed, so nothing was sent.');
    console.log('Test sent:',id);return}
  // Hands over anything due in the next 24 hours, so 6:00 AM messages are ready the day before.
  // Late ones still go out: up to 9 hours for noon messages, 90 minutes for 6:00 AM ones.
  const now=new Date(),sent=existsSync(LOG)?JSON.parse(readFileSync(LOG)):{},H=36e5;
  for(const r of plan(EVENTS).filter(r=>r.at-now<=24*H&&now-r.at<=(r.at.getTime()===clock(r.on,6).getTime()?1.5:9)*H)){
    const k=`${r.id} ${r.days} days ${r.on}`;if(sent[k]){console.log('Already sent:',k);continue}
    const id=await push(PUSH_APP_ID,r,{idempotency_key:k,...(r.days===0?{ttl:21600}:{}),...(r.at>now?{send_after:r.at.toISOString()}:{})});
    if(id===NOBODY){console.log('Nobody is subscribed yet:',k);continue}
    sent[k]=id;writeFileSync(LOG,JSON.stringify(sent,null,1)+'\n');console.log('Scheduled:',k,sent[k]);
  }
}
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1].split('/').pop()))await main();
