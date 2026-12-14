import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'docs-src');
const PAGES_DIR = path.join(SRC_DIR, 'pages');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DOCS_DIR = path.join(PUBLIC_DIR, 'documentation');

const nav = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'nav.json'), 'utf8'));

const STATIC_PAGES = [
  { url: '/', file: path.join(PUBLIC_DIR, 'index.html') },
  { url: '/faq', file: path.join(PUBLIC_DIR, 'faq.html') },
  { url: '/about', file: path.join(PUBLIC_DIR, 'about.html') },
  { url: '/privacy', file: path.join(PUBLIC_DIR, 'privacy.html') }
];

const ALL_PAGES = [];
for (const group of nav.groups) {
  for (const page of group.pages) {
    ALL_PAGES.push({
      ...page,
      url: page.slug === 'introduction' ? '/documentation' : `/documentation/${page.slug}`,
      htmlPath: page.slug === 'introduction'
        ? path.join(DOCS_DIR, 'index.html')
        : path.join(DOCS_DIR, page.slug, 'index.html'),
      mdOutPath: path.join(DOCS_DIR, `${page.slug}.md`),
      mdSrcPath: path.join(PAGES_DIR, `${page.slug}.md`)
    });
  }
}

const MARKDOWN_URL_RE = /\[https?:\/\/[^\]]+\]\(https?:\/\/[^)]+\)/i;
const MERMAID_CDN_RE = /^https:\/\/cdn\.jsdelivr\.net\/npm\/mermaid@10\/dist\/mermaid\.min\.js$/i;

const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}

function warn(msg) {
  warnings.push(msg);
}

function extractIds(html) {
  const set = new Set();
  const re = /\bid="([^"]+)"/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    set.add(m[1]);
  }
  return set;
}

function validateJsonLdBlocks(url, html) {
  const ldMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (!ldMatches.length) {
    fail(`${url}: missing JSON-LD structured data`);
    return;
  }
  for (const m of ldMatches) {
    const raw = m[1];
    if (MARKDOWN_URL_RE.test(raw)) {
      fail(`${url}: JSON-LD contains malformed Markdown URL`);
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed['@context'] !== 'https://schema.org') {
        fail(`${url}: invalid JSON-LD @context "${parsed['@context']}"`);
      }
    } catch (err) {
      fail(`${url}: invalid JSON-LD (${err.message})`);
    }
  }
}

function validatePageSeo(url, html, seenTitles, seenCanonicals) {
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch || !titleMatch[1].trim()) {
    fail(`${url}: missing or empty <title>`);
  } else {
    const t = titleMatch[1].trim();
    if (seenTitles.has(t)) {
      fail(`${url}: duplicate <title> "${t}" also used by ${seenTitles.get(t)}`);
    }
    seenTitles.set(t, url);
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (!descMatch || descMatch[1].trim().length < 20) {
    fail(`${url}: missing or too short meta description`);
  }

  const expectedCanonical = `${nav.site.baseUrl}${url}`;
  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  if (!canonMatch || canonMatch[1] !== expectedCanonical) {
    fail(`${url}: canonical mismatch (expected ${expectedCanonical}, got ${canonMatch ? canonMatch[1] : 'none'})`);
  } else {
    if (seenCanonicals.has(canonMatch[1])) {
      fail(`${url}: duplicate canonical ${canonMatch[1]}`);
    }
    seenCanonicals.set(canonMatch[1], url);
  }

  validateJsonLdBlocks(url, html);
}

function hasFrontmatterMermaid(mdSrcPath) {
  const raw = fs.readFileSync(mdSrcPath, 'utf8').replace(/\r\n/g, '\n');
  const end = raw.indexOf('\n---\n', 4);
  if (end === -1) return false;
  return /^mermaid:\s*true$/m.test(raw.slice(4, end));
}

function run() {
  const htmlByUrl = new Map();
  const idsByUrl = new Map();
  const seenTitles = new Map();
  const seenCanonicals = new Map();

  for (const s of STATIC_PAGES) {
    if (!fs.existsSync(s.file)) {
      fail(`Missing static HTML: ${path.relative(ROOT, s.file)}`);
      continue;
    }
    const html = fs.readFileSync(s.file, 'utf8');
    idsByUrl.set(s.url, extractIds(html));
    validatePageSeo(s.url, html, seenTitles, seenCanonicals);

    const lSrcRe = /\bsrc="(\/[^"]+)"/gi;
    let lsm;
    while ((lsm = lSrcRe.exec(html)) !== null) {
      const assetPath = lsm[1].split('?')[0];
      if (!fs.existsSync(path.join(PUBLIC_DIR, assetPath.slice(1)))) {
        fail(`${s.url}: missing local asset "${assetPath}"`);
      }
    }
  }

  for (const page of ALL_PAGES) {
    if (!fs.existsSync(page.htmlPath)) {
      fail(`Missing generated HTML: ${path.relative(ROOT, page.htmlPath)}`);
      continue;
    }
    if (!fs.existsSync(page.mdOutPath)) {
      fail(`Missing raw Markdown export: ${path.relative(ROOT, page.mdOutPath)}`);
    }

    const html = fs.readFileSync(page.htmlPath, 'utf8');
    htmlByUrl.set(page.url, { page, html });
    idsByUrl.set(page.url, extractIds(html));

    const leftoverTokens = html.match(/\{\{[A-Z0-9_:]+\}\}|\{\{icon:[a-z0-9_]+\}\}/g);
    if (leftoverTokens) {
      fail(`${page.url}: unreplaced template tokens found (${[...new Set(leftoverTokens)].join(', ')})`);
    }

    validatePageSeo(page.url, html, seenTitles, seenCanonicals);

    const expectsMermaid = hasFrontmatterMermaid(page.mdSrcPath);
    const mermaidScriptMatch = html.match(/<script\s+[^>]*src="([^"]*mermaid[^"]*)"[^>]*>/i);
    const hasMermaidScript = Boolean(mermaidScriptMatch);
    if (expectsMermaid && !hasMermaidScript) {
      fail(`${page.url}: frontmatter has mermaid: true but mermaid.min.js script is missing`);
    }
    if (hasMermaidScript && !MERMAID_CDN_RE.test(mermaidScriptMatch[1])) {
      fail(`${page.url}: invalid Mermaid script src "${mermaidScriptMatch[1]}"`);
    }
    if (!expectsMermaid && hasMermaidScript) {
      fail(`${page.url}: mermaid.min.js leaked onto page without mermaid: true`);
    }
    if (expectsMermaid) {
      const mSrc = html.match(/<pre\s+class="mermaid-src">([\s\S]*?)<\/pre>/i);
      if (!mSrc || !/^(flowchart|graph|sequenceDiagram|stateDiagram|classDiagram)\b/m.test(mSrc[1].trim())) {
        fail(`${page.url}: invalid or empty .mermaid-src block`);
      }
    }

    if (/material-symbols-outlined/i.test(html)) {
      fail(`${page.url}: leftover Material Symbols class found in generated HTML`);
    }
  }

  for (const [url, { html }] of htmlByUrl.entries()) {
    const hrefRe = /\bhref="([^"]+)"/gi;
    let hm;
    while ((hm = hrefRe.exec(html)) !== null) {
      const raw = hm[1].trim();
      if (!raw || raw === '#' || raw === '#top' || /^(https?:|mailto:|tel:|data:|javascript:)/i.test(raw)) {
        continue;
      }

      if (raw.startsWith('#')) {
        const anchor = raw.slice(1);
        const ids = idsByUrl.get(url);
        if (!ids || !ids.has(anchor)) {
          fail(`${url}: broken local anchor "#${anchor}"`);
        }
        continue;
      }

      if (raw.startsWith('/')) {
        const [pathPart, hashPart] = raw.split('#');
        const cleanPath = pathPart.split('?')[0].replace(/\/+$/, '') || '/';

        if (cleanPath === '/documentation/introduction') {
          warn(`${url}: links to redirected route "/documentation/introduction" instead of "/documentation"`);
          continue;
        }

        if (idsByUrl.has(cleanPath)) {
          if (hashPart) {
            const targetIds = idsByUrl.get(cleanPath);
            if (!targetIds.has(hashPart)) {
              fail(`${url}: broken cross-page anchor "${cleanPath}#${hashPart}"`);
            }
          }
          continue;
        }

        const diskTarget = path.join(PUBLIC_DIR, cleanPath.slice(1));
        if (!fs.existsSync(diskTarget)) {
          fail(`${url}: broken internal path "${cleanPath}"`);
        }
      }
    }

    const srcRe = /\bsrc="(\/[^"]+)"/gi;
    let sm;
    while ((sm = srcRe.exec(html)) !== null) {
      const assetPath = sm[1].split('?')[0];
      const diskAsset = path.join(PUBLIC_DIR, assetPath.slice(1));
      if (!fs.existsSync(diskAsset)) {
        fail(`${url}: missing local asset "${assetPath}"`);
      }
    }
  }

  const searchPath = path.join(DOCS_DIR, 'search-index.json');
  if (!fs.existsSync(searchPath)) {
    fail('Missing public/documentation/search-index.json');
  } else {
    try {
      const idx = JSON.parse(fs.readFileSync(searchPath, 'utf8'));
      if (!Array.isArray(idx) || idx.length !== ALL_PAGES.length) {
        fail(`search-index.json expected ${ALL_PAGES.length} entries, found ${Array.isArray(idx) ? idx.length : 'invalid'}`);
      }
    } catch (err) {
      fail(`search-index.json is invalid JSON: ${err.message}`);
    }
  }

  for (const requiredFile of ['llms.txt', 'llms-full.txt', 'sitemap.xml']) {
    const p = path.join(PUBLIC_DIR, requiredFile);
    if (!fs.existsSync(p)) {
      fail(`Missing public/${requiredFile}`);
    }
  }

  const sitemapPath = path.join(PUBLIC_DIR, 'sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    const smXml = fs.readFileSync(sitemapPath, 'utf8');
    for (const r of nav.staticRoutes) {
      const loc = `<loc>${nav.site.baseUrl}${r.path}</loc>`;
      if (!smXml.includes(loc)) {
        fail(`sitemap.xml missing static route ${r.path}`);
      }
    }
    for (const page of ALL_PAGES) {
      const loc = `<loc>${nav.site.baseUrl}${page.url}</loc>`;
      if (!smXml.includes(loc)) {
        fail(`sitemap.xml missing route ${page.url}`);
      }
    }
  }

  const rootGVerify = path.join(ROOT, 'google6831778c190e4906.html');
  const pubGVerify = path.join(PUBLIC_DIR, 'google6831778c190e4906.html');
  if (fs.existsSync(rootGVerify) && !fs.existsSync(pubGVerify)) {
    fail('Root google6831778c190e4906.html was not copied to public/');
  }

  if (!fs.existsSync(path.join(ROOT, 'api', 'feedback.js'))) {
    fail('Missing api/feedback.js endpoint');
  }

  if (warnings.length) {
    console.warn(`Warnings (${warnings.length}):\n- ${warnings.join('\n- ')}`);
  }

  if (errors.length) {
    console.error(`Verification failed with ${errors.length} error(s):\n- ${errors.join('\n- ')}`);
    process.exit(1);
  }

  console.log(`Verified ${STATIC_PAGES.length} static pages, ${ALL_PAGES.length} doc pages, all internal links, anchors, screenshots, JSON-LD, search-index.json, llms.txt, and sitemap.xml — 0 errors.`);
}

run();