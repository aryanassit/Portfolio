const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.1});
 $$('.rv').forEach(e=>io.observe(e));
 document.documentElement.classList.add('js');
 setTimeout(()=>$$('.rv').forEach(e=>e.classList.add('in')),4000);
}
const links=$$('.links a[href^="#"]'), sections=$$('main section[id]');
const progress=$('#pg'), timeline=$('.ed');
let framePending=false;
function updateScrollUI(){
 framePending=false;
 const range=document.documentElement.scrollHeight-innerHeight;
 const ratio=range>0?Math.min(1,Math.max(0,scrollY/range)):0;
 if(progress)progress.style.width=(ratio*100)+'%';
 const navHeight=$('nav')?.getBoundingClientRect().height||0;
 let active=sections[0]?.id;
 for(const section of sections)if(section.getBoundingClientRect().top<=navHeight+80)active=section.id;
 // Short final sections may never reach the sticky-nav threshold.
 if(range>0 && scrollY>=range-2)active=sections[sections.length-1]?.id;
 for(const link of links){
  const selected=link.getAttribute('href')==='#'+active;
  link.classList.toggle('on',selected);
  if(selected)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
 }
 if(timeline){
  const rect=timeline.getBoundingClientRect();
  timeline.style.setProperty('--p',rect.height?Math.max(0,Math.min(1,(innerHeight*.7-rect.top)/rect.height)):0);
 }
}
function scheduleScrollUpdate(){
 if(!framePending){framePending=true;requestAnimationFrame(updateScrollUI);}
}
addEventListener('scroll',scheduleScrollUpdate,{passive:true});
addEventListener('resize',scheduleScrollUpdate);
updateScrollUI();
$$('[data-flow]').forEach(flow => {
 const buttons=$$('button',flow), detail=$('.ft',flow);
 if (!buttons.length || !detail) return;
 const select = button => {
  buttons.forEach(item => {
   const active=item===button;
   item.classList.toggle('on',active);
   item.setAttribute('aria-pressed',String(active));
  });
  detail.textContent=button.dataset.t;
 };
 buttons.forEach(button=>button.addEventListener('click',()=>select(button)));
 select(buttons[0]);
 flow.classList.add('is-enhanced');
});
