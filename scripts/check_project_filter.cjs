const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
function element(dataset = {}, id = "") {
 const handlers = {};
 return { dataset, id, hidden: false, attrs: {}, textContent: "",
  setAttribute(k, v) { this.attrs[k] = v; },
  addEventListener(k, fn) { handlers[k] = fn; },
  click() { handlers.click?.(); },
  scrollIntoView() { this.scrolled = true; }
 };
}
const buttons = ["all", "ai", "web"].map(projectFilterValue => element({ projectFilterValue }));
const cards = [element({projectKind:"ai"},"mockstar"), element({projectKind:"ai"},"neurotrade"),
 element({projectKind:"web"},"fintrack"), element({projectKind:"web"},"librohub")];
const jumps = cards.map(card => element({ projectJump: card.dataset.projectKind }));
const webGroup = element();
const result = element();
const filter = element();
filter.hidden = true;
filter.querySelectorAll = () => buttons;
filter.querySelector = () => result;
const handlers = {};
const location = { hash: "" };
const document = {
 querySelector: selector => ({ "[data-project-filter]": filter, "[data-project-web-group]": webGroup })[selector],
 querySelectorAll: selector => ({ "[data-project-kind]": cards, "[data-project-jump]": jumps })[selector] || []
};
const script = fs.readFileSync(path.join(__dirname, "..", "assets", "project-filter.js"), "utf8");
vm.runInNewContext(script, { document, location, addEventListener(k, fn) { handlers[k] = fn; } });
assert.equal(filter.hidden, false);
assert.equal(result.textContent, "4 projects shown");
buttons[1].click();
assert.deepEqual(cards.map(card => card.hidden), [false,false,true,true]);
assert.deepEqual(jumps.map(jump => jump.hidden), [false,false,true,true]);
assert.equal(webGroup.hidden, true);
assert.equal(buttons[1].attrs["aria-pressed"], "true");
buttons[2].click();
assert.deepEqual(cards.map(card => card.hidden), [true,true,false,false]);
assert.equal(webGroup.hidden, false);
assert.equal(result.textContent, "2 projects shown");
location.hash = "#mockstar";
handlers.hashchange();
assert.deepEqual(cards.map(card => card.hidden), [false,false,false,false]);
assert.equal(cards[0].scrolled, true);
assert.equal(buttons[0].attrs["aria-pressed"], "true");
vm.runInNewContext(script, { document: { querySelector: () => null } });
console.log("Project filter checks passed: categories, labels, all projects and deep-link recovery.");
