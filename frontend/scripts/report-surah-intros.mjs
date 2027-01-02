#!/usr/bin/env node
/**
 * Build-time report for `content/surah-intros/{locale}/{slug}.md`.
 * Lists which fa and ps (and optional en/ur) surah intro files are empty or missing.
 * Non-blocking (exits 0) so builds succeed while surfacing exact editorial backlog.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');
const surahMetaPath = path.join(frontendRoot, 'src', 'lib', 'surah-meta.ts');
const introRoot = path.join(frontendRoot, 'content', 'surah-intros');

// Load getSurahSlug directly from TypeScript source
const mod = { exports: {} };
const js = ts.transpileModule(fs.readFileSync(surahMetaPath, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
new Function('require', 'module', 'exports', js)(require, mod, mod.exports);
const { getSurahSlug } = mod.exports;

const locales = ['fa', 'ps'];
const slugs = Array.from({ length: 114 }, (_, i) => getSurahSlug(i + 1));

const summary = {};
for (const locale of locales) {
  const empty = [];
  const missing = [];
  const populated = [];

  for (const slug of slugs) {
    const filePath = path.join(introRoot, locale, `${slug}.md`);
    if (!fs.existsSync(filePath)) {
      missing.push(`content/surah-intros/${locale}/${slug}.md`);
    } else {
      const content = fs.readFileSync(filePath, 'utf8').trim();
      if (!content) {
        empty.push(`content/surah-intros/${locale}/${slug}.md`);
      } else {
        populated.push(`content/surah-intros/${locale}/${slug}.md`);
      }
    }
  }

  summary[locale] = {
    populatedCount: populated.length,
    emptyCount: empty.length,
    missingCount: missing.length,
    empty,
    missing,
  };
}

console.log('--- Surah Intro Content Report (content/surah-intros/{fa,ps}/{slug}.md) ---');
for (const locale of locales) {
  const s = summary[locale];
  console.log(
    `  [${locale}] populated: ${s.populatedCount}/114 | empty: ${s.emptyCount}/114 | missing: ${s.missingCount}/114`,
  );
}

if (process.argv.includes('--list')) {
  for (const locale of locales) {
    const s = summary[locale];
    if (s.empty.length > 0) {
      console.log(`\nEmpty ${locale} intro files (${s.empty.length}):`);
      for (const f of s.empty) console.log(`  - ${f}`);
    }
    if (s.missing.length > 0) {
      console.log(`\nMissing ${locale} intro files (${s.missing.length}):`);
      for (const f of s.missing) console.log(`  - ${f}`);
    }
  }
}
