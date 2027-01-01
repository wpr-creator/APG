const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const shell = fs.readFileSync(path.join(root, "course-shell.js"), "utf8");
class Element {
  constructor(tag = "div") {
    this.tag = tag; this.children = []; this.attrs = {}; this.events = {}; this.classes = new Set();
    this.classList = { add: c => this.classes.add(c), remove: c => this.classes.delete(c), toggle: (c, on) => on ? this.classes.add(c) : this.classes.delete(c) };
  }
  append(...nodes) { this.children.push(...nodes); }
  prepend(node) { this.children.unshift(node); }
  after(node) { this.afterNode = node; }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k]; }
  removeAttribute(k) { delete this.attrs[k]; }
  addEventListener(k, fn) { this.events[k] = fn; }
  focus() { this.focused = true; }
  matches(selector) { return selector.split(",").some(s => s.trim() === this.tag || s.trim() === "." + this.className); }
  querySelector() { return this.brand || null; }
}
function runShell({ saved, homepage = false, readingPage = false } = {}) {
  const body = new Element("body");
  const oldHeader = new Element("header"); oldHeader.className = "course-header";
  const lessonHero = new Element("header"); lessonHero.className = "section-hero";
  const back = new Element("a"); back.href = "https://example.test/APG/#gov-1";
  const internal = new Element("a"); internal.href = "https://example.test/APG/docs/federalist-10.html"; internal.attrs.target = "_blank";
  const external = new Element("a"); external.href = "https://docs.google.com/document/d/example/edit"; external.attrs.target = "_blank";
  const mainHeader = new Element("header"); mainHeader.brand = new Element("a");
  const document = {
    currentScript: { src: "https://example.test/APG/course-shell.js" }, body,
    addEventListener: (event, fn) => { if (event === "DOMContentLoaded") fn(); },
    createElement: tag => new Element(tag),
    querySelector: selector => {
      if (selector === ".site-header") return homepage ? mainHeader : null;
      if (selector === ".case-page, .doc-page, .reader, .page-main") return readingPage ? new Element() : null;
      return null;
    },
    querySelectorAll: selector => selector === 'a[target="_blank"]' ? [internal, external] : selector === "a[href]" ? [back] : [oldHeader, lessonHero]
  };
  vm.runInNewContext(shell, { document, URL, location: { href: "https://example.test/APG/democracy-filtered.html", pathname: "/APG/democracy-filtered.html" }, sessionStorage: { getItem: () => JSON.stringify(saved || null) } });
  assert.equal(internal.attrs.target, undefined);
  assert.equal(external.attrs.target, "_blank");
  if (homepage) { assert(mainHeader.classes.has("apg-shared-header")); return; }
  assert(shell.includes('<strong>MR. ROGERS</strong><small>THE O’FARRELL HIGH SCHOOL</small>'), "Inner pages should match the homepage brand.");
  assert(!shell.includes("AP UNITED STATES GOVERNMENT</strong>"), "Inner pages should not repeat a second course title.");
  assert(!shell.includes("apg-return-link"), "The shared menu replaces injected return buttons.");
  assert(oldHeader.classes.has("apg-replaced-navigation"));
  assert(!lessonHero.classes.has("apg-replaced-navigation"), "Lesson heroes must stay visible");
  const header = body.children[0], button = header.children[1], nav = header.children[2];
  assert.deepEqual(nav.children.map(a => a.textContent), ["Home", saved?.destination === "/APG/democracy-filtered.html" ? "Back to Lesson" : "Unit 1", "Library", "Glossary", "Exit Ticket"]);
  const returnLink = nav.children[1];
  assert(returnLink.href.endsWith("#gov-1"));
  if (saved?.destination === "/APG/democracy-filtered.html") assert(returnLink.href.includes("?lesson=lesson-u1-102-democracy-filtered"));
  button.events.click(); assert.equal(button.getAttribute("aria-expanded"), "true"); assert(nav.classes.has("is-open"));
  header.events.keydown({ key: "Escape" }); assert.equal(button.getAttribute("aria-expanded"), "false"); assert(!nav.classes.has("is-open")); assert(button.focused);
  assert.equal(header.afterNode, undefined, "Pages should use the persistent course menu instead of a duplicate return button.");
  return header.afterNode;
}
assert.equal(runShell(), undefined);
assert.equal(runShell({ saved: { destination: "/APG/democracy-filtered.html", unit: "gov-1", lesson: "lesson-u1-102-democracy-filtered" } }), undefined);
assert.equal(runShell({ saved: { destination: "/APG/other.html", unit: "gov-0", lesson: "unrelated" } }), undefined);
runShell({ homepage: true });
runShell({ readingPage: true });
const html = fs.readFileSync(path.join(root, "course-tools.html"), "utf8");
const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
assert(!/home-dashboard|home-exit-ticket|data-view="agenda"/.test(html));
assert(!/JOIN CODE|\b[1-9][AB]:\s*[A-Z0-9]{6,10}\b/i.test(home));
const tiles = ["Test Corrections", "Google Classroom", "AP Classroom"].map(text => home.indexOf(text));
assert(tiles.every((position, i) => position >= 0 && (!i || position > tiles[i - 1])));
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
assert(!html.includes('id="current-lesson-action"'));
assert(!html.includes('data-view="home"'));
const router = fs.readFileSync(path.join(root, "entry-router.js"), "utf8");
function entry(hash) {
  let destination, onChange;
  const location = { href: "https://example.org/APG/" + hash, hash,
    replace(url) { destination = url; }, reload() { throw Error("Unexpected reload"); } };
  vm.runInNewContext(router, { URL, location, addEventListener(_, callback) { onChange = callback; } });
  if (!destination) onChange();
  return destination;
}
assert.equal(entry("#semester-notice"), undefined);
assert.equal(entry("#words"), "https://example.org/APG/course-tools.html#words");
const routeSource = 'const document={getElementById:()=>null};\n' + app.slice(app.indexOf("  const activityData ="), app.indexOf("  function unitState("));
for (const [hash, target] of [["#semester-notice", "index.html#semester-notice"], ["#obsolete", "index.html"], ["#home", "index.html"]]) {
  let destination;
  const location = { hash, search: "", href: "https://example.org/APG/course-tools.html" + hash,
    replace(url) { destination = new URL(url, this.href); } };
  vm.runInNewContext(routeSource + "\nroute();", { URL, location, data: {units: []} });
  assert.equal(destination.href, "https://example.org/APG/" + target);
}
for (const unit of ['1','2','3']) for (let n = 1; n<=(unit==='3'?7:6); n++) {
  const expected = unit!=='3' && n===6 ? 'unit'+unit+'-synthesis.html' : 'lesson-'+unit+'-'+n+'.html';
  for (const lesson of ['lesson-'+unit+'.0'+n,'lesson-'+unit+'.'+n,...(n===6 ? [] : ['lesson-u'+unit+'-'+unit+'0'+n+'-guided-notes'])]) {
    const suffix='?lesson='+lesson+'#gov-'+unit;
    assert.equal(entry(suffix),'https://example.org/APG/'+expected);
    let dest;
    const location={hash:'#gov-'+unit,href:'https://example.org/APG/course-tools.html'+suffix,replace(url){dest=url}};
    vm.runInNewContext(routeSource+'\nroute();',{URL,location});
    assert.equal(dest,expected);
  }
}
console.log("Course navigation tests passed: shared headers, menu toggle/Escape, no redundant return buttons, tab behavior, course links, and homepage routing.");
