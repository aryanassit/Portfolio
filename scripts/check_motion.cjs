// Dependency-free test of entry animation and reduced-motion behavior.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "..", "assets", "motion.js"), "utf8");

function exercise(initialReduced) {
 let callback, reduced = initialReduced;
 const seen = [], unobserved = [], animations = [];
 const target = { animate(frames, options) { animations.push({ frames, options }); } };
 const context = {
  matchMedia: () => ({ matches: reduced }),
  document: { querySelectorAll: () => [target] },
  IntersectionObserver: class {
   constructor(fn) { callback = fn; }
   observe(element) { seen.push(element); }
   unobserve(element) { unobserved.push(element); }
  }
 };
 vm.runInNewContext(source, context);
 return { callback, target, seen, unobserved, animations, reduce() { reduced = true; } };
}
const full = exercise(false);
assert.equal(full.seen.length, 1);
full.callback([{ target: full.target, isIntersecting: false }]);
assert.equal(full.animations.length, 0);
full.callback([{ target: full.target, isIntersecting: true }]);
assert.equal(full.unobserved.length, 1);
assert.equal(full.animations.length, 1);
assert.ok(full.animations[0].frames[0].opacity >= .9, "Entry must not hide content.");
assert.equal(full.animations[0].options.fill, "none");
const reduced = exercise(true);
assert.equal(reduced.seen.length, 0);
const changed = exercise(false);
changed.reduce();
changed.callback([{ target: changed.target, isIntersecting: true }]);
assert.equal(changed.animations.length, 0);
vm.runInNewContext(source, { matchMedia: () => ({ matches: false }) });
console.log("Motion checks passed: one-time entries, visible content and reduced-motion fallback.");
