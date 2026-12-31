const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const nav = $('nav');
const links = $$('.links a[href^="#"]');
const sections = $$('main section[id]');
const progress = $('#pg');
const timeline = $('.ed');
let framePending = false;
let lastProgress = null;
let lastActive = null;
let lastTimeline = null;

function clampUnit(value) {
 return Math.min(1, Math.max(0, value));
}

function updateScrollUI() {
 framePending = false;
 // Read the document geometry before mutating any styles or attributes.
 const range = document.documentElement.scrollHeight - innerHeight;
 const ratio = range > 0 ? clampUnit(scrollY / range) : 0;
 const navHeight = nav?.getBoundingClientRect().height || 0;
 let active = sections[0]?.id;
 for (const section of sections) {
  if (section.getBoundingClientRect().top <= navHeight + 80) active = section.id;
 }
 if (range > 0 && scrollY >= range - 2) active = sections[sections.length - 1]?.id;
 const rect = timeline?.getBoundingClientRect();
 const timelineRatio = rect?.height ? clampUnit((innerHeight * .7 - rect.top) / rect.height) : 0;
 // Suppress repeated writes when the scroll position or active section has not changed.
 if (progress && ratio !== lastProgress) {
  progress.style.transform = 'scaleX(' + ratio + ')';
  lastProgress = ratio;
 }
 if (active !== lastActive) {
  for (const link of links) {
   const selected = link.getAttribute('href') === '#' + active;
   link.classList.toggle('on', selected);
   if (selected) link.setAttribute('aria-current', 'location');
   else link.removeAttribute('aria-current');
  }
  lastActive = active;
 }
 if (timeline && timelineRatio !== lastTimeline) {
  timeline.style.setProperty('--p', timelineRatio);
  lastTimeline = timelineRatio;
 }
}

function scheduleScrollUpdate() {
 if (framePending) return;
 framePending = true;
 requestAnimationFrame(updateScrollUI);
}
addEventListener('scroll', scheduleScrollUpdate, { passive: true });
addEventListener('resize', scheduleScrollUpdate);
updateScrollUI();

$$('[data-flow]').forEach(flow => {
 const buttons=$$('button',flow), detail=$('.ft',flow);
 if (!buttons.length || !detail) return;
 let selectedButton = null;
 let detailAnimation = null;
 const select = button => {
  const changed = selectedButton !== null && selectedButton !== button;
  buttons.forEach(item => {
   const active=item===button;
   item.classList.toggle('on',active);
   item.setAttribute('aria-pressed',String(active));
  });
  detail.textContent=button.dataset.t;
  flow.dataset.stage = String(buttons.indexOf(button));
  selectedButton = button;
  if (changed && typeof matchMedia === 'function' &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      typeof detail.animate === 'function') {
   detailAnimation?.cancel();
   detailAnimation = detail.animate(
    [{ transform: 'translateY(5px)', opacity: .92 }, { transform: 'none', opacity: 1 }],
    { duration: 220, easing: 'cubic-bezier(.22,.72,.22,1)', fill: 'none' }
   );
  }
 };
 buttons.forEach((button, index) => {
  button.addEventListener('click', () => select(button));
  button.addEventListener('keydown', event => {
   let next = index;
   if (event.key === 'ArrowRight') next = (index + 1) % buttons.length;
   else if (event.key === 'ArrowLeft') next = (index + buttons.length - 1) % buttons.length;
   else if (event.key === 'Home') next = 0;
   else if (event.key === 'End') next = buttons.length - 1;
   else return;
   event.preventDefault();
   buttons[next].focus();
   select(buttons[next]);
  });
 });
 select(buttons[0]);
 flow.classList.add('is-enhanced');
});
