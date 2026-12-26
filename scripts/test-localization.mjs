import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
import * as t from "@babel/types";

const traverse = traverseModule.default ?? traverseModule;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = relativePath => fs.readFileSync(path.join(root, relativePath), "utf8");

const original = read("src/vendor/watch.original.js");
const built = read("public/static/watch.js");
const dictionary = JSON.parse(read("src/locales/id-watch.json"));
const copyOverrides = JSON.parse(read("src/locales/watch-copy-overrides.json"));

const stringValue = node => (t.isStringLiteral(node) ? node.value : null);

function collectOriginalTriples(source) {
  const triples = [];
  const ast = parse(source, { sourceType: "script", allowReturnOutsideFunction: true });
  traverse(ast, {
    MemberExpression(nodePath) {
      const node = nodePath.node;
      if (!node.computed || !t.isIdentifier(node.property, { name: "__prototypeLocale" })) return;
      assert.ok(t.isArrayExpression(node.object), "Expected translation arrays before [__prototypeLocale]");
      const values = node.object.elements.map(stringValue);
      assert.equal(values.length, 3, "Expected zh/en/ja triples in the original bundle");
      triples.push({ kind: "array", values });
    },
    CallExpression(nodePath) {
      const node = nodePath.node;
      if (!t.isIdentifier(node.callee, { name: "oe" })) return;
      const values = node.arguments.map(stringValue);
      assert.equal(values.length, 3, "Expected zh/en/ja triples in original oe() calls");
      triples.push({ kind: "call", values });
    },
  });
  return triples;
}

const originalTriples = collectOriginalTriples(original);
const uniqueSourceStrings = new Set(originalTriples.map(triple => triple.values[1]));
assert.equal(originalTriples.length, 607, "Unexpected number of original translation sites");
assert.equal(uniqueSourceStrings.size, 569, "Unexpected number of unique English source strings");

const missing = [...uniqueSourceStrings].filter(source => !(source in dictionary));
assert.deepEqual(missing, [], `Missing Indonesian translations: ${missing.join(" | ")}`);
const extra = Object.keys(dictionary).filter(key => !uniqueSourceStrings.has(key));
assert.deepEqual(extra, [], `Dictionary contains keys that are not in the original bundle: ${extra.join(" | ")}`);
for (const [originalSource, override] of Object.entries(copyOverrides)) {
  assert.ok(uniqueSourceStrings.has(originalSource), `Copy override has no original source string: ${originalSource}`);
  assert.ok(typeof override.en === "string" && override.en.length > 0, `Copy override needs English copy: ${originalSource}`);
}
const expectedByEnglish = new Map();
for (const source of uniqueSourceStrings) {
  const english = copyOverrides[source]?.en ?? source;
  const indonesian = dictionary[source];
  if (expectedByEnglish.has(english)) assert.equal(expectedByEnglish.get(english), indonesian, `Conflicting overridden copy for ${english}`);
  expectedByEnglish.set(english, indonesian);
}
// Two fragments are intentionally blank because Indonesian word order is patched directly in the bundle.
const intentionallyBlank = new Set(["Removed ", " o’clock"]);
for (const [source, value] of Object.entries(dictionary)) {
  assert.equal(typeof value, "string", `Translation for ${JSON.stringify(source)} must be a string`);
  if (!intentionallyBlank.has(source)) {
    assert.ok(value.trim().length > 0, `Translation for ${JSON.stringify(source)} must not be empty`);
  }
}

// The generated bundle must contain only the id/en registry and two-slot lookups.
assert.ok(built.includes('var __prototypeLocale=({id:0,en:1})[document.documentElement.lang]??1;'), "English-default locale bootstrap missing");
assert.ok(built.includes('var k1=["en","id"]'), "Language registry must list English first, then Indonesian");
assert.ok(built.includes('E1={en:"English",id:"Bahasa Indonesia"}'), "Language names must be en/id only");
assert.ok(built.includes('em={en:"EN",id:"ID"}'), "Language short codes must be EN/ID only");
assert.ok(built.includes('Gn=(document.documentElement.lang||"").startsWith("id")?"id":"en"'), "Locale detection must default to English");
assert.ok(built.includes("oe=(i,t)=>({id:i,en:t})[Gn]"), "oe() helper must expose only id/en");
assert.ok(!built.includes('"zh"'), "Built bundle must not contain zh");
assert.ok(!built.includes('"ja"'), "Built bundle must not contain ja");
assert.ok(!/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/u.test(built), "Built bundle must not contain CJK characters");
assert.ok(
  built.includes('["Dial","Mesin","Profil","45\\xB0","Bulan","Imbang","Rotor","Terurai"]'),
  "Compact Indonesian view labels missing",
);
assert.ok(
  built.includes('["MIN","SEN","SEL","RAB","KAM","JUM","SAB"]'),
  "Indonesian weekday markings missing",
);
assert.ok(
  built.includes('["JAN","FEB","MAR","APR","MEI","JUN","JUL","AGU","SEP","OKT","NOV","DES"]'),
  "Indonesian month markings missing",
);
assert.ok(built.includes('["SUN","MON","TUE","WED","THU","FRI","SAT"]'), "English weekday markings missing");
assert.ok(built.includes('["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"]'), "English month markings missing");

// Default clock: seed from the device's local wall-clock day/time instead of the studio date.
assert.ok(
  built.includes("this.position((()=>{let t=new Date;return t.getTime()/1e3-t.getTimezoneOffset()*60})())"),
  "Default clock reset must use the device's local date and time",
);
assert.ok(!built.includes("Date.UTC(2027,8,15,22,8,37)/1e3"), "Studio-date clock seed must be removed");
assert.ok(
  built.includes("Jam tangan dibuka pada waktu lokal perangkat Anda."),
  "Indonesian time-control footer must describe the local-time default",
);
assert.ok(
  built.includes("The watch opens at your device's local time."),
  "English time-control footer must describe the local-time default",
);
assert.ok(!built.includes("The watch opens at a studio time."), "Outdated studio-time copy must be removed");

let verifiedSites = 0;
const builtAst = parse(built, { sourceType: "script", allowReturnOutsideFunction: true });
traverse(builtAst, {
  MemberExpression(nodePath) {
    const node = nodePath.node;
    if (!node.computed || !t.isIdentifier(node.property, { name: "__prototypeLocale" })) return;
    const values = node.object.elements.map(stringValue);
    assert.equal(values.length, 2, "Built lookups must have exactly two language slots");
    assert.ok(expectedByEnglish.has(values[1]), `Unexpected built English source string: ${JSON.stringify(values[1])}`);
    assert.equal(values[0], expectedByEnglish.get(values[1]), `Indonesian slot does not match dictionary for ${JSON.stringify(values[1])}`);
    verifiedSites++;
  },
  CallExpression(nodePath) {
    const node = nodePath.node;
    if (!t.isIdentifier(node.callee, { name: "oe" })) return;
    const values = node.arguments.map(stringValue);
    assert.equal(values.length, 2, "Built oe() calls must pass exactly two languages");
    assert.ok(expectedByEnglish.has(values[1]), `Unexpected built English oe() string: ${JSON.stringify(values[1])}`);
    assert.equal(values[0], expectedByEnglish.get(values[1]), `oe() Indonesian slot does not match dictionary for ${JSON.stringify(values[1])}`);
    verifiedSites++;
  },
});
assert.equal(verifiedSites, originalTriples.length, "Every original translation site must be rebuilt");
assert.equal(verifiedSites, 607);

// Ordered phrase fixes for Indonesian noun phrases.
for (const expected of [
  '(Gn==="id"?"Subdial "+s.toLowerCase():s+',
  '(Gn==="id"?"Tabung "+s.toLowerCase():s+',
  '(Gn==="id"?"Jarum "+s.toLowerCase():s+',
  '(Gn==="id"?"Jam "+(u||12)+" · ":(u||12)+',
  '(Gn==="id"?"Poros "+n.name.toLowerCase():n.name.replace(',
  '(Gn==="id"?"Sambungan "+(c?"tengah ":"luar ")',
  '(Gn==="id"?"Sambungan ujung melengkung arah jam "+(i>0?"12":"6")',
  '(Gn==="id"?"Pin sambungan gelang arah jam "+(i>0?"12":"6")',
  '(Gn==="id"?"Sayap gesper kupu-kupu arah jam "+(i>0?"12":"6")',
]) {
  assert.ok(built.includes(expected), `Expected Indonesian phrase ordering fix missing: ${expected}`);
}

// Static pages and active language metadata.
const idWatch = read("public/id/watch/index.html");
const enWatch = read("public/en/watch/index.html");
const idHome = read("public/id/index.html");
const enHome = read("public/en/index.html");
assert.ok(idWatch.includes('<html lang="id">'));
assert.ok(enWatch.includes('<html lang="en">'));
assert.ok(idWatch.includes("Kalender abadi emas putih"));
assert.ok(idWatch.includes("Menyusun mekanisme"));
assert.ok(enWatch.includes("White gold perpetual calendar"));
assert.ok(enWatch.includes("Assembling the movement"));
for (const html of [idWatch, enWatch]) {
  const baseCss = html.indexOf('href="/static/watch.css"');
  const themeCss = html.indexOf('href="/static/watch-theme.css"');
  assert.ok(baseCss !== -1 && themeCss > baseCss, "Dark theme stylesheet must load after the base watch stylesheet");
}

// First-load performance hints and tutorial asset hookup.
for (const html of [idWatch, enWatch]) {
  const tutorialCss = html.indexOf('href="/static/watch-tutorial.css"');
  assert.ok(tutorialCss > html.indexOf('href="/static/watch-theme.css"'), "Tutorial stylesheet must load after the watch theme");
  assert.ok(html.includes('<link rel="preload" href="/static/watch.js" as="script" fetchpriority="high">'), "Watch bundle preload missing");
  assert.ok(html.includes('<link rel="preload" href="/static/watch.css" as="style" fetchpriority="high"'), "Non-blocking watch stylesheet preload missing");
  for (const font of [
    "manrope-cd98ce1a554.woff2",
    "cormorant-garamond-8197bf53615.woff2",
    "barlow-semi-condensed-0d7513795ea.woff2",
    "bodoni-moda-a4975772d31.woff2",
  ]) {
    assert.ok(html.includes(`<link rel="preload" href="/static/${font}" as="font" type="font/woff2" crossorigin>`), `Font preload missing: ${font}`);
  }
  assert.ok(html.includes('<script src="/static/watch.js" defer fetchpriority="high"></script>'), "Deferred watch bundle script tag missing");
  assert.ok(html.includes('<script src="/static/watch-tutorial.js" defer></script>'), "Deferred tutorial script tag missing");
}
const tutorialJs = read("public/static/watch-tutorial.js");
const tutorialCss = read("public/static/watch-tutorial.css");
for (const needle of [
  "prototype-01-tutorial-seen-v1",
  "Right-click + drag",
  "Left-click + drag",
  "Klik kanan + seret",
  "Klik kiri + seret",
  "tur singkat",
]) {
  assert.ok(tutorialJs.includes(needle), `Tutorial content missing: ${needle}`);
}
for (const needle of ["#watch-tutorial", "body.night #watch-tutorial", "tut-controls", "tut-zones"]) {
  assert.ok(tutorialCss.includes(needle), `Tutorial stylesheet missing: ${needle}`);
}

// Dark theme polish: inherited text must switch to the dark ink ramp and components must be covered.
const themeCss = read("public/static/watch-theme.css");
for (const needle of [
  "body.night {",
  "color: var(--ink);",
  "--ink: #f2eee6;",
  "--muted: #c9c1b6;",
  "--light: #b6ada1;",
  "--accent: #f0c29c;",
  "body.night #drawer {",
  "body.night input[type=\"search\"],",
  "body.night .correction {",
  "html:has(body.night) .m-modal {",
  "html:has(body.night) .m-modal .m-actions button {",
]) {
  assert.ok(themeCss.includes(needle), `Dark theme rule missing: ${needle}`);
}

for (const html of [idWatch, enWatch, idHome, enHome]) {
  assert.ok(!/hreflang="(zh|ja)/.test(html), "Only id/en hreflang alternates should be emitted");
  assert.ok(!/lang="(zh|ja)/.test(html), "Only id/en language attributes should be emitted");
  assert.ok(!/(繁體中文|日本語)/.test(html), "Legacy language labels must not appear");
  assert.ok(html.includes('hreflang="id"') && html.includes('hreflang="en"') && html.includes('hreflang="x-default"'));
}
// x-default points at the English pages; English leads the landing language toggle.
assert.ok(idWatch.includes('hreflang="x-default" href="/en/watch/"') && enWatch.includes('hreflang="x-default" href="/en/watch/"'));
assert.ok(idHome.includes('hreflang="x-default" href="/en/"') && enHome.includes('hreflang="x-default" href="/en/"'));
for (const html of [idHome, enHome]) {
  assert.ok(html.indexOf('lang="en" hreflang="en"') < html.indexOf('lang="id" hreflang="id"'), "Landing language switch must list English first");
}
// English is the default landing route for the root and legacy /watch/ fallbacks.
for (const fallback of [read("public/index.html"), read("public/watch/index.html")]) {
  assert.ok(fallback.includes('<html lang="en">'), "Fallback redirect pages must declare English");
  assert.ok(fallback.includes('content="0; url=/en/watch/"'), "Fallback redirects must target /en/watch/");
  assert.ok(fallback.includes('location.replace("/en/watch/" + location.search + location.hash)'), "Fallback script must preserve query/hash on /en/watch/");
}
assert.ok(idHome.includes("Jelajahi dalam 3D") && idHome.includes("Bahasa Indonesia") && idHome.includes("English"));
assert.ok(enHome.includes("Explore in 3D") && enHome.includes("English") && enHome.includes("Bahasa Indonesia"));
assert.ok(idHome.includes("Tiga sudut pandang, satu jam tangan"));
assert.ok(enHome.includes("Three views, one watch"));

// Footer copyright and GitHub repository link.
for (const html of [idHome, enHome]) {
  assert.ok(html.includes('class="footer-row footer-meta"'), "Footer metadata row missing");
  assert.ok(html.includes('class="copyright"'), "Footer copyright missing");
  assert.ok(html.includes("© 2026 Prototype 01"), "Footer copyright year or name missing");
  assert.ok(html.includes('class="repo-link"'), "Footer GitHub link missing");
  assert.ok(html.includes('href="https://github.com/ridhoauliama97/prototype-watch-3d"'), "Footer repository URL missing");
  assert.ok(html.includes('target="_blank" rel="noopener noreferrer"'), "Footer repository link must safely open in a new tab");
  assert.ok(html.includes("github.com/ridhoauliama97/prototype-watch-3d"), "Footer repository URL label missing");
  assert.ok(html.includes("<svg viewBox=\"0 0 16 16\""), "Footer GitHub icon missing");
}
assert.ok(enHome.includes("All rights reserved."));
assert.ok(idHome.includes("Hak cipta dilindungi."));

for (const asset of [
  "public/static/watch.js",
  "public/static/watch.css",
  "public/static/watch-theme.css",
  "public/static/watch-tutorial.js",
  "public/static/watch-tutorial.css",
  "public/static/exhibition.css",
  "public/static/landing.css",
  "public/static/landing.js",
  "public/static/manrope-cd98ce1a554.woff2",
  "public/static/barlow-semi-condensed-0d7513795ea.woff2",
  "public/static/cormorant-garamond-8197bf53615.woff2",
  "public/static/bodoni-moda-a4975772d31.woff2",
  "public/mark.svg",
  "public/plates/studio-hero.webp",
  "public/plates/night-back.webp",
  "public/plates/night-band.webp",
  "public/plates/studio-front.webp",
  "public/plates/studio-back.webp",
  "public/plates/studio-exploded.webp",
  "public/social/en.jpg",
]) {
  assert.ok(fs.statSync(path.join(root, asset)).size > 0, `Missing or empty asset: ${asset}`);
}

console.log(`Localization OK: ${verifiedSites} translation sites, ${uniqueSourceStrings.size} English source strings, ${Object.keys(dictionary).length} Indonesian translations.`);
console.log("Active languages: English (default, /en/) and Bahasa Indonesia (/id/). No legacy zh/ja slots remain in public/static/watch.js.");
