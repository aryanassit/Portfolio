(()=>{'use strict';
const G=globalThis.SignalFlight,c=document.querySelector('#flight-map');if(!G||!c)return;const ctx=c.getContext('2d');if(!ctx)return;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],motion=matchMedia('(prefers-reduced-motion: reduce)');
const W=G.W,H=G.H,city=document.createElement('canvas');city.width=W;city.height=H;const b=city.getContext('2d');
let seed=93481;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function poly(g,p,fill,stroke){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}}
function line(g,p,color,width=1,dash=[]){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.setLineDash(dash);g.stroke();g.setLineDash([])}
function circle(g,x,y,r,color){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()}
function ring(g,x,y,r,color,w=1){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle=color;g.lineWidth=w;g.stroke()}
function glow(g,x,y,r,color){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,'transparent');circle(g,x,y,r,gr)}
function text(g,x,y,t,color,size=13,align='center'){g.font='600 '+size+'px system-ui';g.textAlign=align;g.lineWidth=4;g.strokeStyle='#0b1527';g.strokeText(t,x,y);g.fillStyle=color;g.fillText(t,x,y)}
const ground=b.createLinearGradient(0,0,W,H);ground.addColorStop(0,'#30445b');ground.addColorStop(.45,'#17293d');ground.addColorStop(1,'#382840');b.fillStyle=ground;b.fillRect(0,0,W,H);
for(let y=0;y<H;y+=20)line(b,[[0,y],[W,y]],'#fff1',.5);for(let x=0;x<W;x+=20)line(b,[[x,0],[x,H]],'#fff1',.5);
// Original city plan: two districts divided by a luminous river and three bridges.
const river=[[550,-20],[500,90],[545,180],[488,270],[530,360],[465,450],[500,600]];
line(b,river,'#183b4c',130);line(b,river,'#264e61',107);line(b,river,'#367288',80);line(b,river,'#62b3bc36',3,[12,16]);
for(let y=30;y<H;y+=21){const x=500+Math.sin(y*.038)*15;line(b,[[x-20,y],[x+34,y+5]],'#c7f3de25',1.5)}
const roads=[0,120,240,360,640,760,880,1000],cross=[20,140,260,380,500,575];for(const x of roads){line(b,[[x,0],[x,H]],'#0d172d',25);line(b,[[x,0],[x,H]],'#35445c',20);line(b,[[x,0],[x,H]],'#92afc35e',1,[8,14])}for(const y of cross){line(b,[[0,y],[W,y]],'#0d162b',25);line(b,[[0,y],[W,y]],'#53617a',20);line(b,[[0,y],[W,y]],'#21566e',17);line(b,[[0,y],[W,y]],'#c3cbe669',1,[8,13])}
function building(x,y,w,l,h,hue){const dx=h*.32,dy=-h*.55;poly(b,[[x+11,y+6],[x+w+17,y+6],[x+w+l*.18+17,y+l*.7+15],[x+15,y+l*.7+15]],'#080d2054');const front=[[x,y+l*.7],[x+w,y+l*.7],[x+w+dx,y+l*.7+dy],[x+dx,y+l*.7+dy]],side=[[x+w,y],[x+w,y+l*.7],[x+w+dx,y+l*.7+dy],[x+w+dx,y+dy]],roof=[[x+dx,y+dy],[x+w+dx,y+dy],[x+w+dx,y+l*.7+dy],[x+dx,y+l*.7+dy]];poly(b,front,'hsl('+hue+' 29% 28%)','#121c30');poly(b,side,'hsl('+hue+' 30% 18%)','#121c30');poly(b,roof,'hsl('+hue+' 27% 37%)','#b2c7d32b');for(let i=4;i<w-4;i+=9)for(let j=3;j<h*.48-3;j+=8){if(rand()<.77){b.fillStyle=rand()<.36?'#ffc890af':'#9ce4d79c';b.fillRect(x+dx+i-j*.50,y+l*.7+dy+j,4,3)}}line(b,[[x+dx,y+dy],[x+w+dx,y+dy]],'#c5d6ff50',1.6);if(h>50){b.fillStyle='#233248';b.fillRect(x+dx+w*.35,y+dy+l*.18,w*.25,l*.28);circle(b,x+dx+w*.45,y+dy+l*.3,2,'#ffc27a')}}
for(const y of [54,175,295,415,535])for(const x of [31,150,270,670,790,910]){for(let k=0;k<3;k++){const xx=x+(k%2)*39+rand()*8,yy=y+Math.floor(k/2)*34+rand()*8,w=24+rand()*17,l=21+rand()*15,h=20+rand()*72;building(xx,yy,w,l,h,rand()<.55?220+rand()*25:280+rand()*25)}}
// Painted waterfront lights, trees and plazas.
for(let i=0;i<26;i++){const y=20+i*22,x=500+Math.sin(y*.012)*15;circle(b,x-68,y,3,'#f5c78eaa');circle(b,x+67,y,3,'#91f3d5aa');}
for(let i=0;i<52;i++){const x=rand()*W,y=rand()*H;if((x>380&&x<440)||(x>570&&x<620)){circle(b,x,y,8,'#1b3c4c');circle(b,x-2,y-3,5,'#6da89a')}}
G.missions.forEach(m=>{const {x,y}=m.tower;glow(b,x,y,76,m.color+'37');circle(b,x,y,43,'#101c30');ring(b,x,y,42,m.color+'a0',2);ring(b,x,y,32,m.color+'55',1);building(x-17,y+9,27,25,58,210);line(b,[[x-26,y+28],[x+26,y+28]],m.color+'a0',2)});
text(b,94,555,'AFTERGLOW / WEST DISTRICT','#abc5d2',10,'left');text(b,968,555,'EAST DISTRICT','#abc5d2',10,'right');
let state=G.start('free'),phase='ready',selected=G.missions[0].id,autoRoute=null,keys=new Set(),touchDirs=new Set(),target=null,manualBoost=false,particles=[],trails=[],last=0,lastHud=0,best=0,visible=true,active=true;
try{best=Number(localStorage.getItem('afterglow-flight-best'))||0}catch{}
function burst(x,y,color,count=24){if(motion.matches)return;for(let i=0;i<count;i++){const a=rand()*6.28,v=30+rand()*140;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.4+rand()*.65,max:.9,color})}}
function targetRing(x,y,color,t,isTower){const pulse=motion.matches?0:Math.sin(t*3)*4;glow(ctx,x,y,isTower?72:55,color+'7a');ring(ctx,x,y,(isTower?36:25)+pulse,color+'ab',2);ring(ctx,x,y,(isTower?46:35)-pulse*.6,color+'55',1);for(let i=0;i<4;i++){const a=i*Math.PI/2+(motion.matches?0:t*.35),r=isTower?46:35;circle(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,3,color)}}
function diamond(x,y,r,col){poly(ctx,[[x,y-r],[x+r*.72,y],[x,y+r],[x-r*.72,y]],col);poly(ctx,[[x,y-r],[x,y+r],[x-r*.72,y]],'#fff9')}
function draw(t,dt){ctx.drawImage(city,0,0);
 const time=motion.matches?0:t;const m=G.missions[state.mission],goal=autoRoute&&state.completed.includes(autoRoute)?G.missions.find(p=>p.id===autoRoute).tower:G.target(state);const goalColor=m?.color||'#adffd6';
 // traffic paths provide a sense of scale and speed; decorative only
 for(let i=0;i<13;i++){const y=[20,140,260,380,500][i%5],x=(i*127+time*(50+i%3*18))%W;line(ctx,[[x-25,y-4],[x+10,y-4]],i%2?'#ffc28b90':'#8ce4e8a0',3)}
 for(let i=0;i<8;i++){const x=[120,240,360,640,760,880][i%6],y=(i*119+time*(34+i%2*45))%H;line(ctx,[[x+5,y-14],[x+5,y+4]],'#d3bbff88',2.5)}
 G.missions.forEach((p,i)=>{const done=state.completed.includes(p.id),active=i===state.mission;const {x,y}=p.tower;targetRing(x,y,done?'#8df3cf':p.color,time,active||selected===p.id);if(selected===p.id)ring(ctx,x,y,52,p.color,2.5);text(ctx,x,y+52,p.name+(done?' ✓':''),done?'#8df3cf':p.color,15);if(active&&state.carrying){ring(ctx,x,y,39,p.color,3);text(ctx,x,y-45,'DELIVER HERE',p.color,12)}});
 if(m&&!state.carrying){const {x,y}=m.packet;targetRing(x,y,m.color,time,false);glow(ctx,x,y,45,m.color+'8d');diamond(x,y+Math.sin(time*3)*4,15,m.color);text(ctx,x,y+44,'COLLECT SIGNAL',m.color,12)}
 G.cells.forEach((p,i)=>{if(state.used.includes(i))return;glow(ctx,p.x,p.y,31,'#fce49f88');diamond(p.x,p.y,10,'#fbe39a');ring(ctx,p.x,p.y,19,'#ffe59b88',1);});
 if(goal){const dx=goal.x-state.x,dy=goal.y-state.y,dist=Math.hypot(dx,dy),a=Math.atan2(dy,dx);line(ctx,[[state.x,state.y],[goal.x,goal.y]],goalColor+'70',2,[6,12]);for(let i=0;i<Math.min(5,Math.floor(dist/50));i++){const p=(((i/5+time*.15)%1)*dist),x=state.x+Math.cos(a)*p,y=state.y+Math.sin(a)*p;circle(ctx,x,y,3,goalColor+'aa')}}
 G.hazards(state).forEach((h,i)=>{glow(ctx,h.x,h.y,52,'#ff506975');ring(ctx,h.x,h.y,31,'#ff6b7968',1.4);ctx.save();ctx.translate(h.x,h.y);ctx.rotate(time*(i%2?-1:1)*1.65);poly(ctx,[[-18,0],[-11,-13],[0,-9],[11,-13],[18,0],[11,13],[0,9],[-11,13]],'#6c2c48','#fa7899');circle(ctx,0,0,7,'#ff758e');circle(ctx,0,0,2,'#fff4df');ctx.restore()});
 if(phase==='running'&&!motion.matches){trails.unshift({x:state.x,y:state.y});if(trails.length>20)trails.pop()}
 for(let i=trails.length-1;i>0;i--){const a=trails[i-1],b=trails[i],alpha=Math.round((1-i/trails.length)*180).toString(16).padStart(2,'0');line(ctx,[[a.x,a.y],[b.x,b.y]],(state.boosting?'#fac997':'#78f4dd')+alpha,(state.boosting?15:7)*(1-i/trails.length)+1)}
 const x=state.x,y=state.y;glow(ctx,x,y,state.boosting?64:43,state.invulnerable>0?'#ff819d9a':'#abfff599');ctx.save();ctx.translate(x,y);ctx.rotate(state.heading);if(state.invulnerable>0&&!motion.matches&&Math.sin(time*24)<0)ctx.globalAlpha=.45;
 poly(ctx,[[-20,-13],[9,-9],[23,0],[9,9],[-20,13],[-14,0]],'#faf0d5','#a1fbdc');
 poly(ctx,[[-17,-10],[-3,-6],[8,0],[-3,6],[-17,10]],'#5083a3');poly(ctx,[[4,-5],[15,0],[4,5]],'#fff9dc');circle(ctx,-16,-9,3,'#7af9e0');circle(ctx,-16,9,3,'#7af9e0');if(state.boosting){poly(ctx,[[-18,-10],[-48-Math.sin(time*25)*8,0],[-18,10]],'#ffc07eaa');poly(ctx,[[-18,-5],[-37,0],[-18,5]],'#f5ffff')}ctx.restore();
 if(state.carrying&&m){diamond(x,y-27,8,m.color);line(ctx,[[x,y-14],[x,y-20]],m.color,1)}
 for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/p.max);circle(ctx,p.x,p.y,3,p.color);ctx.globalAlpha=1;if(phase==='running'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}}particles=particles.filter(p=>p.life>0);
 // Compact tactical radar: the player, destination and moving hazards.
 const rx=W-111,ry=18,rw=91,rh=61;ctx.fillStyle='#0c1329db';ctx.fillRect(rx,ry,rw,rh);ctx.strokeStyle='#b4d9cd66';ctx.strokeRect(rx,ry,rw,rh);const point=p=>[rx+p.x/W*rw,ry+p.y/H*rh];G.missions.forEach(p=>circle(ctx,...point(p.tower),2.3,p.color));G.hazards(state).forEach(p=>circle(ctx,...point(p),1.7,'#ff7e92'));if(goal)ring(ctx,...point(goal),3,goalColor,1.2);circle(ctx,...point(state),3,'#faffda');
}
function update(now=0,force=false){if(!force&&now-lastHud<110)return;lastHud=now;$('#f-delivered').textContent=state.completed.length+' / 3';$('#f-time').textContent=state.mode==='free'?'∞':Math.ceil(state.remaining)+'s';$('#f-shield').textContent=Math.round(state.shield)+'%';$('#f-boost').textContent=Math.round(state.boost)+'%';$('#f-score').textContent=state.score;$('#f-shield-bar').style.width=state.shield+'%';$('#f-boost-bar').style.width=state.boost+'%';$('#f-best').textContent=best||'—';$('#flight-boost').setAttribute('aria-pressed',String(manualBoost));$('#flight-pause').textContent=phase==='paused'?'Resume':'Pause';$('#flight-pause').disabled=phase==='ready'||phase==='ended';const m=G.missions[state.mission];const obj=state.mode==='free'&&phase==='ready'?'Choose a landmark':state.ended?(state.won?'All signals delivered':'Flight ended'):autoRoute&&state.completed.includes(autoRoute)?'Return to landmark':state.carrying?'Deliver the signal':'Collect a data packet';const name=autoRoute&&state.completed.includes(autoRoute)?G.missions.find(p=>p.id===autoRoute).name:m?m.name+(state.carrying?' tower':' relay'):'Mission complete';if($('#f-objective').textContent!==obj)$('#f-objective').textContent=obj;if($('#f-destination').textContent!==name)$('#f-destination').textContent=name;}
function overlay(title,copy,button,kicker='MISSION CONTROL'){$('#f-overlay-title').textContent=title;$('#f-overlay-copy').textContent=copy;$('#flight-start').textContent=button;$('#f-overlay-kicker').textContent=kicker;$('#flight-overlay').hidden=false}
function clear(){keys.clear();touchDirs.clear();manualBoost=false;target=null;autoRoute=null}
function project(id,announce=false){
 const m=G.missions.find(p=>p.id===id);if(!m)return;const changed=selected!==id;selected=id;if(changed)document.dispatchEvent(new CustomEvent('journey-project',{detail:id}));
 $('.journey').style.setProperty('--project-light',m.color);
 $$('#journey-detail [data-case]').forEach(el=>{const show=el.dataset.case===id;el.hidden=!show;if(show&&changed){el.classList.remove('journey-case-enter');void el.offsetWidth;el.classList.add('journey-case-enter')}});
 $$('[data-visit]').forEach(el=>{const active=el.dataset.visit===id;el.setAttribute('aria-pressed',String(active));el.querySelector('.visit-state').textContent=state.completed.includes(el.dataset.visit)?'✓':''});
 $('#journey-indicator').textContent=m.name+' signal';$('#journey-progress').textContent=state.completed.length+' / 3 delivered';
 $('#journey-route').textContent=state.mode==='rush'?'Switch to Explore to guide':(state.completed.includes(id)?'Return to ':'Fly to ')+m.name;
 $('#journey-route').disabled=false;
 if(announce)$('#journey-arrival').textContent=state.completed.includes(id)?m.name+' signal delivered. Explore the project or return to the landmark.':'Route available. Visit the relay and deliver its data to the '+m.name+' tower.';
 draw(0,0);
}
function reset(mode=state.mode){
 state=G.start(mode);phase=mode==='free'?'running':'ready';clear();particles=[];trails=[];
 $$('[data-flight-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.flightMode===mode)));
 $('.flight-hud').hidden=mode==='free';$('.challenge-best').hidden=mode==='free';
 if(mode==='free'){$('#flight-overlay').hidden=true;$('#f-status').textContent='Choose a project to follow its signal, or steer freely.'}
 else{overlay('Deliver all three signals','Collect the data and navigate around sentries before the clock runs out. Your project details remain available.','Start challenge','TIMED CHALLENGE');$('#f-status').textContent='Start when ready.'}
 project(G.missions[0].id,true);update(0,true);
}
function launch(focus=true){if(phase==='ended')reset();phase='running';clear();$('#flight-overlay').hidden=true;$('#f-status').textContent='Follow the highlighted signal or steer freely.';update(0,true);if(focus)c.focus({preventScroll:true})}
function visit(id,flight=true){
 const m=G.missions.find(p=>p.id===id);if(!m)return;project(id,true);
 if(!flight||state.mode==='rush')return;
 if(phase==='ended'&&!state.completed.includes(id)){reset('free');project(id)}
 // Selecting a project keeps the dossier visible and guides the same ship through its relay.
 if(phase!=='running'){phase='running';clear();$('#flight-overlay').hidden=true}
 if(state.ended){state={...state,ended:false,won:false,events:[]};phase='running'}
 state=G.select(state,id);autoRoute=id;target=state.completed.includes(id)?m.tower:G.target(state);$('#journey-arrival').textContent=state.completed.includes(id)?'Returning to the '+m.name+' landmark.':'Following the '+m.name+' signal through its relay and tower.';
 $('#f-status').textContent='Guided route to '+m.name+' · steer to take control.';update(0,true);
}
function pause(){
 if(phase==='running'){phase='paused';keys.clear();touchDirs.clear();manualBoost=false;
 if(state.mode==='rush')overlay('Flight paused','Your clock and ship are frozen. Return whenever you’re ready.','Resume flight','CHALLENGE PAUSED');
 else $('#f-status').textContent='Flight paused. Resume or choose a project to keep exploring.';
 update(0,true)}
 else if(phase==='paused'){phase='running';$('#flight-overlay').hidden=true;$('#f-status').textContent='Flight resumed.';update(0,true)}
}
function finish(){
 if(state.mode==='free'){state={...state,ended:false,won:false};autoRoute=null;target=null;$('#f-status').textContent='All project signals delivered. Keep exploring the city.';return}
 phase='ended';clear();if(state.won&&state.score>best){best=state.score;try{localStorage.setItem('afterglow-flight-best',String(best))}catch{}}
 overlay(state.won?'Signals delivered!':'Flight ended',state.won?'All three packets delivered. '+state.score+' points · '+Math.ceil(state.remaining)+'s remaining.':state.shield<=0?'Your shield ran out. Use charge cells and steer around patrols.':'Time ran out. Boost between the highlighted checkpoints.','Fly again',state.won?'CHALLENGE COMPLETE':'CHALLENGE OVER');
 $('#f-status').textContent=state.won?'All three project signals delivered.':'Try again or switch to Explore.';update(0,true)
}
function events(){
 for(const e of state.events){
 if(e==='hit'){burst(state.x,state.y,'#ff7995');$('#f-status').textContent='Sentry collision! Shield −25%.'}
 if(e==='cell'){burst(state.x,state.y,'#ffe59e');$('#f-status').textContent=state.mode==='rush'?'Charge cell: boost restored, shield +15, time +5s.':'Charge cell: boost restored.'}
 if(e==='pickup'){const m=G.missions[state.mission];burst(state.x,state.y,m.color);project(m.id);$('#journey-arrival').textContent=m.name+' data received. Deliver it to the project tower.';if(autoRoute)target=m.tower;$('#f-status').textContent='Signal collected. Fly to the highlighted tower.'}
 if(e==='delivery'){const id=state.completed.at(-1),m=G.missions.find(p=>p.id===id);burst(state.x,state.y,m.color,42);project(id);$('#journey-arrival').textContent=m.name+' signal delivered! This is the real project behind the landmark.';$('#f-status').textContent='Signal delivered · '+state.completed.length+' / 3 projects.';autoRoute=null;target=null;}
 }
 if(state.ended)finish();
}
const directions={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
function frame(ms){const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;const t=motion.matches?0:ms/1000;if(active&&visible&&!document.hidden){if(phase==='running'){const has=dir=>touchDirs.has(dir)||[...keys].some(k=>directions[k]===dir);const x=+has('right')-+has('left'),y=+has('down')-+has('up');if(x||y){target=null;autoRoute=null}if(autoRoute&&!state.completed.includes(autoRoute))target=G.target(state);state=G.tick(state,{x,y,target,boost:keys.has(' ')||manualBoost},dt);if(target&&G.dist(target,state)<9){if(autoRoute&&state.completed.includes(autoRoute)){const m=G.missions.find(p=>p.id===autoRoute);$('#journey-arrival').textContent='Arrived at '+m.name+'. Explore its case study.';autoRoute=null}target=null}events();update(ms)}if(phase==='running'||!motion.matches)draw(t,dt)}requestAnimationFrame(frame)}
c.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(directions[k]||k===' '||k==='p'){e.preventDefault();if(k==='p'){if(!e.repeat)pause();return}if(phase==='paused'&&state.mode==='free')pause();if(phase==='running')keys.add(k)}});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));c.addEventListener('blur',()=>keys.clear());
function mapPoint(e){const r=c.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
function setTarget(e){if(phase!=='running')return;autoRoute=null;target=mapPoint(e)}
c.addEventListener('pointerdown',e=>{c.focus({preventScroll:true});if(phase==='paused'&&state.mode==='free')pause();const point=mapPoint(e),m=G.missions.find(p=>G.dist(point,p.tower)<57);if(m)visit(m.id);else setTarget(e);try{c.setPointerCapture(e.pointerId)}catch{}});c.addEventListener('pointermove',e=>{if(e.buttons)setTarget(e)});
$$('[data-flight-dir]').forEach(b=>{const d=b.dataset.flightDir;b.addEventListener('pointerdown',e=>{if(phase!=='running')return;e.preventDefault();autoRoute=null;target=null;touchDirs.add(d);try{b.setPointerCapture(e.pointerId)}catch{}});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>touchDirs.delete(d));b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&phase==='running'){e.preventDefault();autoRoute=null;target=null;touchDirs.add(d)}});b.addEventListener('keyup',()=>touchDirs.delete(d));b.addEventListener('blur',()=>touchDirs.delete(d));});
$('#flight-start').addEventListener('click',()=>launch());$('#flight-pause').addEventListener('click',pause);$('#flight-reset').addEventListener('click',()=>reset());$('#flight-boost').addEventListener('click',()=>{if(phase==='running'){manualBoost=!manualBoost;update(0,true);c.focus({preventScroll:true})}});
$$('[data-flight-mode]').forEach(b=>b.addEventListener('click',()=>reset(b.dataset.flightMode)));
$$('[data-visit]').forEach(b=>b.addEventListener('click',()=>visit(b.dataset.visit)));
 $('#journey-route').addEventListener('click',()=>{const id=selected;if(state.mode==='rush')reset('free');visit(id)});
 $('#journey-next').addEventListener('click',()=>visit(G.missions[(G.missions.findIndex(m=>m.id===selected)+1)%G.missions.length].id));
 document.addEventListener('click',e=>{const a=e.target.closest('[data-open-project]');if(a){visit(a.dataset.openProject);}});
if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(!visible&&phase==='running'&&state.mode==='rush')pause()},{threshold:.15}).observe(c);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='running'&&state.mode==='rush')pause()});window.addEventListener('blur',()=>{if(phase==='running'&&state.mode==='rush')pause()});
reset('free');requestAnimationFrame(frame);
})();
