// After `vite build`: writes one HTML file per page with its own <head> (title, description,
// canonical, Open Graph, JSON-LD) so crawlers and link previews get the right text without JS.
// Also writes 404.html (served with a real 404 status by Firebase), sitemap.xml, robots.txt and llms.txt.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createServer, runnerImport } from 'vite';

const DIST = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const { module: seo } = await runnerImport('/src/seo.ts');
const { module: data } = await runnerImport('/src/data/schemes.ts');
const { SITE, metaFor, allRoutes, legacyRedirects } = seo;

const shell = readFileSync(join(DIST, 'index.html'), 'utf8');
// Real page HTML, rendered with the app's own routes (a dev-mode server lets lazy pages load).
const ssr = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
const { render } = await ssr.ssrLoadModule('/src/entry-server.tsx');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function page(path, meta) {
  const url = SITE + (path === '/' ? '/' : path);
  let h = shell
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(meta.description)}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(meta.title)}"`)
    .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(meta.description)}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${esc(url)}"`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${esc(url)}"`);
  const extra = [
    `<meta name="robots" content="${meta.noindex ? 'noindex' : 'index,follow,max-image-preview:large'}" />`,
    ...(meta.jsonLd ?? []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');
  h = h.replace('</head>', `    ${extra}\n  </head>`);
  const html = await render(path === '/404' ? '/__missing__' : path);
  if (!html || /Unexpected Application Error/.test(html)) throw new Error('prerender failed for ' + path);
  return h.replace('<div id="root"></div>', `<div id="root">${html}</div>`);
}

const routes = allRoutes();
for (const r of routes) {
  const file = r === '/' ? join(DIST, 'index.html') : join(DIST, r.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, await page(r, metaFor(r)));
}
// Pages that must exist as files but stay out of the sitemap (personal / no-index).
for (const r of ['/passport']) {
  mkdirSync(join(DIST, r.slice(1)), { recursive: true });
  writeFileSync(join(DIST, r.slice(1), 'index.html'), await page(r, metaFor(r)));
}
writeFileSync(join(DIST, '404.html'), await page('/404', metaFor('/__missing__')));
await ssr.close();

const today = new Date().toISOString().slice(0, 10);
// A scheme page changes when we re-check it; everything else is rebuilt with each release.
const checked = new Map(data.SCHEMES.map((s) => [`/schemes/${s.slug}`, s.lastVerified]));
const lastmod = (r) => checked.get(r) ?? today;
const prio = (r) => (r === '/' ? '1.0' : r === '/check' || r === '/schemes' ? '0.9' : r.split('/').length > 2 ? '0.7' : '0.8');
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${SITE}${r === '/' ? '/' : r}</loc><lastmod>${lastmod(r)}</lastmod><priority>${prio(r)}</priority></url>`).join('\n')}
</urlset>
`);

writeFileSync(join(DIST, 'robots.txt'), `# Aarambh by ProgVision: every page is public and free to index.
User-agent: *
Allow: /

# Answer engines are welcome; the scheme data is meant to be quoted with a link back.
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Google-Extended
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);

const S = data.SCHEMES;
writeFileSync(join(DIST, 'llms.txt'), `# Aarambh by ProgVision

Designed and built solo by P. Ganesh Krishna Reddy (https://www.linkedin.com/in/pganeshkrishnareddy, https://github.com/ganeshkrishnareddy).

> Aarambh is a free, independent (not government) tool that tells Indian families which central and state government schemes they can claim, how much money that is, which documents to carry and where to apply. No login, no Aadhaar. Every scheme lists its source and the date it was last checked; where sources disagree, the lower amount is used.

## Key pages
- [Check my family](${SITE}/check): 2-minute adaptive questionnaire; counts confirmed cash separately from insurance and loans.
- [All schemes](${SITE}/schemes): ${S.length} central and state schemes.
- [Documents](${SITE}/documents): how to get or fix the 12 documents most schemes need.
- [Citizen services](${SITE}/services): Aadhaar, PAN, passport, DigiLocker and more.
- [Scholarships](${SITE}/scholarships)
- [Exams & cutoffs](${SITE}/exams): official qualifying cutoffs, up to 10 years, by category.
- [Photo & signature resizer](${SITE}/tools/photo-resizer): in-browser, nothing uploaded.
- [How we verify](${SITE}/how-we-verify)

## Schemes
${S.map((s) => `- [${s.name.en}](${SITE}/schemes/${s.slug}): ${s.amountLabel}. ${s.level === 'central' ? 'All India' : s.state}. Checked ${s.lastVerified}.`).join('\n')}
`);

// Firebase Hosting config: real 404s (no catch-all rewrite), 301s for old URLs, caching and security headers.
const firebase = {
  hosting: {
    public: 'dist',
    cleanUrls: true,
    trailingSlash: false,
    ignore: ['firebase.json', '**/.*'],
    redirects: legacyRedirects().map(([source, destination]) => ({ source, destination, type: 301 })),
    // Later matching rules override earlier ones: pages revalidate, hashed assets cache for a year.
    headers: [
      { source: '**', headers: [{ key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' }] },
      { source: '/assets/**', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/brand/**', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
      { source: '**', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
        { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
      ] },
    ],
  },
};
writeFileSync(new URL('../firebase.json', import.meta.url), JSON.stringify(firebase, null, 2) + '\n');

console.log(`prerendered ${routes.length} pages + 404, sitemap (${routes.length} urls), robots.txt, llms.txt, firebase.json (${firebase.hosting.redirects.length} redirects)`);
