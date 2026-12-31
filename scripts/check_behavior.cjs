// Exercise the portfolio's behavior with a small mocked DOM, without dependencies.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function element(attrs = {}, rect = {}) {
  const classes = new Set();
  const handlers = {};
  return {
    attrs: { ...attrs }, writes: 0, dataset: {}, style: { setProperty(k, v) { this[k] = v; } },
    children: {}, textContent: "",
    classList: {
      add(c) { classes.add(c); },
      toggle(c, enabled) { if (enabled) classes.add(c); else classes.delete(c); },
      contains(c) { return classes.has(c); },
    },
    getAttribute(k) { return this.attrs[k] ?? null; },
    setAttribute(k, v) { this.writes++; this.attrs[k] = v; },
    removeAttribute(k) { this.writes++; delete this.attrs[k]; },
    getBoundingClientRect() { return { top: 0, height: 1, ...rect }; },
    addEventListener(event, callback) { handlers[event] = callback; },
    click() { handlers.click?.(); },
    focus() { this.focused = true; },
    key(key) { let prevented = false; handlers.keydown?.({ key, preventDefault() { prevented = true; } }); return prevented; },
    querySelector(s) { return this.children[s] || null; },
    querySelectorAll(s) { return this.children[s] || []; },
  };
}

const root = element();
root.scrollHeight = 2000;
const nav = element({}, { height: 70 });
const progress = element();
const timeline = element({}, { top: 800, height: 400 });
const sectionHome = element({}, { top: 0 }); sectionHome.id = "home";
const sectionWork = element({}, { top: 650 }); sectionWork.id = "projects";
const workLink = element({ href: "#projects" });
const contactLink = element({ href: "#contact" });
const sectionContact = element({}, { top: 550 }); sectionContact.id = "contact";
sectionContact.getBoundingClientRect = () => ({ top: 550, height: 250 });
const first = element(); first.dataset.t = "Choose a stock.";
const second = element(); second.dataset.t = "Analyse the trend.";
const detail = element();
const flow = element();
flow.children.button = [first, second]; flow.children[".ft"] = detail;
const handlers = {};
const document = {
  documentElement: root,
  querySelector(s) { return ({ nav, "#pg": progress, ".ed": timeline })[s] || null; },
  querySelectorAll(s) {
    return ({
      '.links a[href^="#"]': [workLink, contactLink],
      "main section[id]": [sectionHome, sectionWork, sectionContact],
      "[data-flow]": [flow],
      ".rv": [],
    })[s] || [];
  },
};
const context = vm.createContext({
  document, window: {}, innerHeight: 800, scrollY: 0,
  matchMedia: () => ({ matches: true }),
  addEventListener: (type, fn) => { handlers[type] = fn; },
  requestAnimationFrame: fn => fn(),
});
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "assets", "site.js"), "utf8"), context);
assert.equal(progress.style.transform, "scaleX(0)");
assert.equal(first.getAttribute("aria-pressed"), "true");
assert.equal(detail.textContent, first.dataset.t);
assert.equal(flow.dataset.stage, "0");
assert.equal(flow.classList.contains('is-enhanced'), true);
second.click();
assert.equal(first.getAttribute("aria-pressed"), "false");
assert.equal(second.getAttribute("aria-pressed"), "true");
assert.equal(detail.textContent, second.dataset.t);
assert.equal(flow.dataset.stage, "1");
assert.equal(second.key("ArrowRight"), true);
assert.equal(first.focused, true);
assert.equal(flow.dataset.stage, "0");
assert.equal(first.getAttribute("aria-pressed"), "true");
assert.equal(detail.textContent, first.dataset.t);
assert.equal(first.key("End"), true);
assert.equal(second.getAttribute("aria-pressed"), "true");
assert.equal(second.key("Tab"), false, "Tab must keep ordinary keyboard navigation.");
sectionWork.getBoundingClientRect = () => ({ top: 90, height: 400 });
context.scrollY = 600;
handlers.scroll();
assert.equal(progress.style.transform, "scaleX(0.5)");
assert.equal(workLink.getAttribute("aria-current"), "location");
assert.equal(workLink.classList.contains("on"), true);
const writesBefore = workLink.writes;
handlers.scroll();
assert.equal(workLink.writes, writesBefore, "Unchanged navigation should not be rewritten.");
context.scrollY = 1200;
handlers.scroll();
assert.equal(progress.style.transform, "scaleX(1)");
assert.equal(contactLink.getAttribute("aria-current"), "location");
assert.equal(workLink.getAttribute("aria-current"), null);
root.scrollHeight = 800;
handlers.resize();
assert.equal(progress.style.transform, "scaleX(0)");
console.log("Portfolio behavior checks passed: project controls, scroll progress, active navigation, reduced-motion fallback.");
