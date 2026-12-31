// Play short viewport entry effects once; content is never hidden or gated on JavaScript.
(function initViewportMotion() {
 if (typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches ||
     typeof IntersectionObserver !== 'function') return;

 const targets = document.querySelectorAll(
  '.project-index, .pj, .additional-card, .case-block, .architecture-map, .source-links, .sk, .ed, .lks'
 );
 const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
   if (!entry.isIntersecting) continue;
   observer.unobserve(entry.target);
   if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
       typeof entry.target.animate !== 'function') continue;
   entry.target.animate([
    { transform: 'translateY(9px)', opacity: .96 },
    { transform: 'none', opacity: 1 }
   ], { duration: 360, easing: 'cubic-bezier(.22,.72,.22,1)', fill: 'none' });
  }
 }, { threshold: .04 });
 for (const target of targets) observer.observe(target);
})();
