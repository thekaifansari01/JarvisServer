import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'docs-src');
const PAGES_DIR = path.join(SRC_DIR, 'pages');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DOCS_OUT_DIR = path.join(PUBLIC_DIR, 'documentation');

const nav = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'nav.json'), 'utf8'));
const icons = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'icons.json'), 'utf8'));
const template = fs.readFileSync(path.join(SRC_DIR, 'template.html'), 'utf8');

const ALL_PAGES = [];
const PAGE_MAP = new Map();

for (const group of nav.groups) {
  for (const page of group.pages) {
    const entry = {
      ...page,
      groupId: group.id,
      groupLabel: group.label,
      url: page.slug === 'introduction' ? '/documentation' : `/documentation/${page.slug}`, rawMdUrl: `/documentation/${page.slug}.md`
    };
    ALL_PAGES.push(entry);
    PAGE_MAP.set(page.slug, entry);
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripHtml(html) {
  return String(html)
    .replace(/\{\{icon:[a-z0-9_]+\}\}/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/`+/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function renderIcon(name, extraClass = '') {
  const inner = icons[name];
  if (!inner) {
    throw new Error(`Unknown icon "${name}" referenced in docs-src.`);
  }
  const cls = extraClass ? `doc-icon ${extraClass}` : 'doc-icon';
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
}

function replaceIconTokens(str) {
  return str.replace(/\{\{icon:([a-z0-9_]+)\}\}/g, (_, name) => renderIcon(name));
}

function parseFrontmatter(raw, slug) {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    throw new Error(`Missing frontmatter block in docs-src/pages/${slug}.md`);
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    throw new Error(`Unclosed frontmatter block in docs-src/pages/${slug}.md`);
  }
  const fmRaw = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const meta = {};

  for (const line of fmRaw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const colon = trimmed.indexOf(':');
    if (colon === -1) continue;
    const key = trimmed.slice(0, colon).trim();
    let val = trimmed.slice(colon + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    } else if (val === 'true') {
      val = true;
    } else if (val === 'false') {
      val = false;
    }
    meta[key] = val;
  }

  if (!meta.title || !meta.description) {
    throw new Error(`Frontmatter in ${slug}.md must define both "title" and "description".`);
  }
  return { meta, body };
}

function highlightCode(code, lang) {
  const l = (lang || '').toLowerCase();
  const esc = escapeHtml(code);

  if (l === 'json') {
    return esc.replace(
      /(&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;\s*:)|(&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;)|\b(true|false|null)\b|\b(-?\d+(?:\.\d+)?)\b/g,
      (m, key, str, bool, num) => {
        if (key) return `<span class="code-kw">${key}</span>`;
        if (str) return `<span class="code-str">${str}</span>`;
        if (bool) return `<span class="code-fn">${bool}</span>`;
        if (num) return `<span class="code-var">${num}</span>`;
        return m;
      }
    );
  }

  if (l === 'env' || l === '.env') {
    return esc.replace(
      /(^#.*$)\vert{}(^([A-Z][A-Z0-9_]*)=)(.*)$/gm,
      (m, cmt, lhs, key, rhs) => {
        if (cmt) return `<span class="code-cmt">${cmt}</span>`;
        if (lhs) return `<span class="code-kw">${key}</span>=<span class="code-str">${rhs}</span>`;
        return m;
      }
    );
  }

  if (l === 'powershell' || l === 'bash' || l === 'sh' || l === 'shell' || l === 'terminal') {
    return esc.replace(
      /(#[^\n]*)|(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;)|\b(cd|git|python|pip|npm|npx|node|jarvis|Set-ExecutionPolicy|Invoke-RestMethod|Remove-Item|New-NetFirewallRule|Get-Command|Get-Process|Stop-Process|echo|export)\b/g,
      (m, cmt, str, kw) => {
        if (cmt) return `<span class="code-cmt">${cmt}</span>`;
        if (str) return `<span class="code-str">${str}</span>`;
        if (kw) return `<span class="code-kw">${kw}</span>`;
        return m;
      }
    );
  }

  if (l === 'python' || l === 'py') {
    return esc.replace(
      /(#[^\n]*)|(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;)|\b(def|class|return|import|from|as|if|elif|else|for|while|try|except|with|async|await|True|False|None|in|not|and|or)\b/g,
      (m, cmt, str, kw) => {
        if (cmt) return `<span class="code-cmt">${cmt}</span>`;
        if (str) return `<span class="code-str">${str}</span>`;
        if (kw) return `<span class="code-kw">${kw}</span>`;
        return m;
      }
    );
  }

  return esc;
}

function resolveDocHref(href) {
  if (!href) return href;
  if (href.startsWith('#')) {
    const target = href.slice(1);
    if (PAGE_MAP.has(target)) {
      return PAGE_MAP.get(target).url;
    }
  }
  return href;
}

function parseInline(text) {
  const placeholders = [];
  const stash = (html) => {
    const id = `\u0000P${placeholders.length}\u0000`;
    placeholders.push(html);
    return id;
  };

  let out = String(text);

  out = out.replace(/`([^`]+)`/g, (_, code) => stash(`<code>${escapeHtml(code)}</code>`));

  out = out.replace(/<([a-z][a-z0-9-]*)(\s[^>]*)?>[\s\S]*?<\/\1>|<([a-z][a-z0-9-]*)(\s[^>]*)?\/?>/gi, (m) => stash(m));

  out = out.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    return stash(`<img src="${escapeHtml(src.trim())}" alt="${escapeHtml(alt)}" loading="lazy" />`); });  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, rawHref) => { const href = resolveDocHref(rawHref.trim()); const isExt = /^https?:\/\//i.test(href); const attrs = isExt ? ` href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"` : ` href="${escapeHtml(href)}"`;
    return stash(`<a${attrs}>${parseInline(label)}</a>`);
  });

  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  while (/\u0000P\d+\u0000/.test(out)) {
    out = out.replace(/\u0000P(\d+)\u0000/g, (_, idx) => placeholders[Number(idx)]);
  }
  return out;
}

function splitTableRow(line) {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells = [];
  let current = '';
  let inCode = false;
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === '\\' && trimmed[i + 1] === '|') {
      current += '|';
      i++;
      continue;
    }
    if (ch === '`') {
      inCode = !inCode;
      current += ch;
      continue;
    }
    if (ch === '|' && !inCode) {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function parseCodeFenceHeader(info) {
  const trimmed = info.trim();
  const titleMatch = trimmed.match(/title="([^"]+)"/);
  const label = titleMatch ? titleMatch[1] : '';
  const lang = trimmed.replace(/title="[^"]+"/, '').trim().split(/\s+/)[0] || 'text';
  return { lang, label };
}

function iconForLang(lang, label) {
  const probe = `${lang} ${label}`.toLowerCase();
  if (probe.includes('browser')) return 'language';
  if (probe.includes('json') || probe.includes('.env') || probe.includes('yaml')) return 'description';
  return 'terminal';
}

function compileMarkdown(md, currentSlug) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  const toc = [];
  const usedIds = new Set();
  const searchBlocks = [];
  let i = 0;

  const uniqueId = (base) => {
    let candidate = base || 'section';
    let n = 2;
    while (usedIds.has(candidate)) {
      candidate = `${base}-${n++}`;
    }
    usedIds.add(candidate);
    return candidate;
  };

  let currentAnchor = currentSlug;
  let leadEmitted = false;

  const isHtmlBlockStart = (line) => {
    return /^<(div|figure|details|section|table|ul|ol|blockquote|nav|form|aside|header|footer|pre|svg)(\s|>|$)/i.test(line.trim());
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const { lang, label } = parseCodeFenceHeader(trimmed.slice(3));
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const codeStr = codeLines.join('\n');

      if (lang.toLowerCase() === 'mermaid') {
        html.push(
          `<div class="mermaid-wrapper">` +
          `<div class="mermaid-toolbar">` +
          `<span class="mermaid-label">${renderIcon('account_tree')}${escapeHtml(label || 'System Flow Diagram')}</span>` +
          `<button type="button" class="mermaid-btn" data-mermaid-copy>${renderIcon('content_copy')}Copy source</button>` +
          `<button type="button" class="mermaid-btn" data-mermaid-fullscreen>${renderIcon('fullscreen')}Fullscreen</button>` +
          `</div>` +
          `<pre class="mermaid-src">${escapeHtml(codeStr)}</pre>` +
          `<div class="mermaid-diagram"></div>` +
          `<div class="mermaid-fallback"><pre><code>${escapeHtml(codeStr)}</code></pre></div>` +
          `</div>`
        );
        searchBlocks.push({ type: 'paragraph', anchor: currentAnchor, text: `Diagram ${label || 'Architecture flow'}` });
      } else {
        const displayLang = label || lang;
        const langIcon = iconForLang(lang, label);
        const highlighted = highlightCode(codeStr, lang);
        html.push(
          `<div class="code-block">` +
          `<div class="code-block-header">` +
          `<span class="code-block-lang">${renderIcon(langIcon)}${escapeHtml(displayLang)}</span>` +
          `<button type="button" class="code-copy" data-copy-target>Copy</button>` +
          `</div>` +
          `<pre><code>${highlighted}</code></pre>` +
          `</div>`
        );
        for (const cl of codeLines) {
          const ct = cl.trim();
          if (ct.length >= 6 && ct.length <= 180 && !ct.startsWith('#')) {
            searchBlocks.push({ type: 'code', anchor: currentAnchor, text: ct });
          }
        }
      }
      continue;
    }

    if (/^:::(info|warning|success|danger)(?:\s+icon=([a-z0-9_]+))?\s*$/.test(trimmed)) {
      const m = trimmed.match(/^:::(info|warning|success|danger)(?:\s+icon=([a-z0-9_]+))?\s*$/);
      const kind = m[1];
      const defaultIcons = { info: 'info', warning: 'warning', success: 'check_circle', danger: 'security' };
      const iconName = m[2] || defaultIcons[kind];
      const innerLines = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        innerLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const paras = innerLines.join('\n').trim().split(/\n\s*\n/).map((p) => `<p>${parseInline(p.replace(/\n/g, ' ').trim())}</p>`).join('');
      html.push(
        `<div class="callout ${kind}">` +
        `${renderIcon(iconName)}` +
        `<div class="callout-body">${paras}</div>` +
        `</div>`
      );
      const plain = stripHtml(paras);
      if (plain.length >= 16) {
        searchBlocks.push({ type: 'paragraph', anchor: currentAnchor, text: plain.slice(0, 220) });
      }
      continue;
    }

    if (isHtmlBlockStart(trimmed)) {
      const tagMatch = trimmed.match(/^<([a-z][a-z0-9-]*)/i);
      const tagName = tagMatch[1].toLowerCase();
      const openRe = new RegExp(`<${tagName}(\\s|>|$)`, 'gi');
      const closeRe = new RegExp(`</${tagName}>`, 'gi');
      const blockLines = [];
      let depth = 0;

      while (i < lines.length) {
        const cur = lines[i];
        blockLines.push(cur);
        const opens = (cur.match(openRe) || []).length;
        const closes = (cur.match(closeRe) || []).length;
        depth += opens - closes;
        i++;
        if (depth <= 0) break;
      }

      const rawBlock = blockLines.join('\n');
      html.push(rawBlock);
      const plain = stripHtml(rawBlock);
      if (plain.length >= 20) {
        searchBlocks.push({ type: 'paragraph', anchor: currentAnchor, text: plain.slice(0, 260) });
      }
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+?)(?:\s+\{#([a-z0-9_-]+)\})?\s*$/i);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const rawText = headingMatch[2].trim();
      const id = uniqueId(headingMatch[3] || slugify(rawText));
      const cleanLabel = stripHtml(parseInline(rawText));
      currentAnchor = id;

      if (level === 1) {
        html.push(`<h1 id="${id}">${parseInline(rawText)}</h1>`);
      } else if (level === 2 || level === 3) {
        html.push(`<h${level} id="${id}">${parseInline(rawText)}<a href="#${id}" class="anchor" aria-label="Copy link to ${escapeHtml(cleanLabel)}">${renderIcon('link')}</a></h${level}>`);
        toc.push({ level, id, text: cleanLabel });
      } else {
        html.push(`<h4 id="${id}">${parseInline(rawText)}</h4>`);
      }

      searchBlocks.push({ type: 'heading', anchor: id, text: cleanLabel });
      i++;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      html.push('<hr />');
      i++;
      continue;
    }

    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      /^\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
    ) {
      const headers = splitTableRow(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${parseInline(h)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${parseInline(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
      html.push(`<div class="table-wrap"><table class="data-table">${thead}${tbody}</table></div>`);
      for (const r of rows) {
        const rowText = stripHtml(r.map((c) => parseInline(c)).join(' — '));
        if (rowText.length >= 6) {
          searchBlocks.push({ type: 'table', anchor: currentAnchor, text: rowText.slice(0, 220) });
        }
      }
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        let itemText = lines[i].trim().replace(/^[-*]\s+/, '');
        i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^[-*]\s+/.test(lines[i].trim())) {
          itemText += ' ' + lines[i].trim();
          i++;
        }
        items.push(`<li>${parseInline(itemText)}</li>`);
      }
      html.push(`<ul class="bullets">${items.join('')}</ul>`);
      const listPlain = stripHtml(items.join(' '));
      if (listPlain.length >= 20) {
        searchBlocks.push({ type: 'paragraph', anchor: currentAnchor, text: listPlain.slice(0, 240) });
      }
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        let itemText = lines[i].trim().replace(/^\d+\.\s+/, '');
        i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\d+\.\s+/.test(lines[i].trim())) {
          itemText += ' ' + lines[i].trim();
          i++;
        }
        items.push(`<li>${parseInline(itemText)}</li>`);
      }
      html.push(`<ol class="steps">${items.join('')}</ol>`);
      const listPlain = stripHtml(items.join(' '));
      if (listPlain.length >= 20) {
        searchBlocks.push({ type: 'paragraph', anchor: currentAnchor, text: listPlain.slice(0, 240) });
      }
      continue;
    }

    if (trimmed.startsWith('> ')) {
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      html.push(`<blockquote><p>${parseInline(qLines.join(' '))}</p></blockquote>`);
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith(':::') &&
      !lines[i].trim().startsWith('> ') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^---+$/.test(lines[i].trim()) &&
      !isHtmlBlockStart(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    const paraText = paraLines.join(' ');
    const isLead = !leadEmitted && html.length > 0 && /^<h1\b/.test(html[html.length - 1]);
    if (isLead) leadEmitted = true;
    html.push(isLead ? `<p class="lead">${parseInline(paraText)}</p>` : `<p>${parseInline(paraText)}</p>`);
    const plain = stripHtml(parseInline(paraText));
    if (plain.length >= 20) {
      searchBlocks.push({ type: 'paragraph', anchor: currentAnchor, text: plain.slice(0, 260) });
    }
  }

  return {
    html: html.join('\n'),
    toc,
    searchBlocks
  };
}

function toCleanMarkdown(meta, body, pageUrl) {
  let out = body.replace(/\r\n/g, '\n');
  out = out.replace(/^(#{1,4}\s+.+?)\s+\{#[a-z0-9_-]+\}\s*$/gim, '$1');
  out = out.replace(/\{\{icon:[a-z0-9_]+\}\}/g, '');
  out = out.replace(/^:::(info|warning|success|danger)(?:\s+icon=[a-z0-9_]+)?\n([\s\S]*?)\n:::$/gm, (_, kind, inner) => {
    const tag = kind.toUpperCase();
    const quoted = inner.trim().split('\n').map((l) => `> ${l}`).join('\n');
    return `> [!${tag}]\n${quoted}`;
  });
  out = out.replace(/```([a-z0-9_-]+)\s+title="[^"]+"/gi, '```$1');
  const header = `> Source: ${nav.site.baseUrl}${pageUrl}\n> Updated: ${meta.updated || nav.site.defaultUpdated}\n\n`;
  return `${header}${out.trim()}\n`;
}

function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function estimateReadTime(html) {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 200));
  return `~${mins} min read`;
}

function buildSidebarHtml(activeSlug) {
  return nav.groups.map((group) => {
    const items = group.pages.map((p) => {
      const url = p.slug === 'introduction' ? '/documentation' : `/documentation/${p.slug}`;
      const active = p.slug === activeSlug ? ' class="active" aria-current="page"' : '';
      return `      <li><a href="${url}" data-page="${p.slug}"${active}>${renderIcon(p.icon)}${escapeHtml(p.navTitle)}</a></li>`;
    }).join('\n');
    return (
      `  <div class="sidebar-group" data-group="${group.id}">\n` +
      `    <button type="button" class="sidebar-group-label" aria-expanded="true">\n` +
      `      <span>${escapeHtml(group.label)}</span>\n` +
      `      ${renderIcon('expand_more')}\n` +
      `    </button>\n` +
      `    <ul class="sidebar-list">\n${items}\n    </ul>\n` +
      `  </div>`
    );
  }).join('\n');
}

function buildPagerHtml(index) {
  const prev = index > 0 ? ALL_PAGES[index - 1] : null;
  const next = index < ALL_PAGES.length - 1 ? ALL_PAGES[index + 1] : null;

  const prevHtml = prev
    ? `          <a href="${prev.url}" class="pager-link"><span class="pager-label">Previous</span><span class="pager-title">${renderIcon('arrow_back')}${escapeHtml(prev.navTitle)}</span></a>`
    : `          <span class="pager-link empty" aria-hidden="true"></span>`;

  const nextHtml = next
    ? `          <a href="${next.url}" class="pager-link next"><span class="pager-label">Next</span><span class="pager-title">${escapeHtml(next.navTitle)}${renderIcon('arrow_forward')}</span></a>`
    : `          <a href="${nav.site.issuesUrl}" class="pager-link next" target="_blank" rel="noopener noreferrer"><span class="pager-label">Need more help?</span><span class="pager-title">Open an issue${renderIcon('arrow_forward')}</span></a>`;

  return `${prevHtml}\n${nextHtml}`;
}

function buildTocHtml(tocItems) {
  return tocItems.map((item) => {
    const cls = item.level === 3 ? ' class="toc-h3"' : '';
    return `      <li><a href="#${item.id}" data-id="${item.id}"${cls}>${escapeHtml(item.text)}</a></li>`;
  }).join('\n');
}

function buildTocSheetHtml(tocItems) {
  return tocItems.map((item) => {
    const cls = item.level === 3 ? ' class="toc-h3"' : '';
    return `    <a href="#${item.id}" data-id="${item.id}"${cls}>${escapeHtml(item.text)}</a>`;
  }).join('\n');
}

function extractFaqEntities(html) {
  const entities = [];
  const re = /<details[^>]*class="[^"]*faq[^"]*"[^>]*>[\s\S]*?<summary>([\s\S]*?)<\/summary>[\s\S]*?<div[^>]*class="[^"]*faq-body[^"]*"[^>]*>([\s\S]*?)<\/div>[\s\S]*?<\/details>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const q = stripHtml(m[1]).replace(/\s*\+\s*$/, '').trim();
    const a = stripHtml(m[2]);
    if (q && a) {
      entities.push({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a }
      });
    }
  }
  return entities;
}

function extractGlossaryTerms(html) {
  const terms = [];
  const re = /<tr>\s*<td>(?:<strong>)?([\s\S]*?)(?:<\/strong>)?<\/td>\s*<td>([\s\S]*?)<\/td>\s*<\/tr>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const name = stripHtml(m[1]);
    const desc = stripHtml(m[2]);
    if (name && desc) {
      terms.push({ '@type': 'DefinedTerm', name, description: desc });
    }
  }
  return terms;
}

function buildJsonLd(page, meta, compiledHtml, updatedIso) {
  const canonical = `${nav.site.baseUrl}${page.url}`;
  const graph = [];

  if (page.slug === 'introduction') {
    graph.push(
      {
        '@type': 'Organization',
        '@id': `${nav.site.baseUrl}/#organization`,
        name: nav.site.name,
        alternateName: nav.site.shortName,
        url: `${nav.site.baseUrl}/`,
        logo: { '@type': 'ImageObject', url: nav.site.ogImage, width: 1200, height: 630 },
        founder: {
          '@type': 'Person',
          name: nav.site.author,
          url: nav.site.authorUrl
        }
      },
      {
        '@type': 'WebSite',
        '@id': `${nav.site.baseUrl}/#website`,
        url: `${nav.site.baseUrl}/`,
        name: nav.site.name,
        inLanguage: 'en-US',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${nav.site.baseUrl}/documentation?q={search_term_string}`
          },
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${nav.site.baseUrl}/#software`,
        name: nav.site.name,
        applicationCategory: 'DeveloperApplication',
        applicationSubCategory: 'AI Operating System',
        operatingSystem: 'Windows 10, Windows 11',
        softwareVersion: nav.site.softwareVersion,
        url: `${nav.site.baseUrl}/`,
        downloadUrl: nav.site.repoUrl,
        license: '[https://www.gnu.org/licenses/gpl-3.0.html](https://www.gnu.org/licenses/gpl-3.0.html)',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: '[https://schema.org/InStock](https://schema.org/InStock)' }
      }
    );
  }

  const breadcrumbs = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${nav.site.baseUrl}/` },
    { '@type': 'ListItem', position: 2, name: 'Documentation', item: `${nav.site.baseUrl}/documentation` }
  ];
  if (page.slug !== 'introduction') {
    breadcrumbs.push({ '@type': 'ListItem', position: 3, name: meta.title, item: canonical });
  }
  graph.push({ '@type': 'BreadcrumbList', itemListElement: breadcrumbs });

  graph.push({
    '@type': 'TechArticle',
    headline: meta.title,
    description: meta.description,
    articleSection: page.groupLabel,
    url: canonical,
    datePublished: meta.published || '2026-11-01',
    dateModified: updatedIso,
    proficiencyLevel: meta.proficiency || 'Intermediate',
    inLanguage: 'en-US',
    isAccessibleForFree: true,
    author: { '@type': 'Person', name: nav.site.author, url: nav.site.authorUrl }
  });

  if (page.slug === 'faq') {
    const faqs = extractFaqEntities(compiledHtml);
    if (faqs.length) {
      graph.push({ '@type': 'FAQPage', mainEntity: faqs });
    }
  }

  if (page.slug === 'glossary') {
    const terms = extractGlossaryTerms(compiledHtml);
    if (terms.length) {
      graph.push({ '@type': 'DefinedTermSet', name: 'JARVIS Glossary', hasDefinedTerm: terms });
    }
  }

  return JSON.stringify({ '@context': '[https://schema.org](https://schema.org)', '@graph': graph });
}

function buildSitemap(pageResults) {
  const urls = [];
  for (const r of nav.staticRoutes) {
    urls.push({
      loc: `${nav.site.baseUrl}${r.path}`,
      lastmod: r.lastmod,
      changefreq: r.changefreq,
      priority: r.priority
    });
  }
  for (const p of pageResults) {
    urls.push({
      loc: `${nav.site.baseUrl}${p.url}`,
      lastmod: p.updated,
      changefreq: p.changefreq,
      priority: p.priority
    });
  }

  const entries = urls.map((u) => (
    `  <url>\n` +
    `    <loc>${escapeXml(u.loc)}</loc>\n` +
    `    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n` +
    `    <changefreq>${escapeXml(u.changefreq)}</changefreq>\n` +
    `    <priority>${escapeXml(u.priority)}</priority>\n` +
    `  </url>`
  )).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

function buildLlmsTxt(pageResults) {
  const lines = [
    `# ${nav.site.name} (${nav.site.version})`,
    '',
    '> Open-source autonomous AI operating system for Windows (GPLv3). Four isolated PyQt5 desktop overlays, dual-brain semantic routing, live mid-execution correction, ask_user clarification, ZMQ-enforced HITL gates, privacy-first Proactive Engine, 5-tier local memory with hybrid RAG, Android Termux bridge, and 18,000+ hot-reload MCP tools.',
    '',
    `- Website: ${nav.site.baseUrl}/`,
    `- Full Docs (single file): ${nav.site.baseUrl}/llms-full.txt`,
    `- Repository: ${nav.site.repoUrl}`,
    ''
  ];

  for (const group of nav.groups) {
    lines.push(`## ${group.label}`);
    for (const gp of group.pages) {
      const built = pageResults.find((p) => p.slug === gp.slug);
      if (!built) continue;
      lines.push(`- [${built.title}](${nav.site.baseUrl}${built.rawMdUrl}): ${built.description}`);
    }
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}

function cleanStaleOutputs() {
  if (!fs.existsSync(DOCS_OUT_DIR)) {
    fs.mkdirSync(DOCS_OUT_DIR, { recursive: true });
    return;
  }
  const keepDirs = new Set(['css', 'js', ...ALL_PAGES.filter((p) => p.slug !== 'introduction').map((p) => p.slug)]);
  const keepMd = new Set(ALL_PAGES.map((p) => `${p.slug}.md`));

  for (const entry of fs.readdirSync(DOCS_OUT_DIR, { withFileTypes: true })) {
    const full = path.join(DOCS_OUT_DIR, entry.name);
    if (entry.isDirectory() && !keepDirs.has(entry.name)) {
      fs.rmSync(full, { recursive: true, force: true });
    } else if (entry.isFile() && entry.name.endsWith('.md') && !keepMd.has(entry.name)) {
      fs.unlinkSync(full);
    }
  }
}

function build() {
  const missing = [];
  for (const p of ALL_PAGES) {
    const filePath = path.join(PAGES_DIR, `${p.slug}.md`);
    if (!fs.existsSync(filePath)) missing.push(`docs-src/pages/${p.slug}.md`);
  }
  if (missing.length) {
    console.error(`Missing ${missing.length} markdown source files:\n- ${missing.join('\n- ')}`);
    process.exit(1);
  }

  cleanStaleOutputs();

  const searchIndex = [];
  const pageResults = [];
  const llmsFullParts = [
    `# ${nav.site.name} — Complete Documentation (${nav.site.version})`,
    `Source: ${nav.site.baseUrl}/documentation`,
    ''
  ];

  for (let idx = 0; idx < ALL_PAGES.length; idx++) {
    const page = ALL_PAGES[idx];
    const mdPath = path.join(PAGES_DIR, `${page.slug}.md`);
    const rawFile = fs.readFileSync(mdPath, 'utf8');
    const { meta, body } = parseFrontmatter(rawFile, page.slug);
    const updatedIso = meta.updated || nav.site.defaultUpdated;
    const compiled = compileMarkdown(body, page.slug);
    const cleanMd = toCleanMarkdown(meta, body, page.url);
    const fullTitle = page.slug === 'introduction'
      ? `Documentation — ${nav.site.name}`
      : `${meta.title} — ${nav.site.name} Docs`;
    const canonical = `${nav.site.baseUrl}${page.url}`;
    const prevUrl = idx > 0 ? ALL_PAGES[idx - 1].url : '';
    const nextUrl = idx < ALL_PAGES.length - 1 ? ALL_PAGES[idx + 1].url : '';
    const extraHead = meta.mermaid
      ? '<script src="[https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js](https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js)" defer></script>'
      : '';
    const editUrl = `${nav.site.editBaseUrl}/${page.slug}.md`;
    const issueUrl = `${nav.site.issuesUrl}/new?title=${encodeURIComponent(`Docs (${page.slug}): `)}`;
    const jsonLd = buildJsonLd(page, meta, compiled.html, updatedIso);

    const replacements = {
      '{{TITLE}}': escapeHtml(fullTitle),
      '{{DESCRIPTION}}': escapeHtml(meta.description),
      '{{KEYWORDS}}': escapeHtml(meta.keywords || `JARVIS OS Agent, ${meta.title}, Windows AI agent, documentation`),
      '{{CANONICAL}}': escapeHtml(canonical),
      '{{OG_IMAGE}}': escapeHtml(meta.ogImage || nav.site.ogImage),
      '{{EXTRA_HEAD}}': extraHead,
      '{{PAGE_ID}}': page.slug,
      '{{BRAND_STATE}}': meta.brandState || page.brandState || 'idle',
      '{{PREV_URL}}': escapeHtml(prevUrl),
      '{{NEXT_URL}}': escapeHtml(nextUrl),
      '{{VERSION}}': escapeHtml(nav.site.version),
      '{{REPO_URL}}': escapeHtml(nav.site.repoUrl),
      '{{SIDEBAR_HTML}}': buildSidebarHtml(page.slug),
      '{{GROUP_LABEL}}': escapeHtml(page.groupLabel),
      '{{PAGE_TITLE}}': escapeHtml(meta.title),
      '{{UPDATED_FORMATTED}}': escapeHtml(formatDate(updatedIso)),
      '{{READ_TIME}}': escapeHtml(estimateReadTime(compiled.html)),
      '{{RAW_MD_URL}}': escapeHtml(page.rawMdUrl),
      '{{CONTENT_HTML}}': compiled.html,
      '{{PAGER_HTML}}': buildPagerHtml(idx),
      '{{TOC_HTML}}': buildTocHtml(compiled.toc),
      '{{TOC_SHEET_HTML}}': buildTocSheetHtml(compiled.toc),
      '{{EDIT_URL}}': escapeHtml(editUrl),
      '{{ISSUE_URL}}': escapeHtml(issueUrl)
    };

    let finalHtml = template;
    for (const [token, value] of Object.entries(replacements)) {
      finalHtml = finalHtml.split(token).join(value);
    }
    finalHtml = replaceIconTokens(finalHtml);
    finalHtml = finalHtml.split('{{JSON_LD}}').join(jsonLd.replace(/<\/script/gi, '<\\/script'));

    const outHtmlPath = page.slug === 'introduction'
      ? path.join(DOCS_OUT_DIR, 'index.html')
      : path.join(DOCS_OUT_DIR, page.slug, 'index.html');

    fs.mkdirSync(path.dirname(outHtmlPath), { recursive: true });
    fs.writeFileSync(outHtmlPath, finalHtml, 'utf8');
    fs.writeFileSync(path.join(DOCS_OUT_DIR, `${page.slug}.md`), cleanMd, 'utf8');

    searchIndex.push({
      slug: page.slug,
      title: meta.title,
      group: page.groupId,
      groupLabel: page.groupLabel,
      url: page.url,
      description: meta.description,
      blocks: compiled.searchBlocks
    });

    pageResults.push({
      slug: page.slug,
      title: meta.title,
      description: meta.description,
      url: page.url,
      rawMdUrl: page.rawMdUrl,
      updated: updatedIso,
      changefreq: page.changefreq,
      priority: page.priority
    });

    llmsFullParts.push(`\n---\n\n${cleanMd}`);
  }

  fs.writeFileSync(path.join(DOCS_OUT_DIR, 'search-index.json'), JSON.stringify(searchIndex), 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), buildLlmsTxt(pageResults), 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'llms-full.txt'), llmsFullParts.join('\n').trim() + '\n', 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), buildSitemap(pageResults), 'utf8');

  const gVerifySrc = path.join(ROOT, 'google6831778c190e4906.html');
  if (fs.existsSync(gVerifySrc)) {
    fs.copyFileSync(gVerifySrc, path.join(PUBLIC_DIR, 'google6831778c190e4906.html'));
  }

  console.log(`Built ${pageResults.length} doc pages, ${pageResults.length} raw .md files, search-index.json, llms.txt, llms-full.txt, and sitemap.xml.`);
}

build();