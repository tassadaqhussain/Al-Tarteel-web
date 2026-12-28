/* Run with npm run test:ui. Regression tests for bugs found in the December 2026 UI/UX audit. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { NextRequest } = require('next/server');
const root = path.resolve(__dirname, '../src');
const cache = new Map();
function load(file) {
  const filename = path.resolve(root, file.endsWith('.ts') ? file : `${file}.ts`);
  if (cache.has(filename)) return cache.get(filename).exports;
  const module = { exports: {} };
  cache.set(filename, module);
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const localRequire = (name) => name.startsWith('@/') ? load(name.slice(2)) : require(name);
  new Function('require', 'module', 'exports', output)(localRequire, module, module.exports);
  return module.exports;
}
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

// Localized nav links used to 404: /ps/manzil, /ps/4-quls, /fa/manzil, /fa/4-quls, /ur/juz.
const { proxy } = load('proxy');
const rewriteOf = (p) => proxy(new NextRequest(`https://quranpilot.com${p}`)).headers.get('x-middleware-rewrite');
for (const [from, to] of [
  ['/ps/manzil', '/manzil'], ['/ps/4-quls', '/4-quls'],
  ['/fa/manzil', '/manzil'], ['/fa/4-quls', '/4-quls'], ['/ur/juz', '/juz'],
]) assert.equal(rewriteOf(from), `https://quranpilot.com${to}`, from);
// Hand-built localized pages must keep rendering their own route.
for (const p of ['/ur/manzil', '/ur/4-quls', '/ur/juz/30', '/ps/al-fatihah', '/fa/about']) {
  assert.equal(rewriteOf(p), null, p);
}

// The email prompt stays off task pages, with or without a locale prefix.
const { canPromptOn } = load('lib/subscribe-prompt');
for (const p of ['/contact', '/ur/contact', '/feedback', '/search', '/ps/search', '/settings', '/hifz/1',
  '/reading-goal', '/', '/ur', '/tools/zakat-calculator', '/fr/login', '/privacy', '/learning-plans/seven-days-al-fatihah/1']) {
  assert.equal(canPromptOn(p), false, p);
}
for (const p of ['/al-fatihah', '/ur/al-fatihah', '/articles', '/learning-plans', '/toolshed']) {
  assert.equal(canPromptOn(p), true, p);
}

// Server failures must not surface raw response bodies (users were shown "{}").
assert.match(read('app/feedback/page.tsx'), /err\.status < 500 && err\.message/);
assert.match(read('app/profile/page.tsx'), /err\.status < 500 && err\.message/);
for (const page of ['login', 'register', 'reset-password']) {
  assert.match(read(`app/(auth)/${page}/page.tsx`), /err\.status >= 500\) && err\.message/, page);
}

// Fixed mobile action bars opt in to lifting the Ask AI button clear of them.
for (const file of ['components/reading-goal/MobileGoalActionBar.tsx', 'components/tools/ZakatCalculator.tsx', 'components/tools/InheritanceWizard.tsx']) {
  assert.match(read(file), /data-mobile-action-bar/, file);
}
const css = read('app/globals.css');
assert.match(css, /body:has\(\[data-mobile-action-bar\]\) \.qp-ask-ai-fab/);
assert.match(read('components/ai/AskAiFab.tsx'), /qp-ask-ai-fab/);

// Arabic-script text is never tracked, and truncated Urdu is never clipped vertically.
assert.match(css, /:is\(:lang\(ar\), :lang\(ur\), :lang\(fa\), :lang\(ps\)\) \{\s*letter-spacing: normal !important;/);
assert.match(css, /\.truncate:lang\(ur\) \{\s*overflow-x: clip;\s*overflow-y: visible;/);

console.log('UI regression checks passed.');
