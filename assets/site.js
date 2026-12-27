const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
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
});
const ed=$('.ed');
addEventListener('scroll',()=>{const r=ed.getBoundingClientRect();ed.style.setProperty('--p',Math.max(0,Math.min(1,(innerHeight*.7-r.top)/r.height)))},{passive:true});
