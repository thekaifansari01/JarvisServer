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
  var RECENT_SEARCH_KEY = 'jarvis-docs-recent-searches';

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function normalizePathname(p) {
    var clean = String(p || '/').replace(/\/+$/, '');
    return clean || '/';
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

  function pulseElement(el) {
    if (!el || reduced) return;
    el.classList.remove('code-pulse');
    void el.offsetWidth;
    el.classList.add('code-pulse');
    clearTimeout(el._pulseTimer);
    el._pulseTimer = setTimeout(function () {
      el.classList.remove('code-pulse');
    }, 900);
  }

  function highlightEnvHtml(raw) {
    var esc = escapeHtml(raw);
    return esc.replace(/(^#.*$)|(^([A-Z][A-Z0-9_]*)=)(.*)$/gm, function (m, cmt, lhs, key, rhs) {
      if (cmt) return '<span class="code-cmt">' + cmt + '</span>';
      if (lhs) return '<span class="code-kw">' + key + '</span>=<span class="code-str">' + rhs + '</span>';
      return m;
    });
  }

  function highlightJsonHtml(raw) {
    var esc = escapeHtml(raw);
    return esc.replace(
      /(&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;\s*:)|(&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;)|\b(true|false|null)\b|\b(-?\d+(?:\.\d+)?)\b/g,
      function (m, key, str, bool, num) {
        if (key) return '<span class="code-kw">' + key + '</span>';
        if (str) return '<span class="code-str">' + str + '</span>';
        if (bool) return '<span class="code-fn">' + bool + '</span>';
        if (num) return '<span class="code-var">' + num + '</span>';
        return m;
      }
    );
  }

  function highlightCliHtml(raw) {
    var esc = escapeHtml(raw);
    return esc.replace(
      /(#[^\n]*)|(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;)|\b(jarvis|mcp|add|npx|uvx|node|python)\b/g,
      function (m, cmt, str, kw) {
        if (cmt) return '<span class="code-cmt">' + cmt + '</span>';
        if (str) return '<span class="code-str">' + str + '</span>';
        if (kw) return '<span class="code-kw">' + kw + '</span>';
        return m;
      }
    );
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
    if (target.classList.contains('code-block') || target.classList.contains('code-tabs')) {
      pulseElement(target);
    }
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
    var tocEl = document.querySelector('.toc');
    var tocLinks = Array.prototype.slice.call(document.querySelectorAll('#tocList a[data-id]'));
    var sheetLinks = Array.prototype.slice.call(document.querySelectorAll('#tocSheetList a[data-id]'));
    var headings = tocLinks.map(function (a) { return document.getElementById(a.dataset.id); }).filter(Boolean);
    var activeTocId = '';
    var raf = null;

    function setActiveToc(id) {
      if (!id || id === activeTocId) return;
      activeTocId = id;
      var matched = null;
      tocLinks.forEach(function (a) {
        var isHit = a.dataset.id === id;
        a.classList.toggle('active', isHit);
        if (isHit) matched = a;
      });
      sheetLinks.forEach(function (a) {
        a.classList.toggle('active', a.dataset.id === id);
      });
      if (matched && tocEl && tocEl.offsetParent !== null) {
        var r = matched.getBoundingClientRect();
        var tr = tocEl.getBoundingClientRect();
        if (r.top < tr.top + 32 || r.bottom > tr.bottom - 32) {
          matched.scrollIntoView({ block: 'nearest' });
        }
      }
    }

    function updateTocSpy() {
      if (!headings.length) return;
      var navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 60;
      var threshold = navH + 64;
      var atBottom = (window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 10);
      if (atBottom) {
        setActiveToc(headings[headings.length - 1].id);
        return;
      }
      var current = headings[0].id;
      for (var i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top <= threshold) {
          current = headings[i].id;
        } else {
          break;
        }
      }
      setActiveToc(current);
    }

    function onScroll() {
      var y = window.scrollY;
      if (progress) {
        var total = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (total > 0 ? Math.min(100, Math.max(0, (y / total) * 100)) : 0) + '%';
      }
      if (backTop) backTop.classList.toggle('visible', y > 400);
      updateTocSpy();
      raf = null;
    }

    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(onScroll);
    }, { passive: true });
    window.addEventListener('resize', debounce(updateTocSpy, 120));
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
          pulseElement(box);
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
    var outputBox = root.querySelector('.widget-output');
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
        fallbackModel: 'meta-llama/llama-3.3-70b-instruct',
        visionReady: false
      },
      openrouter: {
        label: 'Cloud (OpenRouter)',
        primaryKey: 'sk-or-v1-your_openrouter_key',
        baseUrl: 'https://openrouter.ai/api/v1',
        model: 'anthropic/claude-3.5-sonnet',
        fastModel: 'openai/gpt-4o-mini',
        fallbackKey: 'gsk_your_groq_fallback_key',
        fallbackUrl: 'https://api.groq.com/openai/v1',
        fallbackModel: 'llama-3.3-70b-versatile',
        visionReady: true
      },
      gemini: {
        label: 'Cloud (Gemini)',
        primaryKey: 'AIza_your_gemini_api_key',
        baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
        model: 'gemini-2.5-flash',
        fastModel: 'gemini-2.5-flash',
        fallbackKey: 'gsk_your_groq_fallback_key',
        fallbackUrl: 'https://api.groq.com/openai/v1',
        fallbackModel: 'llama-3.3-70b-versatile',
        visionReady: true
      },
      ollama: {
        label: '100% Local (Ollama)',
        primaryKey: 'ollama',
        baseUrl: 'http://localhost:11434/v1',
        model: 'llama3.1',
        fastModel: 'llama3.1',
        fallbackKey: 'ollama',
        fallbackUrl: 'http://localhost:11434/v1',
        fallbackModel: 'llama3.1',
        visionReady: false
      },
      lmstudio: {
        label: '100% Local (LM Studio)',
        primaryKey: 'lm-studio',
        baseUrl: 'http://localhost:1234/v1',
        model: 'local-model',
        fastModel: 'local-model',
        fallbackKey: 'lm-studio',
        fallbackUrl: 'http://localhost:1234/v1',
        fallbackModel: 'local-model',
        visionReady: false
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
        'LIVE_VISION_ENABLED=' + (p.visionReady ? 'true' : 'false'),
        'LIVE_VISION_TTL_SECONDS=90'
      ];

      if (!p.visionReady) {
        lines.push('# Set a vision-capable FAST_BRAIN_MODEL and LIVE_VISION_ENABLED=true for Live Vision');
      }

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
      if (mods.azure) {
        lines.push('', '# Offline Azure Wake Word: save trained model at Data/model/azure/jarvis.table (no .env key needed)');
      }

      var text = lines.join('\n');
      var visTag = p.visionReady ? ' · Live Vision ready' : ' · Text FastBrain';
      if (codeEl) codeEl.innerHTML = highlightEnvHtml(text);
      if (metaEl) metaEl.textContent = p.label + ' · ' + modCount + ' module' + (modCount === 1 ? '' : 's') + visTag;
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
          pulseElement(outputBox);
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
    var outputBox = root.querySelector('.widget-output');
    var fileEl = root.querySelector('[data-mcp-filename]');
    var metaEl = root.querySelector('[data-mcp-meta]');
    var copyBtn = root.querySelector('[data-mcp-copy]');
    var modeBtns = root.querySelectorAll('[data-mcp-mode]');
    var chipsWrap = root.querySelector('.widget-chips');

    var extraChips = [
      { key: 'playwright', label: 'Playwright (Edge)' },
      { key: 'remote_docs', label: 'Remote SSE URL' }
    ];
    if (chipsWrap) {
      extraChips.forEach(function (item) {
        if (!chipsWrap.querySelector('[data-mcp-srv="' + item.key + '"]')) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'widget-chip';
          b.dataset.mcpSrv = item.key;
          b.textContent = item.label;
          chipsWrap.appendChild(b);
        }
      });
    }

    var srvBtns = root.querySelectorAll('[data-mcp-srv]');

    var catalog = {
      github: {
        cfg: { command: 'npx', args: ['-y', '@modelcontextprotocol/server-github'], env: { GITHUB_PERSONAL_ACCESS_TOKEN: 'ghp_your_token_here' }, call_timeout: 60 },
        cli: 'jarvis mcp add github npx @modelcontextprotocol/server-github -e GITHUB_PERSONAL_ACCESS_TOKEN=ghp_your_token_here --call-timeout 60'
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
        cli: 'jarvis mcp add notion npx @notionhq/notion-mcp-server -e OPENAPI_MCP_HEADERS="{\\"Authorization\\":\\"Bearer ntn_your_token\\",\\"Notion-Version\\":\\"2022-06-28\\"}"'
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
      },
      playwright: {
        cfg: { command: 'npx', args: ['-y', '@playwright/mcp@latest', '--browser', 'msedge'], max_timeout: 300 },
        cli: 'jarvis mcp add playwright --max-timeout 300 -- npx @playwright/mcp@latest --browser msedge'
      },
      remote_docs: {
        cfg: { url: 'https://example.com/mcp/sse', headers: { Authorization: 'Bearer your_token_here' }, call_timeout: 60 },
        cli: 'jarvis mcp add remote_docs https://example.com/mcp/sse -H Authorization="Bearer your_token_here" --call-timeout 60'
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
        if (codeEl) codeEl.innerHTML = highlightJsonHtml(output);
      } else {
        output = selected.length
          ? selected.map(function (key) { return catalog[key].cli; }).join('\n')
          : '# Select at least one MCP server above';
        if (fileEl) fileEl.textContent = 'PowerShell · Live Hot-Reload Commands';
        if (codeEl) codeEl.innerHTML = highlightCliHtml(output);
      }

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
          pulseElement(outputBox);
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
    var searchWrap = root.querySelector('.tool-search-wrap');
    var countEl = root.querySelector('[data-tool-count]');
    var chips = root.querySelectorAll('[data-tool-filter]');
    var activeFilter = 'all';

    var clearBtn = null;
    if (searchWrap && input) {
      clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'tool-search-clear';
      clearBtn.setAttribute('aria-label', 'Clear tool search');
      clearBtn.innerHTML = '<svg class="doc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      clearBtn.hidden = true;
      searchWrap.appendChild(clearBtn);
      clearBtn.addEventListener('click', function () {
        input.value = '';
        clearBtn.hidden = true;
        applyFilter();
        input.focus();
      });
    }

    var emptyRow = document.createElement('tr');
    emptyRow.className = 'tool-empty-row';
    emptyRow.style.display = 'none';
    emptyRow.innerHTML = '<td colspan="4">No tools match that filter.</td>';
    tbody.appendChild(emptyRow);

    function applyFilter() {
      var q = (input ? input.value : '').trim().toLowerCase();
      if (clearBtn) clearBtn.hidden = !q;
      var visible = 0;

      rows.forEach(function (tr) {
        var text = tr.textContent.toLowerCase();
        var brainCell = tr.cells && tr.cells[1] ? tr.cells[1].textContent.trim().toLowerCase() : '';
        var catOk = true;
        if (activeFilter === 'both') catOk = brainCell.indexOf('both') !== -1;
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

    if (input) {
      input.addEventListener('input', debounce(applyFilter, 60));
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && input.value) {
          e.preventDefault();
          input.value = '';
          applyFilter();
        }
      });
    }
    applyFilter();
  }

  function initFeedback() {
    var bar = document.querySelector('.feedback-bar');
    if (!bar) return;
    var pageId = bar.dataset.feedback || currentPage;
    var storageKey = 'jarvis-docs-feedback:' + pageId;
    var btns = bar.querySelectorAll('.feedback-btn');
    var reasonsWrap = bar.querySelector('.feedback-reasons');
    var reasonBtns = bar.querySelectorAll('.feedback-reason-btn');

    try {
      var savedRaw = localStorage.getItem(storageKey);
      if (savedRaw) {
        var saved = JSON.parse(savedRaw);
        if (saved && (saved.value === 'yes' || saved.value === 'no')) {
          btns.forEach(function (b) {
            b.classList.toggle('selected', b.dataset.value === saved.value);
          });
          if (saved.value === 'no') {
            if (reasonsWrap) reasonsWrap.hidden = false;
            if (saved.reason) {
              reasonBtns.forEach(function (rBtn) {
                rBtn.classList.toggle('selected', rBtn.dataset.reason === saved.reason);
              });
            }
          }
        }
      }
    } catch (e) {}

    function sendFeedback(value, reason) {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ value: value, reason: reason || null, ts: Date.now() }));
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
          reasonBtns.forEach(function (b) { b.classList.remove('selected'); });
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
    var scale = 1;
    var panX = 0;
    var panY = 0;
    var dragging = false;
    var startX = 0;
    var startY = 0;
    var dragMoved = false;

    var toolbar = modal.querySelector('.lightbox-toolbar');
    if (!toolbar) {
      toolbar = document.createElement('div');
      toolbar.className = 'lightbox-toolbar';
      toolbar.innerHTML =
        '<button type="button" class="lightbox-zoom-btn" data-lb-zoom="out" aria-label="Zoom out">-</button>' +
        '<span class="lightbox-zoom-val" data-lb-val>100%</span>' +
        '<button type="button" class="lightbox-zoom-btn" data-lb-zoom="in" aria-label="Zoom in">+</button>' +
        '<button type="button" class="lightbox-zoom-btn" data-lb-zoom="reset" aria-label="Reset zoom">Reset</button>';
      modal.appendChild(toolbar);
    }
    var valEl = toolbar.querySelector('[data-lb-val]');

    function applyTransform() {
      if (!img) return;
      if (scale <= 1) {
        panX = 0;
        panY = 0;
      }
      img.style.transform = 'translate3d(' + panX + 'px, ' + panY + 'px, 0) scale(' + scale + ')';
      img.classList.toggle('is-zoomed', scale > 1);
      if (valEl) valEl.textContent = Math.round(scale * 100) + '%';
    }

    function setZoom(next) {
      scale = Math.max(0.5, Math.min(3.5, Math.round(next * 100) / 100));
      applyTransform();
    }

    function resetZoom() {
      scale = 1;
      panX = 0;
      panY = 0;
      applyTransform();
    }

    toolbar.addEventListener('click', function (e) {
      e.stopPropagation();
      var btn = e.target.closest('[data-lb-zoom]');
      if (!btn) return;
      var act = btn.dataset.lbZoom;
      if (act === 'in') setZoom(scale + 0.25);
      else if (act === 'out') setZoom(scale - 0.25);
      else resetZoom();
    });

    if (img) {
      img.addEventListener('click', function (e) {
        e.stopPropagation();
      });
      img.addEventListener('dblclick', function (e) {
        e.stopPropagation();
        setZoom(scale > 1.05 ? 1 : 2);
      });
      img.addEventListener('pointerdown', function (e) {
        if (scale <= 1) return;
        e.preventDefault();
        dragging = true;
        dragMoved = false;
        startX = e.clientX - panX;
        startY = e.clientY - panY;
        img.classList.add('is-dragging');
        if (img.setPointerCapture) img.setPointerCapture(e.pointerId);
      });
      img.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        dragMoved = true;
        panX = e.clientX - startX;
        panY = e.clientY - startY;
        applyTransform();
      });
      var endDrag = function () {
        if (!dragging) return;
        dragging = false;
        img.classList.remove('is-dragging');
      };
      img.addEventListener('pointerup', endDrag);
      img.addEventListener('pointercancel', endDrag);
    }

    modal.addEventListener('wheel', function (e) {
      if (!modal.classList.contains('open')) return;
      e.preventDefault();
      setZoom(scale + (e.deltaY < 0 ? 0.2 : -0.2));
    }, { passive: false });

    function onModalKey(e) {
      if (!modal.classList.contains('open')) return;
      if (e.key === '+' || e.key === '=') { e.preventDefault(); setZoom(scale + 0.25); }
      else if (e.key === '-') { e.preventDefault(); setZoom(scale - 0.25); }
      else if (e.key === '0') { e.preventDefault(); resetZoom(); }
    }

    function openLb(src, alt, isBlob) {
      if (!img) return;
      if (img.dataset.blobUrl) {
        try { URL.revokeObjectURL(img.dataset.blobUrl); } catch (e) {}
        delete img.dataset.blobUrl;
      }
      resetZoom();
      img.src = src;
      img.alt = alt || '';
      if (isBlob) img.dataset.blobUrl = src;
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', onModalKey);
      releaseFocus = trapFocus(modal, closeLb);
    }

    function closeLb() {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onModalKey);
      resetZoom();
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
      if (e.target === modal && !dragMoved) closeLb();
      dragMoved = false;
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
            pulseElement(wrapper);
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
              detail: { src: url, alt: 'System Flow Diagram (scroll or +/- to zoom)' }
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

  function getRecentSearches() {
    try {
      var raw = localStorage.getItem(RECENT_SEARCH_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
    } catch (e) {
      return [];
    }
  }

  function saveRecentSearch(q) {
    var clean = String(q || '').trim();
    if (clean.length < 2) return;
    try {
      var list = getRecentSearches().filter(function (x) {
        return x.toLowerCase() !== clean.toLowerCase();
      });
      list.unshift(clean);
      localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(list.slice(0, 5)));
    } catch (e) {}
  }

  function clearRecentSearches() {
    try { localStorage.removeItem(RECENT_SEARCH_KEY); } catch (e) {}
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
    var v3QuickJumps = [
      { title: 'Screen Canvas Studio', snippet: '60fps click-through diagrams, live widgets, diff cards, SVG 1.2 Tiny, and window binding', url: '/documentation/screen-canvas', pageTitle: 'v3.0 Highlight', type: 'page' },
      { title: 'Nova-3 STT + 48kHz Flux TTS', snippet: 'Single DEEPGRAM_API_KEY voice stack, Silero ONNX VAD, HinglishNormalizer, Edge-TTS fallback', url: '/documentation/voice', pageTitle: 'v3.0 Highlight', type: 'page' },
      { title: 'Unified Mem0-Style Memory', snippet: 'Atomic memories.jsonl store, 2-stage Extract + Reconcile, and local CPU hybrid RAG', url: '/documentation/memory', pageTitle: 'v3.0 Highlight', type: 'page' },
      { title: 'jarvis doctor & CLI Commands', snippet: 'Local diagnostics table, --tray boot, Windows startup CLI, hotkeys, and live log viewer', url: '/documentation/cli', pageTitle: 'v3.0 Highlight', type: 'page' }
    ];

    function navigateToResult(url) {
      if (!url) return;
      if (input.value.trim()) saveRecentSearch(input.value.trim());
      try {
        var parsed = new URL(url, window.location.origin);
        var samePage = parsed.origin === window.location.origin &&
          normalizePathname(parsed.pathname) === normalizePathname(window.location.pathname);
        if (samePage && parsed.hash) {
          var anchorId = parsed.hash.slice(1);
          closeSearch();
          try { history.pushState(null, '', '#' + anchorId); } catch (err) {}
          scrollToAnchor(anchorId);
          return;
        }
        if (samePage && !parsed.hash) {
          closeSearch();
          window.scrollTo({ top: 0, behavior: scrollBehavior });
          return;
        }
      } catch (e) {}
      closeSearch();
      window.location.href = url;
    }

    function runSearch(rawQuery) {
      var q = rawQuery.trim().toLowerCase();
      var tokens = q ? q.split(/\s+/).filter(Boolean) : [];

      loadSearchIndex().then(function (pages) {
        var scored = [];
        var recentHtml = '';

        if (!tokens.length) {
          var recents = getRecentSearches();
          if (recents.length) {
            recentHtml =
              '<div class="search-section-head"><span>Recent Searches</span><button type="button" class="search-clear-recent" data-clear-recent>Clear</button></div>' +
              '<div class="search-recent-row">' +
              recents.map(function (term) {
                return '<button type="button" class="search-recent-pill" data-recent-term="' + escapeHtml(term) + '">' + escapeHtml(term) + '</button>';
              }).join('') +
              '</div>';
          }
          if (searchCategory === 'all') {
            v3QuickJumps.forEach(function (item) { scored.push(item); });
          }
          pages.forEach(function (p) {
            if (!matchesCategory(p.group, searchCategory)) return;
            if (searchCategory === 'all' && v3QuickJumps.some(function (qItem) { return qItem.url === p.url; })) return;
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
          results.innerHTML = recentHtml + '<div class="search-empty"><svg class="doc-icon" viewBox="0 0 24 24" aria-hidden="true">' + searchIcons.empty + '</svg>No results for "' + escapeHtml(rawQuery) + '"</div>';
          bindRecentHandlers();
          return;
        }

        var listHead = !tokens.length && searchCategory === 'all'
          ? '<div class="search-section-head"><span>Quick Jumps &amp; Pages</span></div>'
          : '';

        results.innerHTML = recentHtml + listHead + scored.map(function (item, i) {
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

        bindRecentHandlers();

        results.querySelectorAll('.search-result').forEach(function (el) {
          el.addEventListener('click', function (e) {
            e.preventDefault();
            navigateToResult(el.getAttribute('href'));
          });
        });
      });
    }

    function bindRecentHandlers() {
      var clearBtn = results.querySelector('[data-clear-recent]');
      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          clearRecentSearches();
          runSearch(input.value);
        });
      }
      results.querySelectorAll('[data-recent-term]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          input.value = btn.dataset.recentTerm || '';
          runSearch(input.value);
          input.focus();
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
          navigateToResult(active.url);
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
        return;
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.target && e.target.matches && e.target.matches('input, textarea, [contenteditable]')) return;
        e.preventDefault();
        if (!modal.classList.contains('open')) openSearch();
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