/* An original, local canvas visualization of the portfolio's three technical layers. */
(function () {
 'use strict';
 const root = document.querySelector('[data-system-map]');
 if (!root) return;
 const canvas = root.querySelector('canvas');
 const controls = [...root.querySelectorAll('[data-layer]')];
 const description = root.querySelector('[data-map-description]');
 const pause = root.querySelector('[data-map-pause]');
 if (!canvas || !controls.length || !description || !pause) return;
 let ctx;
 try { ctx = canvas.getContext('2d'); } catch (_) { return; }
 if (!ctx) return;
 const reduce = matchMedia('(prefers-reduced-motion: reduce)');
 const layers = [
  { name:'Interface', color:'#9debd0', rgb:'157,235,208', detail:'React · Next.js · TypeScript', nodes:['React','Next.js','TypeScript'] },
  { name:'API & data', color:'#9bcfff', rgb:'155,207,255', detail:'Python · FastAPI · SQL', nodes:['Python','FastAPI','SQL'] },
  { name:'Applied AI', color:'#d4b8ff', rgb:'212,184,255', detail:'Gemini · RAG · LSTM · FinBERT', nodes:['Gemini','RAG','LSTM / FinBERT'] }
 ];
 let selected=0, playing=!reduce.matches, visible=true, frame=0, last=0, elapsed=0, width=1, height=1, ratio=1;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function bezier(p0,p1,p2,p3,t){ const q=1-t;return q*q*q*p0+3*q*q*t*p1+3*q*t*t*p2+t*t*t*p3; }
 function pathPoint(i,j,t){
  const sy=height*(.14+i*.28)+(j-2)*height*.032, ey=height*(.24+i*.24)+(j-2)*height*.026;
  return [bezier(width*.065,width*.31,width*.64,width*.935,t),
   bezier(sy,height*(.85-i*.17)+(j-2)*height*.014,height*(.1+i*.16)+(j-2)*height*.021,ey,t)];
 }
 function draw(time) {
  const w=width,h=height;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  // A subtle grid is the frame of reference for the data paths.
  ctx.lineWidth=.6;ctx.strokeStyle='rgba(180,207,238,.075)';
  const gap=Math.max(20,w/21);
  ctx.beginPath();
  for(let x=gap/2;x<w;x+=gap){ctx.moveTo(x,0);ctx.lineTo(x,h)}
  for(let y=gap/2;y<h;y+=gap){ctx.moveTo(0,y);ctx.lineTo(w,y)}
  ctx.stroke();
  for(let i=0;i<3;i++){
   const layer=layers[i];const active=i===selected;
   for(let j=0;j<5;j++){
    const grad=ctx.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,'rgba('+layer.rgb+',.04)');grad.addColorStop(.32,'rgba('+layer.rgb+','+(active ? .35 : .18)+')');
    grad.addColorStop(.72,'rgba('+layer.rgb+','+(active ? .63 : .22)+')');grad.addColorStop(1,'rgba('+layer.rgb+',.12)');
    ctx.strokeStyle=grad;ctx.lineWidth=active?(j===2?2:1):.65;ctx.beginPath();
    for(let k=0;k<=48;k++){const [x,y]=pathPoint(i,j,k/48);if(k===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
    ctx.stroke();
    // Moving pulses indicate a conceptual signal, not live traffic.
    const count=active?4:1;
    for(let k=0;k<count;k++){
     const t=((time/(active?4900:6500)+k/count+j*.063+i*.135)%1+1)%1;
     const [x,y]=pathPoint(i,j,t), radius=active?(j===2?3.2:1.7):1.1;
     if(active){const halo=ctx.createRadialGradient(x,y,0,x,y,radius*5);halo.addColorStop(0,'rgba('+layer.rgb+',.38)');halo.addColorStop(1,'rgba('+layer.rgb+',0)');ctx.fillStyle=halo;ctx.beginPath();ctx.arc(x,y,radius*5,0,Math.PI*2);ctx.fill()}
     ctx.fillStyle=active?layer.color:'rgba('+layer.rgb+',.50)';ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
    }
   }
   for(const t of [0,1]){
    const [x,y]=pathPoint(i,2,t);
    ctx.strokeStyle=active?layer.color:'rgba('+layer.rgb+',.40)';ctx.lineWidth=active?1.7:1;
    ctx.beginPath();ctx.arc(x,y,active?7:4.5,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=layer.color;ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();
   }
  }
  // A quiet vertical spine makes the three layers read as a single system.
  const spine=w*.5;ctx.strokeStyle='rgba(200,220,255,.17)';ctx.setLineDash([3,7]);ctx.beginPath();ctx.moveTo(spine,h*.08);ctx.lineTo(spine,h*.92);ctx.stroke();ctx.setLineDash([]);
 }
 function resize(){
  const rect=canvas.getBoundingClientRect();
  width=Math.max(1,Math.round(rect.width));height=Math.max(1,Math.round(rect.height));
  ratio=clamp(devicePixelRatio||1,1,1.75);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);draw(elapsed);
 }
 function tick(now){
  frame=0;
  if(!playing||!visible||document.hidden)return;
  if(!last||now-last>=33){elapsed+=last?Math.min(now-last,80):0;last=now;draw(elapsed)}
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  pause.textContent=playing?'Pause motion':'Play motion';
  pause.setAttribute('aria-pressed',String(!playing));
  if(playing&&visible&&!document.hidden&&!frame){last=0;frame=requestAnimationFrame(tick)}
  if((!playing||!visible||document.hidden)&&frame){cancelAnimationFrame(frame);frame=0}
  if(!playing)draw(elapsed);
 }
 function choose(index){
  if(index<0||index>=layers.length)return;
  selected=index;root.dataset.active=String(index);
  controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  description.textContent=layers[index].detail;draw(elapsed);
 }
 controls.forEach((button,index)=>{
  button.addEventListener('click',()=>choose(index));
  button.addEventListener('keydown',event=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
   event.preventDefault();
   const next=event.key==='Home'?0:event.key==='End'?controls.length-1:(index+(event.key==='ArrowRight'?1:-1)+controls.length)%controls.length;
   controls[next].focus();choose(next);
  });
 });
 pause.addEventListener('click',()=>{playing=!playing;sync()});
 reduce.addEventListener?.('change',()=>{playing=!reduce.matches;sync()});
 document.addEventListener('visibilitychange',sync);
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.05}).observe(root);
 if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
 else window.addEventListener('resize',resize,{passive:true});
 root.classList.add('is-ready');resize();choose(0);sync();
})();
