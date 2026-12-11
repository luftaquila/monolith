// The docs generator writes one title and description for both languages and no
// canonical, hreflang or share image. This rewrites the head of each generated page.
import fs from 'node:fs';

const BASE = 'https://v2.monolith.luftaquila.io/docs/';
const IMAGE = `${BASE}images/og.png`;

const pages = {
  'index.html': {
    lang: 'en',
    locale: 'en_US',
    url: BASE,
    title: 'Monolith v2 Documentation',
    description: 'Documentation for Monolith v2',
  },
  'ko.html': {
    lang: 'ko',
    locale: 'ko_KR',
    url: `${BASE}ko.html`,
    title: 'Monolith v2 Documentation',
    description: 'Documentation for Monolith v2',
  },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function replace(html, pattern, value, file) {
  const found = typeof pattern === 'string' ? html.includes(pattern) : html.search(pattern) !== -1;
  if (!found) throw new Error(`${file}: ${pattern} not found`);
  return html.replace(pattern, value);
}

for (const [file, page] of Object.entries(pages)) {
  let html = fs.readFileSync(file, 'utf8');

  html = replace(html, /<html lang="[^"]*">/, `<html lang="${page.lang}">`, file);
  html = replace(html, /<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`, file);
  html = replace(html, /(<meta (?:name|property)="(?:og:title|twitter:title)"\s*content=")[^"]*"/g, `$1${esc(page.title)}"`, file);
  html = replace(html, /(<meta (?:name|property)="(?:description|og:description|twitter:description)"\s*content=")[^"]*"/g, `$1${esc(page.description)}"`, file);

  const head = [
    `<link rel="canonical" href="${page.url}">`,
    ...Object.values(pages).map((p) => `<link rel="alternate" hreflang="${p.lang}" href="${p.url}">`),
    `<link rel="alternate" hreflang="x-default" href="${pages['index.html'].url}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:url" content="${page.url}">`,
    `<meta property="og:locale" content="${page.locale}">`,
    `<meta property="og:image" content="${IMAGE}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join('');
  html = replace(html, '</head>', `${head}</head>`, file);

  fs.writeFileSync(file, html);
}
