'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../dist');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const html = read('index.html');

// This is a static HTML check, not a general-purpose HTML parser.
// Keep quoted attribute values intact, including the inline SVG favicon.
function tags(source) {
  return [...source.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<([a-z][\w:-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)]
    .map(([, name, raw]) => ({
      name: name.toLowerCase(),
      attrs: Object.fromEntries(
        [...raw.matchAll(/([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)]
          .map(([, key, a, b, c]) => [key.toLowerCase(), a ?? b ?? c ?? ''])
      ),
    }));
}
const pages = new Map();
for (const name of fs.readdirSync(root).filter(name => name.endsWith('.html'))) {
  const nodes = tags(read(name));
  const ids = nodes.map(n => n.attrs.id).filter(Boolean);
  assert.equal(new Set(ids).size, ids.length, `${name}: duplicate element ID`);
  pages.set(name, { nodes, ids: new Set(ids) });
}

function checkReference(page, reference) {
  if (!reference || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(reference)) return;
  // No calls to external services: CI is deterministic and offline.
  const url = new URL(reference, 'https://portfolio.invalid/' + page);
  const relative = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
  const file = path.resolve(root, relative);
  assert(file.startsWith(root + path.sep), `Reference outside dist: ${reference}`);
  assert(fs.existsSync(file) && fs.statSync(file).isFile(), `${page}: missing ${reference}`);
  assert(fs.statSync(file).size > 0, `${page}: empty asset ${reference}`);
  if (url.hash && pages.has(relative)) {
    assert(pages.get(relative).ids.has(decodeURIComponent(url.hash.slice(1))), `${page}: broken anchor ${reference}`);
  }
  if (/\.(?:js|mjs|cjs)$/.test(relative)) execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

for (const [page, { nodes, ids }] of pages) {
  for (const { attrs } of nodes) {
    for (const attribute of ['src', 'href', 'poster']) {
      if (attrs[attribute]) checkReference(page, attrs[attribute]);
    }
    for (const attribute of ['aria-controls', 'aria-labelledby', 'aria-describedby']) {
      if (attrs[attribute]) {
        for (const id of attrs[attribute].split(/\s+/)) assert(ids.has(id), `${page}: invalid ${attribute} target ${id}`);
      }
    }
  }
}

const { nodes } = pages.get('index.html');
const withAttr = (key) => nodes.filter(n => Object.hasOwn(n.attrs, key));
const projects = withAttr('data-project-tab').map(n => n.attrs['data-project-tab']);
const panels = withAttr('data-case-panel').map(n => n.attrs['data-case-panel']);
assert(projects.length > 0, 'Missing case-study tabs');
assert.equal(new Set(projects).size, projects.length, 'Duplicate project tab');
assert.deepEqual([...projects].sort(), [...panels].sort(), 'Case-study tabs/panels do not match');
for (const { attrs } of withAttr('data-select-case')) {
  assert(projects.includes(attrs['data-select-case']), 'Project card has no matching case study');
  assert.equal(attrs.href, '#case-' + attrs['data-select-case'], 'Incorrect project deep link');
}
const stageNodes = withAttr('data-stage');
const detailNodes = withAttr('data-stage-detail');
assert.equal(stageNodes.length, detailNodes.length, 'Stage controls/details do not match');
for (const { attrs } of stageNodes) {
  const detail = detailNodes.find(n => n.attrs.id === attrs['aria-controls']);
  assert(detail && detail.attrs['data-stage-detail'] === attrs['data-stage'], 'Invalid stage control');
}

// Run the actual case-study controller against a minimal DOM model.
// This covers state transitions, not browser layout or animation.
function element(dataset = {}) {
  const events = new Map();
  return {
    dataset, hidden: true, tabIndex: -1, attributes: {}, offsetWidth: 100, focused: false,
    classList: { add() {}, remove() {} },
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(name, handler) { events.set(name, handler); },
    fire(name, event = {}) { events.get(name)?.(event); },
    focus() { this.focused = true; },
  };
}

const tabs = projects.map(projectTab => element({ projectTab }));
const stageGroups = projects.map(project => {
  const details = detailNodes.filter(n => n.attrs.id.startsWith('stage-' + project + '-'));
  return {
    controls: details.map(n => element({ stage: n.attrs['data-stage-detail'] })),
    details: details.map(n => element({ stageDetail: n.attrs['data-stage-detail'] })),
    track: element(),
  };
});
const panelEls = projects.map((casePanel, i) => {
  const panel = element({ casePanel });
  panel.querySelector = () => stageGroups[i].track;
  panel.querySelectorAll = selector => selector === '[data-stage]' ? stageGroups[i].controls : stageGroups[i].details;
  return panel;
});
const tabBar = element();
const explorer = {
  querySelectorAll: selector => selector === '[data-project-tab]' ? tabs : panelEls,
  querySelector: () => tabBar,
};
const documentEvents = new Map(), windowEvents = new Map();
const location = { hash: '' };
vm.runInNewContext(read('case-studies.js'), {
  document: { querySelector: () => explorer, addEventListener: (name, cb) => documentEvents.set(name, cb) },
  location,
  history: { replaceState: (_state, _title, hash) => { location.hash = hash; } },
  addEventListener: (name, cb) => windowEvents.set(name, cb),
});

function expectActive(index) {
  tabs.forEach((tab, i) => {
    assert.equal(tab.attributes['aria-selected'], String(i === index));
    assert.equal(tab.tabIndex, i === index ? 0 : -1);
    assert.equal(panelEls[i].hidden, i !== index);
  });
}
expectActive(projects.indexOf('mockstar'));
assert.equal(tabBar.hidden, false);
tabs.forEach((tab, i) => {
  tab.fire('click');
  expectActive(i);
  assert.equal(location.hash, '#case-' + projects[i]);
  const group = stageGroups[i];
  assert(group.controls.length > 0, 'Case study lacks stages');
  group.controls.forEach((control, selected) => {
    control.fire('click');
    group.details.forEach((detail, j) => assert.equal(detail.hidden, j !== selected));
    group.controls.forEach((item, j) => assert.equal(item.attributes['aria-pressed'], String(j === selected)));
  });
});
let prevented = false;
tabs.at(-1).fire('keydown', { key: 'ArrowRight', preventDefault: () => { prevented = true; } });
assert(prevented && tabs[0].focused);
expectActive(0);
location.hash = '#case-' + projects.at(-1);
windowEvents.get('hashchange')();
expectActive(projects.length - 1);
documentEvents.get('click')({ target: { closest: () => ({ dataset: { selectCase: projects[0] } }) } });
expectActive(0);

const { dayRange, indiaDay } = require(path.join(root, 'site.js'));
assert.equal(indiaDay('2026-12-31T20:00:00Z'), '2027-01-01');
assert.equal(dayRange('2027-01-02').length, 14);
assert.equal(dayRange('2027-01-02').at(-1), '2027-01-02');
console.log(`Portfolio checks passed: ${projects.length} projects, ${stageNodes.length} interactive stages, local links, assets, JavaScript syntax and activity dates.`);
