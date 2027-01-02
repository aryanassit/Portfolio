'use strict';
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const reduced=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:true};

function setupSunset(){
 const world=$('.world');if(!world)return;
 const stages=[
  {p:0,a:[39,31,58],b:[158,80,111],c:[247,163,115]},
  {p:.27,a:[36,31,56],b:[112,65,102],c:[206,118,112]},
  {p:.56,a:[12,19,40],b:[27,29,54],c:[57,43,73]},
  {p:.72,a:[13,20,39],b:[30,29,54],c:[65,47,79]},
  {p:1,a:[47,69,103],b:[123,100,132],c:[238,169,125]}
 ];
 const rgb=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';
 const state={progress:0};let queued=false;
 function draw(p){
  p=Math.max(0,Math.min(1,p));
  const i=stages.findIndex(s=>s.p>=p),hi=stages[Math.max(1,i)],lo=stages[Math.max(0,i-1)],t=(p-lo.p)/(hi.p-lo.p);
  world.style.setProperty('--sky-a',rgb(lo.a,hi.a,t));world.style.setProperty('--sky-b',rgb(lo.b,hi.b,t));world.style.setProperty('--sky-c',rgb(lo.c,hi.c,t));
  const morning=Math.max(0,(p-.72)/.28);
  const sunTop=p<.56?32+100*p:88-34*morning;
  const alpha=p<.56?Math.max(0,1-p*2.1):morning*.85;
  const stars=Math.max(0,Math.min(1,p<.65?(p-.22)/.36:(1-p)/.35));
  world.style.setProperty('--sun-top',reduced.matches?'32%':sunTop+'%');world.style.setProperty('--sun-alpha',reduced.matches?.75:alpha);
  world.style.setProperty('--night',stars);world.style.setProperty('--progress',p);
  const phase=p<.23?'Golden hour':p<.46?'Sunset':p<.63?'Blue hour':p<.76?'Midnight':p<.93?'First light':'Sunrise';
  document.documentElement.dataset.skyPhase=phase.toLowerCase().replaceAll(' ','-');
 }
 const read=()=>scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
 function plain(){queued=false;draw(read())}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(plain)}}
 if(typeof gsap!=='undefined'&&typeof ScrollTrigger!=='undefined'&&!reduced.matches){
  gsap.registerPlugin(ScrollTrigger);
  gsap.to(state,{progress:1,ease:'none',onUpdate:()=>draw(state.progress),scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:.35,invalidateOnRefresh:true}});
  world.dataset.scrollEngine='gsap-scrolltrigger';draw(read());
 }else{addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);world.dataset.scrollEngine='native';plain()}
}

function setupFlashlight(){
 const button=$('#flash-toggle'),zone=$('.spotlight-zone');if(!button||!zone)return;
 let enabled=false;
 const setPoint=(x,y)=>{const r=zone.getBoundingClientRect();zone.style.setProperty('--light-x',Math.min(r.width,Math.max(0,x-r.left))+'px');zone.style.setProperty('--light-y',Math.min(r.height,Math.max(0,y-r.top))+'px')};
 button.addEventListener('click',()=>{enabled=!enabled;button.setAttribute('aria-pressed',String(enabled));zone.classList.toggle('flash',enabled);button.textContent='Project spotlight: '+(enabled?'on':'off');if(enabled){const r=zone.getBoundingClientRect();setPoint(r.left+r.width*.4,r.top+130)}});
 zone.addEventListener('pointermove',e=>{if(enabled)setPoint(e.clientX,e.clientY)},{passive:true});zone.addEventListener('pointerdown',e=>{if(enabled)setPoint(e.clientX,e.clientY)},{passive:true});
 zone.addEventListener('focusin',e=>{if(enabled){const r=e.target.getBoundingClientRect();setPoint(r.left+r.width/2,r.top+r.height/2)}});
}

const snapshot={"head":"c2aebeba35bf6f4503b237deb60326386d0055b4","count":73,"counts":{"2026-12-31":19,"2026-12-30":12,"2026-12-29":11,"2026-12-28":26,"2026-12-27":4,"2026-12-19":1},"latest":[{"sha":"c2aebeba35bf6f4503b237deb60326386d0055b4","message":"feat: add verified refreshable repository activity with an honest scoped commit chart","url":"https://github.com/aryanassit/Portfolio/commit/c2aebeba35bf6f4503b237deb60326386d0055b4"},{"sha":"84cc4350478670d36a1bead0364d2498976775eb","message":"feat: showcase the real NeuroTrade landing page and clarify the MockStar demo access","url":"https://github.com/aryanassit/Portfolio/commit/84cc4350478670d36a1bead0364d2498976775eb"},{"sha":"131c5c20a8cc95b1270582a5386aba970a95e9da","message":"feat: create an original animated engineering signal map with interactive technical layers","url":"https://github.com/aryanassit/Portfolio/commit/131c5c20a8cc95b1270582a5386aba970a95e9da"}],"truncated":false};
const indiaDay=(date)=>new Date(Date.parse(date)+19800000).toISOString().slice(0,10);
function dayRange(end){const d=new Date(end+'T00:00:00Z');return Array.from({length:14},(_,i)=>new Date(d.getTime()-(13-i)*86400000).toISOString().slice(0,10))}
function renderStats(counts,days){
 const max=Math.max(1,...days.map(d=>counts[d]||0)),total=days.reduce((sum,d)=>sum+(counts[d]||0),0);$('#total').textContent=String(total);const bars=$('#bars');bars.replaceChildren();
 days.forEach(d=>{const n=counts[d]||0,el=document.createElement('div');el.className='bar-day';el.setAttribute('role','listitem');el.setAttribute('aria-label',d+': '+n+' commits');el.title=d+': '+n+' commits';const count=document.createElement('b'),bar=document.createElement('i'),label=document.createElement('span');count.textContent=n;bar.style.setProperty('--bar',(n/max*76)+'%');label.textContent=d.slice(-2);el.append(count,bar,label);bars.append(el)});
}
function setupStats(){
 if(!$('#bars'))return;
 renderStats(snapshot.counts,dayRange('2026-12-31'));
 if(typeof IntersectionObserver==='function'){const seen=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){seen.disconnect();$('#refresh').click()}});seen.observe($('#activity'))}
 $('#refresh').addEventListener('click',async()=>{
  const button=$('#refresh'),status=$('#stats-status');button.disabled=true;button.textContent='Refreshing…';status.textContent='Refreshing public repository history…';
  const today=indiaDay(new Date().toISOString()),days=dayRange(today),since=new Date(days[0]+'T00:00:00+05:30').toISOString(),counts={},seen=new Set();let complete=false;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
  try{
   for(let page=1;page<=5;page++){
    const response=await fetch('https://api.github.com/repos/aryanassit/Portfolio/commits?sha=main&per_page=100&since='+encodeURIComponent(since)+'&page='+page,{signal:controller.signal});
    if(!response.ok)throw Error('GitHub unavailable');
    const rows=await response.json();if(!Array.isArray(rows))throw Error('Invalid data');
    rows.forEach(row=>{if(row.author?.login!=='aryanassit'||seen.has(row.sha))return;seen.add(row.sha);const d=indiaDay(row.commit.author.date);if(days.includes(d))counts[d]=(counts[d]||0)+1});
    if(rows.length<100){complete=true;break}
   }
   if(!complete)throw Error('History too large for preview refresh');renderStats(counts,days);$('#asof').textContent='Updated '+today+' · IST';status.textContent='Updated from the public GitHub API.';
  }catch{status.textContent='Live refresh unavailable; showing the last verified data.'}
  finally{clearTimeout(timer);button.disabled=false;button.textContent='Refresh';}
 });
}

function setupCompactNav(){
 const header=$('.compact-nav'),button=$('.nav-toggle');if(!header||!button)return;
 const narrow=matchMedia('(max-width: 790px)');let open=false;
 const setOpen=(value,restore=false)=>{open=value;button.setAttribute('aria-expanded',String(open));header.classList.toggle('menu-open',open);if(restore)button.focus()};
 header.classList.add('nav-ready');button.hidden=false;
 button.addEventListener('click',()=>setOpen(!open));
 header.querySelector('nav').addEventListener('click',e=>{if(open&&e.target.closest('a'))setOpen(false)});
 document.addEventListener('keydown',e=>{if(open&&e.key==='Escape')setOpen(false,true)});
 document.addEventListener('click',e=>{if(open&&!header.contains(e.target))setOpen(false)});
 narrow.addEventListener?.('change',()=>setOpen(false));
}
if(typeof document!=='undefined'){setupSunset();setupFlashlight();setupStats();setupCompactNav();}
if(typeof module!=='undefined'){module.exports={dayRange,indiaDay}}
