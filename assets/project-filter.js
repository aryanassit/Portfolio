// Filter only the existing project cards and matching jump links; all remain visible without JS.
(function initProjectFilter() {
 const filter = document.querySelector('[data-project-filter]');
 if (!filter) return;
 const buttons = [...filter.querySelectorAll('[data-project-filter-value]')];
 const result = filter.querySelector('.filter-result');
 const cards = [...document.querySelectorAll('[data-project-kind]')];
 const jumps = [...document.querySelectorAll('[data-project-jump]')];
 const webGroup = document.querySelector('[data-project-web-group]');
 if (!buttons.length || !cards.length || !result) return;
 const allowed = new Set(buttons.map(button => button.dataset.projectFilterValue));
 let current = null;
 function select(value) {
  if (!allowed.has(value) || current === value) return;
  current = value;
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.projectFilterValue === value)));
  let count = 0;
  for (const card of cards) {
   card.hidden = value !== 'all' && card.dataset.projectKind !== value;
   if (!card.hidden) count++;
  }
  for (const jump of jumps) jump.hidden = value !== 'all' && jump.dataset.projectJump !== value;
  if (webGroup) webGroup.hidden = !cards.some(card => card.dataset.projectKind === 'web' && !card.hidden);
  result.textContent = count + (count === 1 ? ' project shown' : ' projects shown');
 }
 buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.projectFilterValue)));
 // A browser back/forward hash or a deep link must never point to a filtered-out card.
 function revealHashTarget() {
  const match = cards.find(card => '#' + card.id === location.hash);
  if (match?.hidden) {
   select('all');
   // The native hash scroll occurred while the target was hidden.
   match.scrollIntoView();
  }
 }
 addEventListener('hashchange', revealHashTarget);
 select('all');
 filter.hidden = false;
})();
