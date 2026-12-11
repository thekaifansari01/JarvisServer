import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const LEGACY_HTML_PATH = path.join(ROOT, 'public', 'documentation', 'index.html');
const SRC_DIR = path.join(ROOT, 'docs-src');
const PAGES_DIR = path.join(SRC_DIR, 'pages');
const ICONS_PATH = path.join(SRC_DIR, 'icons.json');
const NAV_PATH = path.join(SRC_DIR, 'nav.json');

const nav = JSON.parse(fs.readFileSync(NAV_PATH, 'utf8'));
const icons = JSON.parse(fs.readFileSync(ICONS_PATH, 'utf8'));

const EXTRA_ICONS = {
  wifi: '<path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/>',
  block: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  lightbulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  cloud_off: '<path d="M22.61 16.95A5 5 0 0 0 18 10h-1.26a8 8 0 0 0-7.05-6M5 5a8 8 0 0 0 4 15h9a5 5 0 0 0 1.7-.3M1 1l22 22"/>',
  backup: '<path d="M12 16V8M8 12l4-4 4 4M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/>',
  new_releases: '<path d="M12 2l2.4 3.6 4.2-.8-.8 4.2L21.4 12l-3.6 2.4.8 4.2-4.2-.8L12 21.4l-2.4-3.6-4.2.8.8-4.2L2.6 12l3.6-2.4-.8-4.2 4.2.8L12 2zM12 8v4M12 16h.01"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  schedule: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  folder_open: '<path d="M2 7a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v1H4l-2 7V7zm2 4h18l-2 8H2l2-8z"/>',
  smart_toy: '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M12 2v6M8 14h.01M16 14h.01M9 17h6"/>',
  data_object: '<path d="M8 4H6a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-2"/>',
  star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  error: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
  cancel: '<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>',
  build: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'
};

const ICON_ALIASES = {
  dangerous: 'warning',
  tips_and_updates: 'lightbulb',
  construction: 'build',
  integration_instructions: 'code',
  computer: 'desktop_windows',
  laptop: 'desktop_windows',
  public: 'language',
  delete: 'delete_sweep',
  update: 'system_update',
  restore: 'restart_alt',
  person: 'record_voice_over',
  group: 'hub',
  api: 'extension',
  dns: 'storage',
  visibility: 'search',
  verified: 'verified_user',
  auto_fix_high: 'auto_awesome',
  schema: 'account_tree'
};

let iconsModified = false;
for (const [k, v] of Object.entries(EXTRA_ICONS)) {
  if (!icons[k]) {
    icons[k] = v;
    iconsModified = true;
  }
}
if (iconsModified) {
  fs.writeFileSync(ICONS_PATH, JSON.stringify(icons, null, 2) + '\n', 'utf8');
}

const PAGE_URL_MAP = new Map();
for (const group of nav.groups) {
  for (const p of group.pages) {
    PAGE_URL_MAP.set(p.slug, p.slug === 'introduction' ? '/documentation' : `/documentation/${p.slug}`);
  }
}

const META_OVERRIDES = {
  introduction: {
    description: 'Overview of JARVIS OS Agent v2.0 — an open-source autonomous AI operating system for Windows with live mid-execution correction, 5-tier memory, privacy-first Proactive Engine, Android bridge, and 18,000+ MCP tools.',
    updated: '2026-12-11',
    proficiency: 'Beginner'
  },
  changelog: {
    description: 'JARVIS OS Agent release history following Keep a Changelog and Semantic Versioning — covering v2.0.0 structured Android bridge, multi-process logging, Hybrid UIA + RapidOCR grounding, and v1.0.0 public release.',
    updated: '2026-12-11',
    proficiency: 'Beginner'
  },
  'quick-start': {
    updated: '2026-12-11'
  },
  installation: {
    updated: '2026-12-11'
  },
  environment: {
    updated: '2026-12-11'
  },
  mcp: {
    updated: '2026-12-11'
  },
  tools: {
    updated: '2026-12-11'
  }
};

const INSTALL_TRUST_WIDGET = `<div class="code-tabs install-trust-tabs" data-widget="install-tabs">
  <div class="code-tabs-header" role="tablist" aria-label="Installation methods">
    <button type="button" class="code-tab active" role="tab" aria-selected="true">1-Click PowerShell</button>
    <button type="button" class="code-tab" role="tab" aria-selected="false">Inspect &amp; Verify SHA-256</button>
    <button type="button" class="code-tab" role="tab" aria-selected="false">Manual Git Clone</button>
    <button type="button" class="code-tabs-copy">Copy</button>
  </div>
  <div class="code-tab-panel active">
<pre><code>Set-ExecutionPolicy Bypass -Scope Process -Force; [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; &amp; ([scriptblock]::Create((Invoke-RestMethod -Uri 'https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/install.ps1')))</code></pre>
  </div>
  <div class="code-tab-panel">
<pre><code>Invoke-WebRequest -Uri 'https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/install.ps1' -OutFile 'install.ps1'
Invoke-WebRequest -Uri 'https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/SHA256SUMS.txt' -OutFile 'SHA256SUMS.txt'
Get-FileHash .\install.ps1 -Algorithm SHA256
Get-Content .\SHA256SUMS.txt
notepad .\install.ps1
powershell -ExecutionPolicy Bypass -File .\install.ps1</code></pre>
  </div>
  <div class="code-tab-panel">
<pre><code>git clone https://github.com/thekaifansari01/Jarvis-OS-Agent.git
cd Jarvis-OS-Agent
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
pip install mcp
python SetupRegistry.py</code></pre>
  </div>
</div>`;

const ENV_BUILDER_WIDGET = `<div class="interactive-widget env-builder" data-widget="env-builder">
  <div class="widget-head">
    <div>
      <div class="widget-eyebrow">{{icon:settings}}Interactive Generator</div>
      <h3>Build your <code>.env</code> in seconds</h3>
    </div>
    <div class="widget-actions">
      <button type="button" class="widget-btn" data-env-copy>{{icon:content_copy}}<span>Copy .env</span></button>
      <button type="button" class="widget-btn primary" data-env-download>{{icon:download}}<span>Download .env</span></button>
    </div>
  </div>
  <div class="widget-row">
    <span class="widget-label">LLM Provider</span>
    <div class="widget-chips" role="tablist" aria-label="Select LLM provider">
      <button type="button" class="widget-chip active" data-env-provider="groq">Groq (Free Tier)</button>
      <button type="button" class="widget-chip" data-env-provider="openrouter">OpenRouter</button>
      <button type="button" class="widget-chip" data-env-provider="gemini">Gemini</button>
      <button type="button" class="widget-chip" data-env-provider="ollama">Ollama (100% Local)</button>
      <button type="button" class="widget-chip" data-env-provider="lmstudio">LM Studio (Local)</button>
    </div>
  </div>
  <div class="widget-row">
    <span class="widget-label">Optional Modules</span>
    <div class="widget-toggles">
      <label class="widget-check"><input type="checkbox" data-env-mod="voice" checked /><span>Deepgram STT + Sarvam TTS</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="tavily" checked /><span>Tavily Web Search</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="proactive" checked /><span>Proactive Scout</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="telegram" /><span>Telegram Personal + Bot</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="image" /><span>Image Generation</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="azure" /><span>Azure Wake Word</span></label>
    </div>
  </div>
  <div class="widget-output">
    <div class="widget-output-bar"><span>.env · live preview</span><span class="widget-meta" data-env-meta>Cloud · 4 modules</span></div>
    <pre><code data-env-code></code></pre>
  </div>
</div>`;

const MCP_BUILDER_WIDGET = `<div class="interactive-widget mcp-builder" data-widget="mcp-builder">
  <div class="widget-head">
    <div>
      <div class="widget-eyebrow">{{icon:extension}}Interactive Configurator</div>
      <h3>Build <code>Data/mcp_servers.json</code></h3>
    </div>
    <div class="widget-actions">
      <div class="widget-mode-switch" role="tablist" aria-label="Output format">
        <button type="button" class="widget-mode-btn active" data-mcp-mode="json">JSON</button>
        <button type="button" class="widget-mode-btn" data-mcp-mode="cli">CLI One-Liners</button>
      </div>
      <button type="button" class="widget-btn primary" data-mcp-copy>{{icon:content_copy}}<span>Copy</span></button>
    </div>
  </div>
  <div class="widget-row">
    <span class="widget-label">Toggle Community Servers</span>
    <div class="widget-chips">
      <button type="button" class="widget-chip active" data-mcp-srv="github">GitHub</button>
      <button type="button" class="widget-chip active" data-mcp-srv="sqlite">SQLite</button>
      <button type="button" class="widget-chip" data-mcp-srv="brave">Brave Search</button>
      <button type="button" class="widget-chip" data-mcp-srv="postgres">Postgres</button>
      <button type="button" class="widget-chip" data-mcp-srv="notion">Notion</button>
      <button type="button" class="widget-chip" data-mcp-srv="docker">Docker</button>
      <button type="button" class="widget-chip" data-mcp-srv="fetch">Fetch</button>
      <button type="button" class="widget-chip" data-mcp-srv="everything">Everything (Test)</button>
    </div>
  </div>
  <div class="widget-output">
    <div class="widget-output-bar"><span data-mcp-filename>Data/mcp_servers.json</span><span class="widget-meta" data-mcp-meta>2 servers selected</span></div>
    <pre><code data-mcp-code></code></pre>
  </div>
</div>`;

const TOOL_EXPLORER_WIDGET = `<div class="tool-explorer" data-widget="tool-explorer">
  <div class="tool-explorer-top">
    <div class="tool-search-wrap">
      {{icon:search}}
      <input type="text" class="tool-search-input" data-tool-search placeholder="Filter 18 native tools by name, prerequisite, or safety..." autocomplete="off" aria-label="Filter native tools" />
    </div>
    <span class="tool-explorer-count" data-tool-count>Showing 18 of 18 tools</span>
  </div>
  <div class="tool-explorer-chips" role="tablist" aria-label="Filter tools by category">
    <button type="button" class="widget-chip active" data-tool-filter="all">All</button>
    <button type="button" class="widget-chip" data-tool-filter="both">FastBrain + Agentic</button>
    <button type="button" class="widget-chip" data-tool-filter="hitl">ZMQ HITL</button>
    <button type="button" class="widget-chip" data-tool-filter="guard">Safety Guard</button>
    <button type="button" class="widget-chip" data-tool-filter="free">Built-in / Local</button>
    <button type="button" class="widget-chip" data-tool-filter="auth">Login / Paired</button>
    <button type="button" class="widget-chip" data-tool-filter="key">API Key</button>
  </div>
</div>`;

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'
]);

function decodeEntities(str) {
  return String(str)
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&le;/g, '≤')
    .replace(/&ge;/g, '≥')
    .replace(/&times;/g, '×')
    .replace(/&rarr;/g, '→')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–');
}

function resolveIconName(rawName) {
  const clean = String(rawName || '').trim();
  if (icons[clean]) return clean;
  if (ICON_ALIASES[clean] && icons[ICON_ALIASES[clean]]) return ICON_ALIASES[clean];
  console.warn(`Fallback icon used for unmapped Material Symbol "${clean}" -> "info"`);
  return 'info';
}

function replaceMaterialIcons(html) {
  return html.replace(
    /<span\b[^>]*class="[^"]*\bmaterial-symbols-outlined\b[^"]*"[^>]*>([^<]+)<\/span>/gi,
    (_, name) => `{{icon:${resolveIconName(name)}}}`
  );
}

function resolveHref(href, currentSlug, anchorMap) {
  if (!href || !href.startsWith('#')) return href;
  const id = href.slice(1);
  if (!id) return href;
  if (PAGE_URL_MAP.has(id)) {
    return id === currentSlug ? `#${id}` : PAGE_URL_MAP.get(id);
  }
  const owner = anchorMap.get(id);
  if (!owner) return href;
  if (owner === currentSlug) return `#${id}`;
  return `${PAGE_URL_MAP.get(owner)}#${id}`;
}

function rewriteHtmlLinks(html, currentSlug, anchorMap) {
  return html.replace(/href="(#[^"]+)"/gi, (_, rawHref) => {
    return `href="${resolveHref(rawHref, currentSlug, anchorMap)}"`;
  });
}

function extractSections(fullHtml) {
  const sections = [];
  const startRe = /<section\b([^>]*class="[^"]*\bdoc-page\b[^"]*"[^>]*)>/gi;
  let m;
  while ((m = startRe.exec(fullHtml)) !== null) {
    const attrs = m[1];
    const openEnd = m.index + m[0].length;
    let depth = 1;
    let pos = openEnd;
    const tagRe = /<\/?section\b[^>]*>/gi;
    tagRe.lastIndex = openEnd;
    let tm;
    let closeStart = -1;
    while ((tm = tagRe.exec(fullHtml)) !== null) {
      if (tm[0].startsWith('</')) depth--;
      else depth++;
      if (depth === 0) {
        closeStart = tm.index;
        pos = tm.index + tm[0].length;
        break;
      }
    }
    if (closeStart === -1) continue;
    const pageMatch = attrs.match(/data-page="([^"]+)"/i);
    const titleMatch = attrs.match(/data-title="([^"]+)"/i);
    const updatedMatch = attrs.match(/data-updated="([^"]+)"/i);
    if (pageMatch) {
      sections.push({
        slug: pageMatch[1],
        title: titleMatch ? decodeEntities(titleMatch[1]) : pageMatch[1],
        updated: updatedMatch ? updatedMatch[1] : null,
        innerHtml: fullHtml.slice(openEnd, closeStart)
      });
    }
    startRe.lastIndex = pos;
  }
  return sections;
}

function extractJsonLdMeta(fullHtml) {
  const map = new Map();
  const m = fullHtml.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  if (!m) return map;
  try {
    const parsed = JSON.parse(m[1]);
    const graph = parsed['@graph'] || [];
    for (const node of graph) {
      if (node['@type'] === 'TechArticle' && typeof node['@id'] === 'string') {
        const hashIdx = node['@id'].indexOf('#');
        if (hashIdx !== -1) {
          const slug = node['@id'].slice(hashIdx + 1);
          map.set(slug, {
            headline: node.headline,
            description: node.description,
            datePublished: node.datePublished,
            dateModified: node.dateModified,
            proficiencyLevel: node.proficiencyLevel
          });
        }
      }
    }
  } catch (e) {}
  return map;
}

function splitTopLevelNodes(html) {
  const nodes = [];
  const len = html.length;
  let i = 0;

  while (i < len) {
    while (i < len && /\s/.test(html[i])) i++;
    if (i >= len) break;

    if (html.startsWith('<!--', i)) {
      const end = html.indexOf('-->', i + 4);
      i = end === -1 ? len : end + 3;
      continue;
    }

    if (html[i] !== '<') {
      const nextTag = html.indexOf('<', i);
      const end = nextTag === -1 ? len : nextTag;
      const text = html.slice(i, end).trim();
      if (text) nodes.push({ tag: '#text', raw: text });
      i = end;
      continue;
    }

    const openMatch = html.slice(i).match(/^<([a-z][a-z0-9-]*)([^>]*?)(\/?)>/i);
    if (!openMatch) {
      i++;
      continue;
    }
    const tag = openMatch[1].toLowerCase();
    const attrs = openMatch[2] || '';
    const selfClose = Boolean(openMatch[3]) || VOID_TAGS.has(tag);
    const openEnd = i + openMatch[0].length;

    if (selfClose) {
      nodes.push({ tag, attrs, inner: '', raw: openMatch[0] });
      i = openEnd;
      continue;
    }

    let depth = 1;
    const scanRe = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'gi');
    scanRe.lastIndex = openEnd;
    let sm;
    let closeStart = -1;
    let closeEnd = openEnd;
    while ((sm = scanRe.exec(html)) !== null) {
      if (sm[0].startsWith('</')) depth--;
      else if (!sm[0].endsWith('/>')) depth++;
      if (depth === 0) {
        closeStart = sm.index;
        closeEnd = sm.index + sm[0].length;
        break;
      }
    }

    if (closeStart === -1) {
      nodes.push({ tag, attrs, inner: html.slice(openEnd), raw: html.slice(i) });
      break;
    }

    nodes.push({
      tag,
      attrs,
      inner: html.slice(openEnd, closeStart),
      raw: html.slice(i, closeEnd)
    });
    i = closeEnd;
  }

  return nodes;
}

function htmlToInlineMd(html, currentSlug, anchorMap) {
  let out = String(html);
  out = replaceMaterialIcons(out);
  out = out.replace(/<a\b[^>]*class="[^"]*\banchor\b[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '');
  out = out.replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, c) => '`' + decodeEntities(c.replace(/<[^>]+>/g, '')) + '`');
  out = out.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (_, attrs, label) => {
    const hrefMatch = attrs.match(/href="([^"]+)"/i);
    const href = hrefMatch ? resolveHref(hrefMatch[1], currentSlug, anchorMap) : '#';
    const cleanLabel = htmlToInlineMd(label, currentSlug, anchorMap);
    return `[${cleanLabel}](${href})`;
  });
  out = out.replace(/<strong\b[^>]*>([\s\S]*?)<\/strong>/gi, (_, inner) => {
    return `**${htmlToInlineMd(inner, currentSlug, anchorMap)}**`;
  });
  out = out.replace(/<b\b[^>]*>([\s\S]*?)<\/b>/gi, (_, inner) => {
    return `**${htmlToInlineMd(inner, currentSlug, anchorMap)}**`;
  });
  out = out.replace(/<em\b[^>]*>([\s\S]*?)<\/em>/gi, (_, inner) => {
    return `*${htmlToInlineMd(inner, currentSlug, anchorMap)}*`;
  });
  out = out.replace(/\s+/g, ' ').trim();
  out = decodeEntities(out);
  return out;
}

function convertCodeBlock(node) {
  const langMatch = node.inner.match(/<span\b[^>]*class="[^"]*\bcode-block-lang\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
  const rawLabel = langMatch
    ? decodeEntities(langMatch[1].replace(/<span\b[^>]*class="[^"]*\bmaterial-symbols-outlined\b[^"]*"[^>]*>[\s\S]*?<\/span>/gi, '').replace(/<[^>]+>/g, '').trim())
    : 'text';
  const preMatch = node.inner.match(/<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/i);
  const codeRaw = preMatch ? decodeEntities(preMatch[1].replace(/<[^>]+>/g, '')) : '';

  const lower = rawLabel.toLowerCase();
  let lang = 'text';
  if (lower.includes('powershell')) lang = 'powershell';
  else if (lower.includes('json')) lang = 'json';
  else if (lower.includes('.env')) lang = 'env';
  else if (lower.includes('python')) lang = 'python';
  else if (lower.includes('bash') || lower.includes('shell') || lower.includes('stdout') || lower.includes('log')) lang = 'bash';
  else if (lower.includes('browser')) lang = 'text';

  const header = rawLabel && rawLabel.toLowerCase() !== lang
    ? `${lang} title="${rawLabel.replace(/"/g, "'")}"`
    : lang;

  return `\`\`\`${header}\n${codeRaw.replace(/\n$/, '')}\n\`\`\``;
}

function convertMermaid(node) {
  const srcMatch = node.inner.match(/<pre\b[^>]*class="[^"]*\bmermaid-src\b[^"]*"[^>]*>([\s\S]*?)<\/pre>/i);
  const src = srcMatch ? decodeEntities(srcMatch[1]).trim() : '';
  return `\`\`\`mermaid title="System Flow Diagram"\n${src}\n\`\`\``;
}

function convertCallout(node, currentSlug, anchorMap) {
  const kindMatch = node.attrs.match(/class="[^"]*\bcallout\s+(info|warning|success|danger)\b/i);
  const kind = kindMatch ? kindMatch[1] : 'info';
  const iconMatch = node.inner.match(/<span\b[^>]*class="[^"]*\bmaterial-symbols-outlined\b[^"]*"[^>]*>([^<]+)<\/span>/i);
  const iconName = iconMatch ? resolveIconName(iconMatch[1]) : null;
  const bodyMatch = node.inner.match(/<div\b[^>]*class="[^"]*\bcallout-body\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
  const bodyHtml = bodyMatch ? bodyMatch[1] : node.inner;
  const pNodes = splitTopLevelNodes(bodyHtml).filter((n) => n.tag === 'p');
  const content = pNodes.length
    ? pNodes.map((p) => htmlToInlineMd(p.inner, currentSlug, anchorMap)).join('\n\n')
    : htmlToInlineMd(bodyHtml, currentSlug, anchorMap);
  const iconSuffix = iconName ? ` icon=${iconName}` : '';
  return `:::${kind}${iconSuffix}\n${content}\n:::`;
}

function convertTable(node, currentSlug, anchorMap) {
  const rows = [];
  const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let tm;
  while ((tm = trRe.exec(node.inner)) !== null) {
    const cells = [];
    const cellRe = /<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/gi;
    let cm;
    while ((cm = cellRe.exec(tm[1])) !== null) {
      let cell = htmlToInlineMd(cm[2], currentSlug, anchorMap);
      cell = cell.replace(/\|/g, '\\|');
      cells.push(cell);
    }
    if (cells.length) rows.push(cells);
  }
  if (!rows.length) return '';
  const header = rows[0];
  const sep = header.map(() => '---');
  const lines = [
    `| ${header.join(' | ')} |`,
    `| ${sep.join(' | ')} |`,
    ...rows.slice(1).map((r) => `| ${r.join(' | ')} |`)
  ];
  return lines.join('\n');
}

function convertList(node, ordered, currentSlug, anchorMap) {
  if (/<(div|pre|table|ul|ol)\b/i.test(node.inner)) {
    return rewriteHtmlLinks(replaceMaterialIcons(node.raw), currentSlug, anchorMap);
  }
  const items = [];
  const liRe = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
  let lm;
  let idx = 1;
  while ((lm = liRe.exec(node.inner)) !== null) {
    const fixed = lm[1].replace(/<\/strong>(?=[A-Za-z0-9])/gi, '</strong> ');
    const text = htmlToInlineMd(fixed, currentSlug, anchorMap);
    items.push(ordered ? `${idx++}. ${text}` : `- ${text}`);
  }
  return items.join('\n');
}

function convertSection(section, anchorMap) {
  const nodes = splitTopLevelNodes(section.innerHtml);
  const blocks = [];
  let hasMermaid = false;
  let injectedInstall = false;
  let injectedEnv = false;
  let injectedMcp = false;
  let injectedTools = false;

  for (const node of nodes) {
    if (node.tag === 'nav' && /\bpage-breadcrumb\b/.test(node.attrs)) continue;
    if (node.tag === 'div' && /\b(feedback-bar|pager)\b/.test(node.attrs)) continue;

    if (node.tag === 'h1' || node.tag === 'h2' || node.tag === 'h3' || node.tag === 'h4') {
      const level = Number(node.tag[1]);
      const idMatch = node.attrs.match(/id="([^"]+)"/i);
      const isGlossaryLetter = /\bglossary-letter\b/.test(node.attrs);
      const cleanText = htmlToInlineMd(node.inner, section.slug, anchorMap);
      let id = idMatch ? idMatch[1] : '';
      if (!id && isGlossaryLetter) {
        id = `glossary-${cleanText.toLowerCase().replace(/[^a-z0-9]+/g, '')}`;
      }
      const idSuffix = id ? ` {#${id}}` : '';
      blocks.push(`${'#'.repeat(level)} ${cleanText}${idSuffix}`);

      if (section.slug === 'environment' && id === 'env-required' && !injectedEnv) {
        blocks.splice(blocks.length - 1, 0, ENV_BUILDER_WIDGET);
        injectedEnv = true;
      }
      if (section.slug === 'mcp' && id === 'mcp-cli' && !injectedMcp) {
        blocks.splice(blocks.length - 1, 0, MCP_BUILDER_WIDGET);
        injectedMcp = true;
      }
      if (section.slug === 'tools' && id === 'tools-catalog' && !injectedTools) {
        blocks.push(TOOL_EXPLORER_WIDGET);
        injectedTools = true;
      }
      continue;
    }

    if (node.tag === 'hr') {
      blocks.push('---');
      continue;
    }

    if (node.tag === 'p') {
      const text = htmlToInlineMd(node.inner, section.slug, anchorMap);
      if (text) blocks.push(text);
      continue;
    }

    if (node.tag === 'ul' && /\bbullets\b/.test(node.attrs)) {
      blocks.push(convertList(node, false, section.slug, anchorMap));
      continue;
    }

    if (node.tag === 'ol' && /\bsteps\b/.test(node.attrs)) {
      blocks.push(convertList(node, true, section.slug, anchorMap));
      continue;
    }

    if (node.tag === 'div' && /\bcode-block\b/.test(node.attrs)) {
      if (
        (section.slug === 'quick-start' || section.slug === 'installation') &&
        !injectedInstall &&
        node.inner.includes('install.ps1')
      ) {
        blocks.push(INSTALL_TRUST_WIDGET);
        injectedInstall = true;
        continue;
      }
      blocks.push(convertCodeBlock(node));
      continue;
    }

    if (node.tag === 'div' && /\bmermaid-wrapper\b/.test(node.attrs)) {
      hasMermaid = true;
      blocks.push(convertMermaid(node));
      continue;
    }

    if (node.tag === 'div' && /\bcallout\b/.test(node.attrs)) {
      blocks.push(convertCallout(node, section.slug, anchorMap));
      continue;
    }

    if (node.tag === 'div' && /\btable-wrap\b/.test(node.attrs)) {
      const mdTable = convertTable(node, section.slug, anchorMap);
      if (mdTable) blocks.push(mdTable);
      continue;
    }

    const cleanedHtml = rewriteHtmlLinks(replaceMaterialIcons(node.raw), section.slug, anchorMap);
    blocks.push(cleanedHtml);
  }

  return {
    body: blocks.filter(Boolean).join('\n\n').trim(),
    hasMermaid
  };
}

function escapeYaml(val) {
  return `"${String(val).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\s+/g, ' ').trim()}"`;
}

function main() {
  if (!fs.existsSync(LEGACY_HTML_PATH)) {
    console.error('Could not find public/documentation/index.html.');
    process.exit(1);
  }

  const fullHtml = fs.readFileSync(LEGACY_HTML_PATH, 'utf8');
  const sections = extractSections(fullHtml);

  if (sections.length < 10) {
    console.error(`Expected monolithic docs HTML with 29 sections, found ${sections.length}. Aborting to protect docs-src/pages/.`);
    process.exit(1);
  }

  const ldMeta = extractJsonLdMeta(fullHtml);
  const anchorMap = new Map();

  for (const s of sections) {
    anchorMap.set(s.slug, s.slug);
    const idRe = /\bid="([^"]+)"/gi;
    let im;
    while ((im = idRe.exec(s.innerHtml)) !== null) {
      if (!anchorMap.has(im[1])) {
        anchorMap.set(im[1], s.slug);
      }
    }
  }

  fs.mkdirSync(PAGES_DIR, { recursive: true });

  let written = 0;
  for (const s of sections) {
    if (!PAGE_URL_MAP.has(s.slug)) {
      console.warn(`Skipping unknown section "${s.slug}" not listed in docs-src/nav.json.`);
      continue;
    }
    const { body, hasMermaid } = convertSection(s, anchorMap);
    const ld = ldMeta.get(s.slug) || {};
    const ov = META_OVERRIDES[s.slug] || {};

    const title = ov.title || s.title;
    const description = ov.description || ld.description || `${title} documentation for JARVIS OS Agent.`;
    const updated = ov.updated || s.updated || ld.dateModified || nav.site.defaultUpdated;
    const published = ld.datePublished || '2026-11-01';
    const proficiency = ov.proficiency || ld.proficiencyLevel || 'Intermediate';

    const fmLines = [
      '---',
      `title: ${escapeYaml(title)}`,
      `description: ${escapeYaml(description)}`,
      `updated: ${escapeYaml(updated)}`,
      `published: ${escapeYaml(published)}`,
      `proficiency: ${escapeYaml(proficiency)}`
    ];
    if (hasMermaid) fmLines.push('mermaid: true');
    fmLines.push('---', '');

    const outPath = path.join(PAGES_DIR, `${s.slug}.md`);
    fs.writeFileSync(outPath, fmLines.join('\n') + body + '\n', 'utf8');
    written++;
  }

  console.log(`Extracted ${written} markdown files into docs-src/pages/.`);
}

main();