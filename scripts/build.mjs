#!/usr/bin/env node
// Builds the language pages from one template.
//
//   node scripts/build.mjs          writes <lang>/index.html for every language + sitemap.xml
//   node scripts/build.mjs --check  fails if the committed pages are out of date
//
// Edit text in src/i18n/<lang>.json, layout/styles/scripts in src/template.html.
// Never edit <lang>/index.html directly: it is overwritten by this script.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.favr-eu.com';
export const LANGS = ['nl', 'en', 'de', 'fr', 'es', 'pt', 'it', 'tr'];
const CHECK = process.argv.includes('--check');

const read = p => readFileSync(join(ROOT, p), 'utf8');
const template = read('src/template.html');
const dicts = Object.fromEntries(LANGS.map(l => [l, JSON.parse(read(`src/i18n/${l}.json`))]));

// Every language must define exactly the keys the template uses.
const used = new Set([...template.matchAll(/\{\{([^@}][^}]*)\}\}/g)].map(m => m[1]));
const problems = [];
for (const l of LANGS) {
  for (const k of used) if (typeof dicts[l][k] !== 'string') problems.push(`${l}: missing "${k}"`);
  for (const k of Object.keys(dicts[l])) if (!used.has(k) && !k.startsWith('_')) problems.push(`${l}: unused "${k}"`);
}
if (problems.length) {
  console.error('Translation problems:\n  ' + problems.join('\n  '));
  process.exit(1);
}

// Text from i18n files is inserted as-is (it may contain markup such as <br> or &amp;).
// For JSON-LD we need plain text.
const plain = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/\s+/g, ' ').trim();

function jsonLd(lang) {
  const t = dicts[lang];
  const url = `${SITE}/${lang}/`;
  const faq = [];
  for (let i = 1; t[`i.q${i}`] !== undefined; i++) {
    faq.push({ '@type': 'Question', name: plain(t[`i.q${i}`]),
      acceptedAnswer: { '@type': 'Answer', text: plain(t[`i.a${i}`]) } });
  }
  const graph = [
    { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'FAVR Europe', url: `${SITE}/`,
      logo: `${SITE}/favr-wordmark.png`, sameAs: ['https://favrs.app/'] },
    { '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'FAVR Europe', url: `${SITE}/`,
      publisher: { '@id': `${SITE}/#organization` }, inLanguage: LANGS },
    { '@type': 'WebPage', '@id': url, url, name: plain(t['meta.title']), description: plain(t['meta.description']),
      inLanguage: lang, isPartOf: { '@id': `${SITE}/#website` } },
    { '@type': 'MobileApplication', name: 'FAVR', operatingSystem: 'iOS', applicationCategory: 'TravelApplication',
      installUrl: 'https://apps.apple.com/app/favr-app/id6747835171', publisher: { '@id': `${SITE}/#organization` } },
    { '@type': 'MobileApplication', name: 'FAVR Partner', operatingSystem: 'iOS', applicationCategory: 'BusinessApplication',
      installUrl: 'https://apps.apple.com/app/favr-partner/id6747835100', publisher: { '@id': `${SITE}/#organization` } },
  ];
  if (faq.length) graph.push({ '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: lang, mainEntity: faq });
  // Escape "<" so text can never close the script element.
  return '<script type="application/ld+json">' +
    JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') + '</script>';
}

function render(lang) {
  const t = dicts[lang];
  const vars = { lang, canonical: `${SITE}/${lang}/`, jsonld: jsonLd(lang) };
  for (const l of LANGS) vars[`sel.${l}`] = l === lang ? ' selected' : '';
  const out = template.replace(/\{\{(@?)([^}]+)\}\}/g, (_, at, key) => (at ? vars[key] : t[key]) ?? '');
  if (/\{\{[^}]*\}\}/.test(out)) throw Error(`Unresolved placeholder in ${lang}`);
  return out;
}

function sitemap() {
  const alt = LANGS.map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}/${l}/"/>`).join('') +
    `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`;
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    LANGS.map(l => `<url><loc>${SITE}/${l}/</loc>${alt}</url>`).join('\n') +
    '\n</urlset>\n';
}

const outputs = Object.fromEntries(LANGS.map(l => [`${l}/index.html`, render(l)]));
outputs['sitemap.xml'] = sitemap();

let stale = [];
for (const [file, content] of Object.entries(outputs)) {
  let current = null;
  try { current = read(file); } catch {}
  if (current === content) continue;
  if (CHECK) { stale.push(file); continue; }
  mkdirSync(dirname(join(ROOT, file)), { recursive: true });
  writeFileSync(join(ROOT, file), content);
  console.log('wrote', file);
}
if (CHECK && stale.length) {
  console.error('Out of date (run: node scripts/build.mjs):\n  ' + stale.join('\n  '));
  process.exit(1);
}
if (CHECK) console.log('All pages up to date.');
