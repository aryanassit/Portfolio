const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.1});
 $$('.rv').forEach(e=>io.observe(e));
 document.documentElement.classList.add('js');
 setTimeout(()=>$$('.rv').forEach(e=>e.classList.add('in')),4000);
}
const links=$$('.links a[href^="#"]');
addEventListener('scroll',()=>{$('#pg').style.width=scrollY/(document.documentElement.scrollHeight-innerHeight)*100+'%'},{passive:true});
if ('IntersectionObserver' in window) {
 const so=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+x.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
 $$('main section[id]').forEach(s=>so.observe(s));
}
if(fine){
 const split=el=>{const t=el.textContent.trim();el.setAttribute('aria-label',t);el.textContent='';t.split(' ').forEach((w,i,a)=>{const wd=document.createElement('span');wd.className='w';wd.setAttribute('aria-hidden','true');[...w].forEach(ch=>{const c=document.createElement('span');c.className='c';c.textContent=ch;wd.append(c)});el.append(wd);if(i<a.length-1)el.append(' ')})};
 const L=$$('.px').map(el=>{split(el);return{el,cs:$$('.c',el).map(n=>({n,k:0}))}});
 let mx=-999,my=-999,last=0,run=false;
 const go=()=>{if(!run){run=true;requestAnimationFrame(tick)}};
 addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;last=performance.now();go()},{passive:true});
 document.addEventListener('pointerleave',()=>{mx=my=-999;go()});
 function tick(){let busy=false;
  L.forEach(({el,cs})=>{const r=el.getBoundingClientRect();if(r.bottom<-150||r.top>innerHeight+150)return;
   const near=mx>r.left-140&&mx<r.right+140&&my>r.top-140&&my<r.bottom+140;
   cs.forEach(o=>{let t=0;if(near){const b=o.n.getBoundingClientRect(),d=Math.hypot(mx-(b.left+b.width/2),my-(b.top+b.height/2));t=Math.max(0,1-d/110);t=t*t*(3-2*t)}
    const nk=o.k+(t-o.k)*.14;o.k=Math.abs(t-nk)<.003?t:nk;if(o.k!==t)busy=true;o.n.style.setProperty('--k',o.k.toFixed(3))})});
  if(busy||performance.now()-last<150)requestAnimationFrame(tick);else run=false}
}
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rw=$('#rw');
if(rw&&!reduce){const W=['AI interview coach','Stock sentiment dashboard','FastAPI backends','React dashboards'];let wi=0;
 setInterval(()=>{rw.classList.add('out');setTimeout(()=>{wi=(wi+1)%W.length;rw.classList.add('pre');rw.textContent=W[wi];void rw.offsetWidth;rw.classList.remove('out','pre')},450)},2600)}
$$('[data-flow]').forEach(f=>{const bs=$$('button',f),ft=$('.ft',f);let i=0,user=false,vis=false;
 ft.textContent=bs[0].dataset.t;
 const set=n=>{if(n===i&&ft.textContent===bs[n].dataset.t)return;i=n;bs.forEach((b,j)=>{b.classList.toggle('on',j===n);b.setAttribute('aria-selected',j===n)});ft.classList.add('sw');setTimeout(()=>{ft.textContent=bs[n].dataset.t;ft.classList.remove('sw')},180)};
 bs.forEach((b,j)=>{b.addEventListener('click',()=>{user=true;set(j)});b.addEventListener('pointerenter',()=>{if(fine){user=true;set(j)}})});
 if ('IntersectionObserver' in window) new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(f);
 setInterval(()=>{if(vis&&!user&&!reduce)set((i+1)%bs.length)},3400)});
const ed=$('.ed');
addEventListener('scroll',()=>{const r=ed.getBoundingClientRect();ed.style.setProperty('--p',Math.max(0,Math.min(1,(innerHeight*.7-r.top)/r.height)))},{passive:true});
