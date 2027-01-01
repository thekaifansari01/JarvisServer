(function () {
  'use strict';

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var scrollBehavior = reduced ? 'auto' : 'smooth';
  var bodyData = document.body ? document.body.dataset : {};
  var currentPage = bodyData.page || 'introduction';
  var baseBrandState = bodyData.brandState || 'idle';
  var isPrinting = false;
  var toastTimer = null;
  var searchData = null;
  var searchLoading = null;
  var searchCategory = 'all';
  var searchResultsList = [];
  var searchFocus = -1;
  var releaseTocFocus = null;
  var mermaidSeq = 0;
  var mermaidChain = Promise.resolve();

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments;
      var ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, ms);
    };
  }

  function showToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    var textEl = toast.querySelector('.toast-text');
    if (textEl) textEl.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.setAttribute('readonly', '');
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error('copy failed'));
      } catch (err) {
        reject(err);
      }
    });
  }

  function trapFocus(container, onEscape) {
    var selector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    var prev = document.activeElement;
    var released = false;

    function onKey(e) {
      if (e.key === 'Escape') {
        if (onEscape) onEscape();
        return;
      }
      if (e.key !== 'Tab') return;
      var list = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (el) {
        return !el.disabled && el.offsetParent !== null;
      });
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKey);
    return function release() {
      if (released) return;
      released = true;
      document.removeEventListener('keydown', onKey);
      if (prev && typeof prev.focus === 'function') {
        try { prev.focus(); } catch (e) {}
      }
    };
  }

  function openAncestorDetails(el) {
    var cur = el;
    while (cur && cur !== document.body) {
      if (cur.tagName === 'DETAILS' && !cur.open) {
        cur.open = true;
      }
      cur = cur.parentElement;
    }
  }

  function scrollToAnchor(id) {
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    openAncestorDetails(target);
    var navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 60;
    var top = target.getBoundingClientRect().top + window.scrollY - navH - 22;
    window.scrollTo({ top: Math.max(0, top), behavior: scrollBehavior });
  }

  function initTheme() {
    var btn = document.getElementById('themeToggle');
    var root = document.documentElement;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!btn) return;

    function apply(theme, rerenderDiagrams) {
      root.dataset.jarvisTheme = theme;
      if (meta) meta.setAttribute('content', theme === 'light' ? '#fafaf8' : '#05050a');
      try { localStorage.setItem('jarvis-theme', theme); } catch (e) {}
      if (rerenderDiagrams) renderAllMermaid();
    }

    apply(root.dataset.jarvisTheme || 'dark', false);

    btn.addEventListener('click', function () {
      var next = root.dataset.jarvisTheme === 'light' ? 'dark' : 'light';
      apply(next, true);
    });
  }

  function initSidebar() {
    var toggle = document.getElementById('sidebarToggle');
    var sidebar = document.getElementById('sidebar');
    var backdrop = document.getElementById('sidebarBackdrop');
    if (!sidebar) return;

    function setOpen(open) {
      sidebar.classList.toggle('open', open);
      if (backdrop) backdrop.classList.toggle('open', open);
      if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    }

    if (toggle) {
      toggle.addEventListener('click', function () {
        setOpen(!sidebar.classList.contains('open'));
      });
    }
    if (backdrop) backdrop.addEventListener('click', function () { setOpen(false); });

    document.querySelectorAll('.sidebar-group').forEach(function (group) {
      var label = group.querySelector('.sidebar-group-label');
      if (!label) return;
      var key = 'jarvis-docs-group-' + group.dataset.group;
      var hasActive = Boolean(group.querySelector('a.active'));
      if (!hasActive) {
        try {
          if (localStorage.getItem(key) === 'closed') {
            group.classList.add('collapsed');
            label.setAttribute('aria-expanded', 'false');
          }
        } catch (e) {}
      }
      label.addEventListener('click', function () {
        var collapsed = group.classList.toggle('collapsed');
        label.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        try { localStorage.setItem(key, collapsed ? 'closed' : 'open'); } catch (e) {}
      });
    });

    var activeLink = sidebar.querySelector('a.active');
    if (activeLink && typeof activeLink.scrollIntoView === 'function') {
      requestAnimationFrame(function () {
        activeLink.scrollIntoView({ block: 'nearest' });
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidebar.classList.contains('open')) setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && sidebar.classList.contains('open')) setOpen(false);
    });
  }

  function initScrollAndToc() {
    var progress = document.getElementById('scrollProgress');
    var backTop = document.getElementById('backTop');
    var tocBackTop = document.getElementById('tocBackTop');
    var raf = null;

    function onScroll() {
      var y = window.scrollY;
      if (progress) {
        var total = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (total > 0 ? (y / total) * 100 : 0) + '%';
      }
      if (backTop) backTop.classList.toggle('visible', y > 400);
      raf = null;
    }

    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(onScroll);
    }, { passive: true });
    onScroll();

    if (backTop) {
      backTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: scrollBehavior });
      });
    }
    if (tocBackTop) {
      tocBackTop.addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: scrollBehavior });
      });
    }

    var tocLinks = Array.prototype.slice.call(document.querySelectorAll('#tocList a[data-id]'));
    var sheetLinks = Array.prototype.slice.call(document.querySelectorAll('#tocSheetList a[data-id]'));
    var headings = tocLinks.map(function (a) { return document.getElementById(a.dataset.id); }).filter(Boolean);

    if (headings.length && typeof IntersectionObserver !== 'undefined') {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          tocLinks.forEach(function (a) { a.classList.toggle('active', a.dataset.id === id); });
          sheetLinks.forEach(function (a) { a.classList.toggle('active', a.dataset.id === id); });
        });
      }, { rootMargin: '-25% 0px -68% 0px' });
      headings.forEach(function (h) { io.observe(h); });
    }

    var fab = document.getElementById('tocFab');
    var sheet = document.getElementById('tocSheet');
    var closeBtn = sheet ? sheet.querySelector('.toc-sheet-close') : null;

    function closeSheet() {
      if (sheet) sheet.classList.remove('open');
      if (releaseTocFocus) {
        releaseTocFocus();
        releaseTocFocus = null;
      }
    }

    if (fab && sheet) {
      fab.addEventListener('click', function () {
        sheet.classList.add('open');
        if (releaseTocFocus) releaseTocFocus();
        releaseTocFocus = trapFocus(sheet, closeSheet);
      });
      if (closeBtn) closeBtn.addEventListener('click', closeSheet);
      sheetLinks.forEach(function (a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var id = a.dataset.id;
          closeSheet();
          setTimeout(function () {
            scrollToAnchor(id);
            try { history.replaceState(null, '', '#' + id); } catch (err) {}
          }, 180);
        });
      });
      document.addEventListener('click', function (e) {
        if (!sheet.classList.contains('open')) return;
        if (e.target.closest('#tocFab') || sheet.contains(e.target)) return;
        closeSheet();
      });
    }
  }

  function initAnchorLinks() {
    document.addEventListener('click', function (e) {
      var anchor = e.target.closest('a.anchor');
      if (anchor) {
        e.preventDefault();
        var heading = anchor.closest('h2, h3');
        if (!heading || !heading.id) return;
        var url = window.location.origin + window.location.pathname + '#' + heading.id;
        copyToClipboard(url).then(function () {
          showToast('Section link copied');
        }).catch(function () {});
        try { history.replaceState(null, '', '#' + heading.id); } catch (err) {}
        scrollToAnchor(heading.id);
        return;
      }

      var link = e.target.closest('a[href^="#"]');
      if (!link || link.id === 'tocBackTop') return;
      var href = link.getAttribute('href');
      if (!href || href === '#') return;
      var id = href.slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      scrollToAnchor(id);
      try { history.pushState(null, '', '#' + id); } catch (err) {}
    });

    if (window.location.hash) {
      var initialId = window.location.hash.slice(1);
      requestAnimationFrame(function () { scrollToAnchor(initialId); });
    }
    window.addEventListener('hashchange', function () {
      var nextId = window.location.hash ? window.location.hash.slice(1) : '';
      if (nextId) scrollToAnchor(nextId);
    });
  }

  function initCopyPage() {
    var btn = document.getElementById('copyPageBtn');
    if (!btn) return;
    var rawUrl = btn.dataset.rawMd || bodyData.rawMd;
    var label = btn.querySelector('.copy-page-label');

    btn.addEventListener('click', function () {
      if (!rawUrl) return;
      fetch(rawUrl)
        .then(function (r) {
          if (!r.ok) throw new Error('fetch failed');
          return r.text();
        })
        .then(function (md) { return copyToClipboard(md); })
        .then(function () {
          btn.classList.add('copied');
          if (label) label.textContent = 'Copied!';
          showToast('Raw Markdown copied');
          clearTimeout(btn._t);
          btn._t = setTimeout(function () {
            btn.classList.remove('copied');
            if (label) label.textContent = 'Copy as Markdown';
          }, 2000);
        })
        .catch(function () {
          showToast('Copy failed — try Raw .md link');
        });
    });
  }

  function updateCodeScrollFade(block) {
    var pre = block.querySelector('.code-tab-panel.active pre') || block.querySelector('pre');
    if (!pre) {
      block.classList.remove('can-scroll-x');
      return;
    }
    var remaining = pre.scrollWidth - pre.scrollLeft - pre.clientWidth;
    block.classList.toggle('can-scroll-x', remaining > 2);
  }

  function refreshScrollXIndicators() {
    document.querySelectorAll('.code-block, .code-tabs').forEach(updateCodeScrollFade);
  }

  function initCodeBlocksAndTabs() {
    document.querySelectorAll('.code-block, .code-tabs').forEach(function (block) {
      block.querySelectorAll('pre').forEach(function (pre) {
        if (pre.dataset.scrollBound === '1') return;
        pre.dataset.scrollBound = '1';
        pre.addEventListener('scroll', function () { updateCodeScrollFade(block); }, { passive: true });
      });
    });

    document.querySelectorAll('.code-tabs').forEach(function (wrapper) {
      var tabs = wrapper.querySelectorAll('.code-tab');
      var panels = wrapper.querySelectorAll('.code-tab-panel');
      tabs.forEach(function (tab, i) {
        tab.addEventListener('click', function () {
          tabs.forEach(function (t, j) {
            var active = j === i;
            t.classList.toggle('active', active);
            t.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          panels.forEach(function (p, j) { p.classList.toggle('active', j === i); });
          updateCodeScrollFade(wrapper);
        });
      });
    });

    document.querySelectorAll('.code-copy, .code-tabs-copy').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var box = btn.closest('.code-block') || btn.closest('.code-tabs');
        if (!box) return;
        var pre = box.querySelector('.code-tab-panel.active pre') || box.querySelector('pre');
        if (!pre) return;
        var orig = btn.textContent;
        copyToClipboard(pre.textContent).then(function () {
          btn.classList.add('copied');
          btn.textContent = 'Copied';
          showToast('Copied to clipboard');
          clearTimeout(btn._t);
          btn._t = setTimeout(function () {
            btn.classList.remove('copied');
            btn.textContent = orig;
          }, 1600);
        }).catch(function () {
          showToast('Copy failed');
        });
      });
    });

    refreshScrollXIndicators();
    window.addEventListener('resize', debounce(refreshScrollXIndicators, 150));
  }

  function initEnvBuilder() {
    var root = document.querySelector('[data-widget="env-builder"]');
    if (!root) return;
    var codeEl = root.querySelector('[data-env-code]');
    var metaEl = root.querySelector('[data-env-meta]');
    var copyBtn = root.querySelector('[data-env-copy]');
    var dlBtn = root.querySelector('[data-env-download]');
    var providerBtns = root.querySelectorAll('[data-env-provider]');
    var modChecks = root.querySelectorAll('[data-env-mod]');

    var presets = {
      groq: {
        label: 'Cloud (Groq)',
        primaryKey: 'gsk_your_groq_api_key',
        baseUrl: 'https://api.groq.com/openai/v1',
        model: 'llama-3.3-70b-versatile',
        fastModel: 'llama-3.3-70b-versatile',
        fallbackKey: 'sk-or-v1-your_fallback_key',
        fallbackUrl: 'https://openrouter.ai/api/v1',
        fallbackModel: 'meta-llama/llama-3.3-70b-instruct'
      },
      openrouter: {
        label: 'Cloud (OpenRouter)',
        primaryKey: 'sk-or-v1-your_openrouter_key',
        baseUrl: 'https://openrouter.ai/api/v1',
        model: 'anthropic/claude-3.5-sonnet',
        fastModel: 'openai/gpt-4o-mini',
        fallbackKey: 'gsk_your_groq_fallback_key',
        fallbackUrl: 'https://api.groq.com/openai/v1',
        fallbackModel: 'llama-3.3-70b-versatile'
      },
      gemini: {
        label: 'Cloud (Gemini)',
        primaryKey: 'AIza_your_gemini_api_key',
        baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
        model: 'gemini-2.5-flash',
        fastModel: 'gemini-2.5-flash',
        fallbackKey: 'gsk_your_groq_fallback_key',
        fallbackUrl: 'https://api.groq.com/openai/v1',
        fallbackModel: 'llama-3.3-70b-versatile'
      },
      ollama: {
        label: '100% Local (Ollama)',
        primaryKey: 'ollama',
        baseUrl: 'http://localhost:11434/v1',
        model: 'llama3.1',
        fastModel: 'llama3.1',
        fallbackKey: 'ollama',
        fallbackUrl: 'http://localhost:11434/v1',
        fallbackModel: 'llama3.1'
      },
      lmstudio: {
        label: '100% Local (LM Studio)',
        primaryKey: 'lm-studio',
        baseUrl: 'http://localhost:1234/v1',
        model: 'local-model',
        fastModel: 'local-model',
        fallbackKey: 'lm-studio',
        fallbackUrl: 'http://localhost:1234/v1',
        fallbackModel: 'local-model'
      }
    };

    var activeProvider = 'groq';

    function generateEnv() {
      var p = presets[activeProvider];
      var mods = {};
      var modCount = 0;
      modChecks.forEach(function (c) {
        mods[c.dataset.envMod] = c.checked;
        if (c.checked) modCount++;
      });

      var lines = [
        'USER_NAME=',
        '',
        'FAST_BRAIN_API_KEY=' + p.primaryKey,
        'FAST_BRAIN_MODEL=' + p.fastModel,
        'FAST_BRAIN_ENDPOINT=' + p.baseUrl,
        'FAST_BRAIN_THINKING_ENABLED=false',
        'FAST_BRAIN_MAX_TOKENS=3072',
        'FAST_GUI_ENABLED=true',
        'FAST_GUI_MAX_STEPS=6',
        'FAST_GUI_VISION_MODE=auto',
        'FAST_LOCAL_REFLEX_ENABLED=true',
        'FAST_PREWARM_ENABLED=true',
        'JARVIS_UI_SFX=true',
        '',
        'ROUTER_API_KEY=' + p.primaryKey,
        'ROUTER_MODEL=' + p.fastModel,
        'ROUTER_ENDPOINT=' + p.baseUrl,
        '',
        'LTM_EXTRACTION_API_KEY=' + p.primaryKey,
        'LTM_EXTRACTION_MODEL=' + p.fastModel,
        'LTM_EXTRACTION_ENDPOINT=' + p.baseUrl,
        '',
        'PRIMARY_API_KEY=' + p.primaryKey,
        'PRIMARY_BASE_URL=' + p.baseUrl,
        'PRIMARY_MODEL=' + p.model,
        'PRIMARY_THINKING_ENABLED=true',
        '',
        'FALLBACK_API_KEY=' + p.fallbackKey,
        'FALLBACK_BASE_URL=' + p.fallbackUrl,
        'FALLBACK_MODEL=' + p.fallbackModel,
        'FALLBACK_THINKING_ENABLED=true',
        'AGENT_MAX_STEPS=200',
        '',
        'GUI_VISION_MODE=auto',
        'LIVE_VISION_ENABLED=true',
        'LIVE_VISION_TTL_SECONDS=90'
      ];

      if (mods.voice) {
        lines.push(
          '',
          'DEEPGRAM_API_KEY=your_deepgram_key',
          'DEEPGRAM_MODEL=nova-3',
          'DEEPGRAM_LANGUAGE=multi',
          'DEEPGRAM_LANGUAGE_HINTS=en,hi',
          'DEEPGRAM_KEYTERMS_ENABLED=true',
          'STT_NORMALIZE_DEVANAGARI=true',
          'STT_MIN_CONFIDENCE=0.50',
          'STT_MIN_VOICED_S=0.14',
          'DEEPGRAM_TTS_MODEL=flux-vikram-hi',
          'DEEPGRAM_TTS_SAMPLE_RATE=48000',
          'DEEPGRAM_TTS_SPEED=1.0',
          'DEEPGRAM_TTS_EXPRESSIVITY=0',
          'DEEPGRAM_TTS_NORMALIZE_VOLUME=true',
          'DEEPGRAM_TTS_CONTEXT_ENABLED=true',
          'DEEPGRAM_TTS_DYNAMIC_SPEED_ENABLED=false',
          'DEEPGRAM_TTS_STREAMING_ENABLED=true',
          'DEEPGRAM_TTS_PREWARM_ENABLED=true',
          'EDGE_TTS_VOICE=hi-IN-MadhurNeural'
        );
      }
      if (mods.tavily) {
        lines.push('', 'TAVILY_API_KEY=tvly-your_tavily_key', 'DEEP_RESEARCH_TIMEOUT=420');
      }
      if (mods.proactive) {
        lines.push('', 'PROACTIVE_API_KEY=' + p.primaryKey, 'PROACTIVE_ENDPOINT=' + p.baseUrl, 'PROACTIVE_MODEL=' + p.fastModel);
      }
      if (mods.telegram) {
        lines.push('', 'TELEGRAM_API_ID=12345678', 'TELEGRAM_API_HASH=your_telegram_api_hash', 'TELEGRAM_BOT_USERNAME=your_jarvis_bot');
      }
      if (mods.image) {
        lines.push('', 'IMAGE_GEN_API_KEY=your_image_api_key', 'IMAGE_GEN_ENDPOINT=https://api.openai.com/v1', 'IMAGE_GEN_MODEL=dall-e-3');
      }

      var text = lines.join('\n');
      var metaNote = mods.azure ? ' · Offline jarvis.table (no key needed)' : '';
      if (codeEl) codeEl.textContent = text;
      if (metaEl) metaEl.textContent = p.label + ' · ' + modCount + ' optional module' + (modCount === 1 ? '' : 's') + metaNote;
      return text;
    }

    providerBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeProvider = btn.dataset.envProvider;
        providerBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        generateEnv();
      });
    });

    modChecks.forEach(function (c) { c.addEventListener('change', generateEnv); });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = generateEnv();
        var span = copyBtn.querySelector('span');
        copyToClipboard(text).then(function () {
          copyBtn.classList.add('copied');
          if (span) span.textContent = 'Copied!';
          showToast('.env configuration copied');
          clearTimeout(copyBtn._t);
          copyBtn._t = setTimeout(function () {
            copyBtn.classList.remove('copied');
            if (span) span.textContent = 'Copy .env';
          }, 1800);
        }).catch(function () {});
      });
    }

    if (dlBtn) {
      dlBtn.addEventListener('click', function () {
        var blob = new Blob([generateEnv() + '\n'], { type: 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = '.env.generated';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        showToast('Downloaded .env.generated');
      });
    }

    generateEnv();
  }

  function initMcpBuilder() {
    var root = document.querySelector('[data-widget="mcp-builder"]');
    if (!root) return;
    var codeEl = root.querySelector('[data-mcp-code]');
    var fileEl = root.querySelector('[data-mcp-filename]');
    var metaEl = root.querySelector('[data-mcp-meta]');
    var copyBtn = root.querySelector('[data-mcp-copy]');
    var modeBtns = root.querySelectorAll('[data-mcp-mode]');
    var srvBtns = root.querySelectorAll('[data-mcp-srv]');

    var catalog = {
      github: {
        cfg: { command: 'npx', args: ['-y', '@modelcontextprotocol/server-github'], env: { GITHUB_PERSONAL_ACCESS_TOKEN: 'ghp_your_token_here' }, call_timeout: 60 },
        cli: 'jarvis mcp add github npx @modelcontextprotocol/server-github -e GITHUB_PERSONAL_ACCESS_TOKEN=ghp_your_token_here'
      },
      sqlite: {
        cfg: { command: 'npx', args: ['-y', '@modelcontextprotocol/server-sqlite', 'C:/data/mydb.sqlite'] },
        cli: 'jarvis mcp add sqlite npx @modelcontextprotocol/server-sqlite C:/data/mydb.sqlite'
      },
      brave: {
        cfg: { command: 'npx', args: ['-y', '@modelcontextprotocol/server-brave-search'], env: { BRAVE_API_KEY: 'BSA_your_brave_key' } },
        cli: 'jarvis mcp add brave npx @modelcontextprotocol/server-brave-search -e BRAVE_API_KEY=BSA_your_brave_key'
      },
      postgres: {
        cfg: { command: 'npx', args: ['-y', '@modelcontextprotocol/server-postgres', 'postgresql://user:pass@localhost:5432/mydb'] },
        cli: 'jarvis mcp add postgres npx @modelcontextprotocol/server-postgres postgresql://user:pass@localhost:5432/mydb'
      },
      notion: {
        cfg: { command: 'npx', args: ['-y', '@notionhq/notion-mcp-server'], env: { OPENAPI_MCP_HEADERS: '{"Authorization":"Bearer ntn_your_token","Notion-Version":"2022-06-28"}' } },
        cli: 'jarvis mcp add notion npx @notionhq/notion-mcp-server -e OPENAPI_MCP_HEADERS="{\\"Authorization\\":\\"Bearer ntn_your_token\\"}"'
      },
      docker: {
        cfg: { command: 'npx', args: ['-y', '@modelcontextprotocol/server-docker'] },
        cli: 'jarvis mcp add docker npx @modelcontextprotocol/server-docker'
      },
      fetch: {
        cfg: { command: 'npx', args: ['-y', '@modelcontextprotocol/server-fetch'] },
        cli: 'jarvis mcp add fetch npx @modelcontextprotocol/server-fetch'
      },
      everything: {
        cfg: { command: 'npx', args: ['-y', '@modelcontextprotocol/server-everything'] },
        cli: 'jarvis mcp add everything npx @modelcontextprotocol/server-everything'
      }
    };

    var mode = 'json';

    function renderMcp() {
      var selected = [];
      srvBtns.forEach(function (b) {
        if (b.classList.contains('active')) selected.push(b.dataset.mcpSrv);
      });

      var output = '';
      if (mode === 'json') {
        var obj = { mcpServers: {} };
        selected.forEach(function (key) {
          if (catalog[key]) obj.mcpServers[key] = catalog[key].cfg;
        });
        output = JSON.stringify(obj, null, 2);
        if (fileEl) fileEl.textContent = 'Data/mcp_servers.json';
      } else {
        output = selected.length
          ? selected.map(function (key) { return catalog[key].cli; }).join('\n')
          : 'Select at least one MCP server above';
        if (fileEl) fileEl.textContent = 'PowerShell · Live Hot-Reload Commands';
      }

      if (codeEl) codeEl.textContent = output;
      if (metaEl) metaEl.textContent = selected.length + ' server' + (selected.length === 1 ? '' : 's') + ' selected';
      return output;
    }

    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        mode = btn.dataset.mcpMode;
        modeBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderMcp();
      });
    });

    srvBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btn.classList.toggle('active');
        renderMcp();
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = renderMcp();
        var span = copyBtn.querySelector('span');
        copyToClipboard(text).then(function () {
          copyBtn.classList.add('copied');
          if (span) span.textContent = 'Copied!';
          showToast(mode === 'json' ? 'mcp_servers.json copied' : 'CLI commands copied');
          clearTimeout(copyBtn._t);
          copyBtn._t = setTimeout(function () {
            copyBtn.classList.remove('copied');
            if (span) span.textContent = 'Copy';
          }, 1800);
        }).catch(function () {});
      });
    }

    renderMcp();
  }

  function initToolExplorer() {
    var root = document.querySelector('[data-widget="tool-explorer"]');
    if (!root) return;
    var next = root.nextElementSibling;
    while (next && !next.classList.contains('table-wrap')) {
      next = next.nextElementSibling;
    }
    if (!next) return;
    var tbody = next.querySelector('tbody');
    if (!tbody) return;

    var rows = Array.prototype.slice.call(tbody.querySelectorAll('tr'));
    var total = rows.length;
    var input = root.querySelector('[data-tool-search]');
    var countEl = root.querySelector('[data-tool-count]');
    var chips = root.querySelectorAll('[data-tool-filter]');
    var activeFilter = 'all';

    var emptyRow = document.createElement('tr');
    emptyRow.className = 'tool-empty-row';
    emptyRow.style.display = 'none';
    emptyRow.innerHTML = '<td colspan="4">No tools match that filter.</td>';
    tbody.appendChild(emptyRow);

    function applyFilter() {
      var q = (input ? input.value : '').trim().toLowerCase();
      var visible = 0;

      rows.forEach(function (tr) {
        var text = tr.textContent.toLowerCase();
        var catOk = true;
        if (activeFilter === 'both') catOk = text.indexOf('both') !== -1;
        else if (activeFilter === 'hitl') catOk = Boolean(tr.querySelector('.tool-pill.hitl'));
        else if (activeFilter === 'guard') catOk = Boolean(tr.querySelector('.tool-pill.guard'));
        else if (activeFilter === 'free') catOk = Boolean(tr.querySelector('.tool-pill.free'));
        else if (activeFilter === 'auth') catOk = Boolean(tr.querySelector('.tool-pill.auth'));
        else if (activeFilter === 'key') catOk = Boolean(tr.querySelector('.tool-pill.key'));

        var qOk = !q || text.indexOf(q) !== -1;
        var show = catOk && qOk;
        tr.style.display = show ? '' : 'none';
        if (show) visible++;
      });

      emptyRow.style.display = visible === 0 ? '' : 'none';
      if (countEl) countEl.textContent = 'Showing ' + visible + ' of ' + total + ' tools';
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        activeFilter = chip.dataset.toolFilter;
        chips.forEach(function (c) { c.classList.toggle('active', c === chip); });
        applyFilter();
      });
    });

    if (input) input.addEventListener('input', debounce(applyFilter, 60));
    applyFilter();
  }

  function initFeedback() {
    var bar = document.querySelector('.feedback-bar');
    if (!bar) return;
    var pageId = bar.dataset.feedback || currentPage;
    var btns = bar.querySelectorAll('.feedback-btn');
    var reasonsWrap = bar.querySelector('.feedback-reasons');
    var reasonBtns = bar.querySelectorAll('.feedback-reason-btn');

    function sendFeedback(value, reason) {
      try {
        localStorage.setItem('jarvis-docs-feedback:' + pageId, JSON.stringify({ value: value, reason: reason || null, ts: Date.now() }));
      } catch (e) {}
      fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageId: pageId, value: value, reason: reason || null, timestamp: Date.now() })
      }).catch(function () {});
    }

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btns.forEach(function (b) { b.classList.remove('selected'); });
        btn.classList.add('selected');
        var val = btn.dataset.value;
        if (val === 'yes') {
          if (reasonsWrap) reasonsWrap.hidden = true;
          sendFeedback('yes', null);
          if (window.setJarvisState) {
            window.setJarvisState('verified', 480);
            setTimeout(function () { window.setJarvisState(baseBrandState, 540); }, 2200);
          }
          showToast('Thanks for the feedback!');
        } else {
          if (reasonsWrap) reasonsWrap.hidden = false;
          sendFeedback('no', null);
          showToast('Tell us what to improve below');
        }
      });
    });

    reasonBtns.forEach(function (rBtn) {
      rBtn.addEventListener('click', function () {
        reasonBtns.forEach(function (b) { b.classList.remove('selected'); });
        rBtn.classList.add('selected');
        sendFeedback('no', rBtn.dataset.reason);
        showToast('Feedback recorded — thank you!');
      });
    });
  }

  function initFaqAccordion() {
    document.querySelectorAll('details.faq').forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (isPrinting || !item.open) return;
        document.querySelectorAll('details.faq').forEach(function (other) {
          if (other !== item && other.open) other.open = false;
        });
      });
    });
  }

  function initLightbox() {
    var modal = document.getElementById('lightbox');
    if (!modal) return;
    var img = modal.querySelector('.lightbox-img');
    var closeBtn = modal.querySelector('.lightbox-close');
    var releaseFocus = null;

    function openLb(src, alt, isBlob) {
      if (!img) return;
      if (img.dataset.blobUrl) {
        try { URL.revokeObjectURL(img.dataset.blobUrl); } catch (e) {}
        delete img.dataset.blobUrl;
      }
      img.src = src;
      img.alt = alt || '';
      if (isBlob) img.dataset.blobUrl = src;
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      releaseFocus = trapFocus(modal, closeLb);
    }

    function closeLb() {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      if (img) {
        if (img.dataset.blobUrl) {
          try { URL.revokeObjectURL(img.dataset.blobUrl); } catch (e) {}
          delete img.dataset.blobUrl;
        }
        img.src = '';
      }
      if (releaseFocus) {
        releaseFocus();
        releaseFocus = null;
      }
    }

    document.addEventListener('click', function (e) {
      var target = e.target.closest('.screenshot-frame img, .shot-annotated img');
      if (!target) return;
      e.preventDefault();
      openLb(target.src, target.alt, false);
    });

    modal.addEventListener('mermaid-fullscreen', function (e) {
      if (!e.detail || !e.detail.src) return;
      openLb(e.detail.src, e.detail.alt, true);
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLb);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeLb();
    });
  }

  function renderMermaidWrapper(wrapper, isLight) {
    var srcEl = wrapper.querySelector('.mermaid-src');
    var target = wrapper.querySelector('.mermaid-diagram');
    var fallback = wrapper.querySelector('.mermaid-fallback');
    if (!srcEl || !target) return Promise.resolve();
    var source = srcEl.textContent.trim();
    if (!source) return Promise.resolve();

    if (typeof window.mermaid === 'undefined' || !window.mermaid) {
      if (fallback) fallback.style.display = 'block';
      target.classList.add('is-fallback');
      return Promise.resolve();
    }

    var id = 'mermaid-svg-' + (++mermaidSeq);
    try {
      window.mermaid.initialize({
        startOnLoad: false,
        theme: 'base',
        securityLevel: 'loose',
        fontFamily: 'JetBrains Mono, monospace',
        flowchart: { useMaxWidth: true, htmlLabels: true, curve: 'basis' },
        themeVariables: isLight ? {
          background: 'transparent',
          primaryColor: '#ffffff',
          primaryTextColor: '#0f172a',
          primaryBorderColor: '#0088b3',
          lineColor: '#94a3b8',
          fontSize: '14px'
        } : {
          background: 'transparent',
          primaryColor: '#0e101a',
          primaryTextColor: '#f5f6fa',
          primaryBorderColor: '#00d4ff',
          lineColor: '#64748b',
          fontSize: '14px'
        }
      });

      var res = window.mermaid.render(id, source);
      return Promise.resolve(res).then(function (r) {
        var svgMarkup = typeof r === 'string' ? r : (r && r.svg ? r.svg : '');
        if (!svgMarkup) throw new Error('Empty Mermaid SVG');
        target.innerHTML = svgMarkup;
        target.classList.remove('is-fallback');
        if (fallback) fallback.style.display = 'none';
        if (r && typeof r.bindFunctions === 'function') {
          try { r.bindFunctions(target); } catch (e) {}
        }
      }).catch(function (err) {
        console.error('Mermaid render failed:', err);
        if (fallback) fallback.style.display = 'block';
        target.classList.add('is-fallback');
      });
    } catch (err) {
      console.error('Mermaid init failed:', err);
      if (fallback) fallback.style.display = 'block';
      target.classList.add('is-fallback');
      return Promise.resolve();
    }
  }

  function renderAllMermaid() {
    var wrappers = Array.prototype.slice.call(document.querySelectorAll('.mermaid-wrapper'));
    if (!wrappers.length) return;
    var isLight = document.documentElement.dataset.jarvisTheme === 'light';
    mermaidChain = mermaidChain.then(function () {
      return wrappers.reduce(function (p, wrapper) {
        return p.then(function () { return renderMermaidWrapper(wrapper, isLight); });
      }, Promise.resolve());
    });
  }

  function waitForMermaidAndRender(attemptsLeft) {
    if (typeof window.mermaid !== 'undefined' && window.mermaid) {
      renderAllMermaid();
      return;
    }
    if (attemptsLeft > 0) {
      setTimeout(function () { waitForMermaidAndRender(attemptsLeft - 1); }, 150);
    } else {
      renderAllMermaid();
    }
  }

  function initMermaidControls() {
    var wrappers = document.querySelectorAll('.mermaid-wrapper');
    if (!wrappers.length) return;

    wrappers.forEach(function (wrapper) {
      var srcEl = wrapper.querySelector('.mermaid-src');
      var target = wrapper.querySelector('.mermaid-diagram');
      var copyBtn = wrapper.querySelector('[data-mermaid-copy]');
      var fsBtn = wrapper.querySelector('[data-mermaid-fullscreen]');
      var source = srcEl ? srcEl.textContent.trim() : '';

      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          copyToClipboard(source).then(function () {
            showToast('Mermaid source copied');
          }).catch(function () {});
        });
      }

      if (fsBtn) {
        fsBtn.addEventListener('click', function () {
          var svg = target ? target.querySelector('svg') : null;
          if (!svg) return;
          var clone = svg.cloneNode(true);
          clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
          clone.removeAttribute('width');
          clone.removeAttribute('height');
          clone.setAttribute('width', '100%');
          clone.style.background = document.documentElement.dataset.jarvisTheme === 'light' ? '#ffffff' : '#0e101a';
          var svgData = new XMLSerializer().serializeToString(clone);
          var blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var modal = document.getElementById('lightbox');
          if (modal) {
            modal.dispatchEvent(new CustomEvent('mermaid-fullscreen', {
              detail: { src: url, alt: 'System Flow Diagram' }
            }));
          }
        });
      }
    });

    waitForMermaidAndRender(30);
  }

  function fuzzyDistance(a, b) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > 2) return 3;
    var prev = [];
    var curr = [];
    var i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      curr[0] = i;
      var minRow = i;
      for (j = 1; j <= b.length; j++) {
        var cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
        if (curr[j] < minRow) minRow = curr[j];
      }
      if (minRow > 2) return 3;
      var tmp = prev;
      prev = curr;
      curr = tmp;
    }
    return prev[b.length];
  }

  function tokenScore(token, haystack, words) {
    var exactIdx = haystack.indexOf(token);
    if (exactIdx !== -1) {
      return exactIdx === 0 ? 35 : 22;
    }
    if (token.length < 4) return 0;
    var maxDist = token.length >= 6 ? 2 : 1;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (w.length < 3) continue;
      if (w.indexOf(token.slice(0, 3)) === 0 && fuzzyDistance(token, w) <= maxDist) {
        return 11;
      }
    }
    return 0;
  }

  function highlightTokens(text, tokens) {
    if (!tokens.length) return escapeHtml(text);
    var escaped = escapeHtml(text);
    tokens.forEach(function (tok) {
      if (tok.length < 2) return;
      var safe = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var re = new RegExp('(' + safe + ')', 'gi');
      escaped = escaped.replace(re, '<mark>$1</mark>');
    });
    return escaped;
  }

  function matchesCategory(groupId, selectedCat) {
    if (selectedCat === 'all') return true;
    if (selectedCat === 'reference') {
      return groupId === 'reference' || groupId === 'reference-extra' || groupId === 'guides';
    }
    return groupId === selectedCat;
  }

  function loadSearchIndex() {
    if (searchData) return Promise.resolve(searchData);
    if (searchLoading) return searchLoading;
    searchLoading = fetch('/documentation/search-index.json')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        searchData = Array.isArray(data) ? data : [];
        return searchData;
      })
      .catch(function () {
        searchData = [];
        return searchData;
      });
    return searchLoading;
  }

  function initSearch() {
    var modal = document.getElementById('searchModal');
    var trigger = document.getElementById('searchTrigger');
    var input = document.getElementById('searchInput');
    var results = document.getElementById('searchResults');
    var filterBtns = document.querySelectorAll('.search-filter-btn');
    if (!modal || !trigger || !input || !results) return;

    var releaseFocus = null;

    function runSearch(rawQuery) {
      var q = rawQuery.trim().toLowerCase();
      var tokens = q ? q.split(/\s+/).filter(Boolean) : [];

      loadSearchIndex().then(function (pages) {
        var scored = [];

        if (!tokens.length) {
          pages.forEach(function (p) {
            if (!matchesCategory(p.group, searchCategory)) return;
            scored.push({
              title: p.title,
              snippet: p.description,
              url: p.url,
              pageTitle: p.groupLabel,
              type: 'page',
              score: 10
            });
          });
          scored = scored.slice(0, 14);
        } else {
          pages.forEach(function (p) {
            if (!matchesCategory(p.group, searchCategory)) return;
            var pageHay = (p.title + ' ' + p.description + ' ' + p.slug).toLowerCase();
            var pageWords = pageHay.split(/[^a-z0-9_-]+/);

            var pScore = 0;
            var pMatched = 0;
            tokens.forEach(function (tok) {
              var s = tokenScore(tok, pageHay, pageWords);
              if (s > 0) { pScore += s; pMatched++; }
            });
            if (pMatched === tokens.length) {
              scored.push({
                title: p.title,
                snippet: p.description,
                url: p.url,
                pageTitle: p.groupLabel,
                type: 'page',
                score: pScore + 55
              });
            }

            (p.blocks || []).forEach(function (b) {
              var hay = (b.text + ' ' + p.title).toLowerCase();
              var words = hay.split(/[^a-z0-9_-]+/);
              var bScore = 0;
              var matched = 0;
              tokens.forEach(function (tok) {
                var s = tokenScore(tok, hay, words);
                if (s > 0) { bScore += s; matched++; }
              });
              if (matched === tokens.length) {
                var typeBonus = b.type === 'heading' ? 36 : b.type === 'code' ? 24 : b.type === 'table' ? 18 : 10;
                var targetUrl = b.anchor && b.anchor !== p.slug ? p.url + '#' + b.anchor : p.url;
                scored.push({
                  title: b.type === 'heading' ? b.text : p.title,
                  snippet: b.type === 'heading' ? p.description : b.text,
                  url: targetUrl,
                  pageTitle: p.title,
                  type: b.type,
                  score: bScore + typeBonus
                });
              }
            });
          });

          scored.sort(function (a, b) { return b.score - a.score; });

          var seen = {};
          scored = scored.filter(function (item) {
            var key = item.url + '|' + item.title;
            if (seen[key]) return false;
            seen[key] = true;
            return true;
          }).slice(0, 20);
        }

        searchResultsList = scored;
        searchFocus = scored.length ? 0 : -1;

        var searchIcons = {
          page: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6"/>',
          heading: '<path d="M4 6h16M12 6v14M8 20h8"/>',
          code: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 9l-3 3 3 3M14 9l3 3-3 3"/>',
          table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>',
          paragraph: '<path d="M4 9h16M4 15h10"/>',
          empty: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35M8.5 8.5l5 5M13.5 8.5l-5 5"/>'
        };

        if (!scored.length) {
          results.innerHTML = '<div class="search-empty"><svg class="doc-icon" viewBox="0 0 24 24" aria-hidden="true">' + searchIcons.empty + '</svg>No results for "' + escapeHtml(rawQuery) + '"</div>';
          return;
        }

        results.innerHTML = scored.map(function (item, i) {
          var iconPath = searchIcons[item.type] || searchIcons.page;
          return '<a href="' + escapeHtml(item.url) + '" class="search-result' + (i === 0 ? ' focused' : '') + '" data-idx="' + i + '">' +
            '<svg class="doc-icon" viewBox="0 0 24 24" aria-hidden="true">' + iconPath + '</svg>' +
            '<div class="search-result-body">' +
            '<div class="search-result-title">' + highlightTokens(item.title, tokens) + '</div>' +
            (item.snippet ? '<div class="search-result-snippet">' + highlightTokens(item.snippet, tokens) + '</div>' : '') +
            '<div class="search-result-meta"><span>' + escapeHtml(item.pageTitle) + '</span><span class="search-result-badge">' + escapeHtml(item.type) + '</span></div>' +
            '</div>' +
            '</a>';
        }).join('');

        results.querySelectorAll('.search-result').forEach(function (el) {
          el.addEventListener('click', function () { closeSearch(); });
        });
      });
    }

    function setFocus(idx) {
      if (!searchResultsList.length) return;
      if (idx < 0) idx = searchResultsList.length - 1;
      if (idx >= searchResultsList.length) idx = 0;
      searchFocus = idx;
      var items = results.querySelectorAll('.search-result');
      items.forEach(function (el, i) { el.classList.toggle('focused', i === searchFocus); });
      if (items[searchFocus]) items[searchFocus].scrollIntoView({ block: 'nearest' });
    }

    function openSearch(prefill) {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      if (window.setJarvisState) window.setJarvisState('thinking', 460);
      if (typeof prefill === 'string') input.value = prefill;
      setTimeout(function () { input.focus(); }, 50);
      runSearch(input.value);
      releaseFocus = trapFocus(modal.querySelector('.search-panel'), closeSearch);
    }

    function closeSearch() {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      if (window.setJarvisState) window.setJarvisState(baseBrandState, 480);
      if (releaseFocus) {
        releaseFocus();
        releaseFocus = null;
      }
    }

    trigger.addEventListener('click', function () { openSearch(); });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeSearch();
    });

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        searchCategory = btn.dataset.cat || 'all';
        filterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        runSearch(input.value);
      });
    });

    input.addEventListener('input', debounce(function () { runSearch(input.value); }, 70));
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setFocus(searchFocus + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setFocus(searchFocus - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        var active = searchResultsList[searchFocus];
        if (active && active.url) {
          closeSearch();
          window.location.href = active.url;
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeSearch();
      }
    });

    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (modal.classList.contains('open')) closeSearch();
        else openSearch();
      }
    });

    var params = new URLSearchParams(window.location.search);
    var urlQuery = params.get('q');
    if (urlQuery) {
      openSearch(urlQuery);
    }
  }

  function initKeyboardNav() {
    document.addEventListener('keydown', function (e) {
      if (e.target && e.target.matches && e.target.matches('input, textarea, [contenteditable]')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'T' && e.shiftKey) {
        e.preventDefault();
        var tBtn = document.getElementById('themeToggle');
        if (tBtn) tBtn.click();
        return;
      }
      if (e.key === '[' && bodyData.prevUrl) {
        window.location.href = bodyData.prevUrl;
      } else if (e.key === ']' && bodyData.nextUrl) {
        window.location.href = bodyData.nextUrl;
      }
    });
  }

  function initPrintExpansion() {
    window.addEventListener('beforeprint', function () {
      isPrinting = true;
      document.querySelectorAll('details').forEach(function (d) {
        if (!d.open) {
          d.dataset.wasClosed = '1';
          d.open = true;
        }
      });
    });
    window.addEventListener('afterprint', function () {
      document.querySelectorAll('details[data-was-closed="1"]').forEach(function (d) {
        d.open = false;
        delete d.dataset.wasClosed;
      });
      isPrinting = false;
    });
  }

  function init() {
    initTheme();
    initSidebar();
    initScrollAndToc();
    initAnchorLinks();
    initCopyPage();
    initCodeBlocksAndTabs();
    initEnvBuilder();
    initMcpBuilder();
    initToolExplorer();
    initFeedback();
    initFaqAccordion();
    initLightbox();
    initMermaidControls();
    initSearch();
    initKeyboardNav();
    initPrintExpansion();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();