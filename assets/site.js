const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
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
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
$$('[data-flow]').forEach(f=>{const bs=$$('button',f),ft=$('.ft',f);let i=0,user=false,vis=false;
 ft.textContent=bs[0].dataset.t;
 const set=n=>{if(n===i&&ft.textContent===bs[n].dataset.t)return;i=n;bs.forEach((b,j)=>{b.classList.toggle('on',j===n);b.setAttribute('aria-selected',j===n)});ft.classList.add('sw');setTimeout(()=>{ft.textContent=bs[n].dataset.t;ft.classList.remove('sw')},180)};
 bs.forEach((b,j)=>{b.addEventListener('click',()=>{user=true;set(j)});b.addEventListener('pointerenter',()=>{if(fine){user=true;set(j)}})});
 if ('IntersectionObserver' in window) new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(f);
 setInterval(()=>{if(vis&&!user&&!reduce)set((i+1)%bs.length)},3400)});
const ed=$('.ed');
addEventListener('scroll',()=>{const r=ed.getBoundingClientRect();ed.style.setProperty('--p',Math.max(0,Math.min(1,(innerHeight*.7-r.top)/r.height)))},{passive:true});
