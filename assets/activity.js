/* Public repository activity only. No credentials, personal API tokens or invented statistics. */
(function(root){
 'use strict';
 const OFFSET=19800000, DAY=86400000, WINDOW=14;
 const dateKey=(date)=>new Date(date.getTime()+OFFSET).toISOString().slice(0,10);
 function daysEnding(now){
  const today=Date.parse(dateKey(now)+'T00:00:00Z');
  return Array.from({length:WINDOW},(_,i)=>new Date(today-(WINDOW-1-i)*DAY).toISOString().slice(0,10));
 }
 function summarize(commits,now){
  const days=daysEnding(now),counts=new Map(days.map(d=>[d,0])),seen=new Set(),recent=[];
  for(const row of commits){
   if(row?.author?.login!=='aryanassit'||!(/^[0-9a-f]{40}$/i.test(row.sha))||seen.has(row.sha))continue;
   const date=new Date(row.commit?.author?.date);
   if(!Number.isFinite(date.getTime()))continue;
   const key=dateKey(date);
   if(!counts.has(key))continue;
   seen.add(row.sha);counts.set(key,counts.get(key)+1);
   recent.push({sha:row.sha,date:date.toISOString(),message:String(row.commit?.message||'Commit').split('\n')[0]});
  }
  recent.sort((a,b)=>b.date.localeCompare(a.date));
  return {days:days.map(key=>({key,count:counts.get(key)})),total:seen.size,recent:recent.slice(0,3)};
 }
 const api={dateKey,daysEnding,summarize};
 if(typeof module==='object'&&module.exports){module.exports=api;return}
 if(!root)return;
 const refresh=root.querySelector('[data-refresh-activity]'),status=root.querySelector('[data-activity-status]'),chart=root.querySelector('[data-activity-chart]'),total=root.querySelector('[data-activity-total]'),recent=root.querySelector('[data-activity-recent]');
 if(!refresh||!status||!chart||!total||!recent||typeof fetch!=='function')return;
 refresh.hidden=false;
 const formatDate=key=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(key+'T00:00:00Z'));
 const el=(tag,text,className)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(className)n.className=className;return n};
 function render(data){
  const max=Math.max(1,...data.days.map(d=>d.count));
  const items=data.days.map(d=>{
   const item=el('li',undefined,'activity-day');
   const bar=el('span',undefined,'activity-bar');bar.setAttribute('aria-hidden','true');bar.style.setProperty('--level',String(d.count/max));
   item.append(el('b',String(d.count)),bar,el('time',formatDate(d.key)));item.lastChild.dateTime=d.key;return item;
  });
  chart.replaceChildren(...items);total.textContent=String(data.total);
  const commits=data.recent.map(c=>{const a=el('a',c.message);a.href='https://github.com/aryanassit/Portfolio/commit/'+c.sha;a.target='_blank';a.rel='noopener noreferrer';const li=el('li');li.append(el('code',c.sha.slice(0,7)),a);return li});
  recent.replaceChildren(...commits);
 }
 let running=false;
 refresh.addEventListener('click',async()=>{
  if(running)return;running=true;refresh.disabled=true;status.textContent='Updating public commit history…';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try{
   const now=new Date(),since=new Date(daysEnding(now)[0]+'T00:00:00+05:30').toISOString(),rows=[];
   let finished=false;
   for(let page=1;page<=5;page++){
    const url='https://api.github.com/repos/aryanassit/Portfolio/commits?sha=main&per_page=100&since='+encodeURIComponent(since)+'&page='+page;
    const res=await fetch(url,{signal:controller.signal,credentials:'omit',headers:{Accept:'application/vnd.github+json'}});
    if(!res.ok)throw new Error('GitHub HTTP '+res.status);
    const list=await res.json();if(!Array.isArray(list))throw new Error('Unexpected response');
    rows.push(...list);if(list.length<100){finished=true;break}
   }
   if(!finished)throw new Error('History exceeds refresh limit');
   render(summarize(rows,now));status.textContent='Updated '+formatDate(dateKey(now))+' '+dateKey(now).slice(0,4)+' · India time';
  }catch(_){status.textContent='Live refresh unavailable. Showing the last verified activity.'}
  finally{clearTimeout(timer);refresh.disabled=false;running=false}
 });
})(typeof document==='undefined'?null:document.querySelector('[data-activity]'));
