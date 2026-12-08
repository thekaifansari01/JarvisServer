(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var scrollOpt = reduced ? 'auto' : 'smooth';
  var toastEl = document.getElementById('toast');
  var toastText = document.getElementById('toastText');
  var toastTimer = null;

  function showToast(msg) {
    if (!toastEl || !toastText) return;
    toastText.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error('copy failed'));
      } catch (err) { reject(err); }
    });
  }

  (function () {
    var nav = document.getElementById('nav');
    var toggle = document.getElementById('mobileToggle');
    var linksWrap = document.getElementById('navLinks');
    var pill = document.getElementById('navPill');
    var laser = document.getElementById('navLaser');
    var icon = document.getElementById('menuIcon');
    if (!nav || !linksWrap) return;
    var anchors = Array.prototype.slice.call(linksWrap.querySelectorAll(':scope > a'));
    var activeAnchor = linksWrap.querySelector(':scope > a.active');

    function movePill(target) {
      if (!pill || window.innerWidth <= 768) return;
      if (!target) { pill.classList.remove('ready'); return; }
      var r = target.getBoundingClientRect();
      var p = linksWrap.getBoundingClientRect();
      pill.style.width = r.width + 'px';
      pill.style.transform = 'translateX(' + (r.left - p.left) + 'px)';
      pill.classList.add('ready');
    }

    anchors.forEach(function (a) {
      a.addEventListener('mouseenter', function () { movePill(a); });
      a.addEventListener('focus', function () { movePill(a); });
    });
    linksWrap.addEventListener('mouseleave', function () { movePill(activeAnchor); });
    requestAnimationFrame(function () { movePill(activeAnchor); });

    function setOpen(v) {
      nav.classList.toggle('mobile-open', v);
      if (toggle) toggle.setAttribute('aria-expanded', v ? 'true' : 'false');
      if (icon) icon.innerHTML = v ? '<path d="M6 6l12 12M18 6L6 18"/>' : '<path d="M4 7h16M4 12h16M4 17h16"/>';
    }
    if (toggle) toggle.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!nav.classList.contains('mobile-open')); });
    linksWrap.addEventListener('click', function (e) { if (e.target.closest('a,button')) setOpen(false); });
    document.addEventListener('click', function (e) { if (nav.classList.contains('mobile-open') && !nav.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('mobile-open')) setOpen(false); });

    var raf = null;
    function onScroll() {
      var y = window.scrollY;
      var was = nav.classList.contains('scrolled');
      var now = y > 28;
      if (was !== now) {
        nav.classList.toggle('scrolled', now);
        setTimeout(function () { movePill(activeAnchor); }, 220);
      }
      if (laser) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        laser.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
      }
      raf = null;
    }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(onScroll); }, { passive: true });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 768 && nav.classList.contains('mobile-open')) setOpen(false);
      movePill(activeAnchor);
    });
    onScroll();
  })();

  (function () {
    var btn = document.getElementById('themeToggle');
    var icon = document.getElementById('themeIcon');
    var root = document.documentElement;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!btn) return;
    function apply(theme) {
      root.dataset.jarvisTheme = theme;
      if (meta) meta.setAttribute('content', theme === 'light' ? '#fafaf8' : '#05050a');
      if (icon) {
        icon.innerHTML = theme === 'light'
          ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
          : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
      }
    }
    apply(root.dataset.jarvisTheme || 'dark');
    btn.addEventListener('click', function () {
      var next = root.dataset.jarvisTheme === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('jarvis-theme', next); } catch (e) {}
      apply(next);
    });
  })();

  (function () {
    if (reduced || window.matchMedia('(hover: none)').matches) return;
    document.querySelectorAll('[data-glow]').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--gx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--gy', (e.clientY - r.top) + 'px');
      });
    });
  })();

  (function () {
    var grid = document.getElementById('blogGrid');
    if (!grid) return;
    var searchBar = document.getElementById('searchBar');
    var input = document.getElementById('searchInput');
    var clearBtn = document.getElementById('searchClear');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.post-card'));
    var catBtns = document.querySelectorAll('.cat-btn');
    var matchMeta = document.getElementById('matchMeta');
    var emptyState = document.getElementById('emptyState');
    var resetBtn = document.getElementById('resetFiltersBtn');
    var total = cards.length;
    var activeCat = 'all';

    function applyFilter() {
      var q = (input ? input.value : '').trim().toLowerCase();
      var visible = 0;
      cards.forEach(function (card) {
        var catOk = activeCat === 'all' || card.dataset.cat === activeCat;
        var text = ((card.dataset.search || '') + ' ' + card.textContent).toLowerCase();
        var qOk = !q || text.indexOf(q) !== -1;
        var show = catOk && qOk;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      if (matchMeta) {
        var word = total === 1 ? 'article' : 'articles';
        matchMeta.textContent = 'Showing ' + visible + ' of ' + total + ' ' + word;
      }
      grid.style.display = visible ? '' : 'none';
      if (emptyState) emptyState.classList.toggle('show', visible === 0);
      if (window.setJarvisState) {
        if (q) window.setJarvisState(visible === 0 ? 'interrupt' : 'thinking', 480);
        else window.setJarvisState('idle', 480);
      }
    }

    function resetFilters() {
      activeCat = 'all';
      if (input) input.value = '';
      if (searchBar) searchBar.classList.remove('has-val');
      catBtns.forEach(function (b) {
        var isAll = b.dataset.cat === 'all';
        b.classList.toggle('active', isAll);
        b.setAttribute('aria-selected', isAll ? 'true' : 'false');
      });
      applyFilter();
    }

    if (input) {
      input.addEventListener('input', function () {
        if (searchBar) searchBar.classList.toggle('has-val', input.value.length > 0);
        applyFilter();
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          if (input.value) {
            input.value = '';
            if (searchBar) searchBar.classList.remove('has-val');
            applyFilter();
          } else {
            input.blur();
          }
        }
      });
    }

    if (clearBtn && input) {
      clearBtn.addEventListener('click', function () {
        input.value = '';
        if (searchBar) searchBar.classList.remove('has-val');
        applyFilter();
        input.focus();
      });
    }

    if (resetBtn) resetBtn.addEventListener('click', resetFilters);

    catBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCat = btn.dataset.cat;
        catBtns.forEach(function (b) {
          var a = b === btn;
          b.classList.toggle('active', a);
          b.setAttribute('aria-selected', a ? 'true' : 'false');
        });
        applyFilter();
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      e.preventDefault();
      if (input) { input.focus(); input.select(); }
    });
  })();

  (function () {
    var headings = document.querySelectorAll('.prose [id]');
    var tocLinks = document.querySelectorAll('[data-toc]');
    if (!headings.length || !tocLinks.length || typeof IntersectionObserver === 'undefined') return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        tocLinks.forEach(function (l) { l.classList.toggle('active', l.dataset.toc === e.target.id); });
      });
    }, { rootMargin: '-24% 0px -66% 0px' });
    headings.forEach(function (h) { io.observe(h); });
  })();

  (function () {
    document.querySelectorAll('.anchor-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.hash;
        if (!id) return;
        var url = window.location.origin + window.location.pathname + '#' + id;
        try { history.replaceState(null, '', '#' + id); } catch (e) {}
        copyText(url).then(function () { showToast('Section link copied'); }).catch(function () {});
      });
    });

    var shareBtn = document.getElementById('copyPostLink');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        var url = window.location.origin + window.location.pathname;
        copyText(url).then(function () { showToast('Article link copied'); }).catch(function () {});
      });
    }

    document.querySelectorAll('.copy-trigger').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var box = btn.closest('.code-box');
        var pre = box ? box.querySelector('pre') : null;
        var text = btn.dataset.copy || (pre ? pre.textContent : '');
        if (!text) return;
        var orig = btn.textContent;
        copyText(text).then(function () {
          btn.classList.add('copied');
          btn.textContent = 'Copied';
          showToast(btn.dataset.toast || 'Code copied');
          clearTimeout(btn._t);
          btn._t = setTimeout(function () { btn.classList.remove('copied'); btn.textContent = orig; }, 1800);
        }).catch(function () {});
      });
    });

    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href');
        if (!href || href === '#') return;
        var t = document.querySelector(href);
        if (!t) return;
        e.preventDefault();
        window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + window.scrollY - 82), behavior: scrollOpt });
      });
    });

    var backTop = document.getElementById('backTop');
    if (backTop) backTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: scrollOpt }); });
  })();

  (function () {
    var lb = document.getElementById('lightbox');
    var img = document.getElementById('lightboxImg');
    var cap = document.getElementById('lightboxCap');
    var closeBtn = document.getElementById('lightboxClose');
    if (!lb || !img) return;
    function closeLb() { lb.classList.remove('open'); }
    document.addEventListener('click', function (e) {
      var target = e.target.closest('img[data-zoom]');
      if (!target) return;
      img.src = target.src;
      img.alt = target.alt || '';
      if (cap) cap.textContent = target.alt || '';
      lb.classList.add('open');
    });
    if (closeBtn) closeBtn.addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('open')) closeLb(); });
  })();

  (function () {
    var backdrop = document.getElementById('paletteBackdrop');
    var popup = document.getElementById('inputPopup');
    var modeEl = document.getElementById('popupMode');
    var input = document.getElementById('popupInput');
    var send = document.getElementById('popupSend');
    var prompts = document.getElementById('popupPrompts');
    var out = document.getElementById('popupOut');
    if (!backdrop || !popup || !input || !out || !prompts) return;
    var defaultPromptsHTML = prompts.innerHTML;
    var awaitingClarify = false;

    function bindPromptButtons() {
      prompts.querySelectorAll('.sample-q').forEach(function (btn) {
        btn.addEventListener('click', function () { input.value = btn.dataset.q; runQ(btn.dataset.q); });
      });
    }
    function resetPaletteState() {
      awaitingClarify = false;
      popup.classList.remove('clarify');
      modeEl.textContent = 'INPUT POPUP · COMMAND MODE (Ctrl+Shift+J)';
      input.placeholder = 'Type a command or pick a sample below...';
      prompts.innerHTML = defaultPromptsHTML;
      bindPromptButtons();
    }
    function syncPopupBrand(st) {
      if (window.setJarvisGroup) window.setJarvisGroup('popup', st, 480);
      if (window.setJarvisState) window.setJarvisState(st, 480);
    }
    function openP() { backdrop.classList.add('open'); syncPopupBrand('listening'); setTimeout(function () { input.focus(); }, 60); }
    function closeP() { backdrop.classList.remove('open'); resetPaletteState(); syncPopupBrand('idle'); }

    function runQ(raw) {
      var q = (raw || input.value || '').trim();
      if (!q) return;
      var safe = q.replace(/</g, '&lt;');
      if (awaitingClarify) {
        awaitingClarify = false;
        popup.classList.remove('clarify');
        modeEl.textContent = 'AGENTICBRAIN · RESUMED IN-PLACE';
        out.innerHTML = '◆ Confirmed_Facts pinned: target="' + safe + '"<br/>▶ Resumed Step 03/50 without restarting · STT unmuted<br/>✓ Deployed build to ' + safe + ' · Typing Popup notified';
        out.classList.add('show');
        input.value = '';
        input.placeholder = 'Type a command or pick a sample below...';
        prompts.innerHTML = defaultPromptsHTML;
        bindPromptButtons();
        syncPopupBrand('verified');
        return;
      }
      var low = q.toLowerCase();
      popup.classList.remove('clarify');
      if (low.indexOf('deploy') !== -1 || low.indexOf('server') !== -1) {
        awaitingClarify = true;
        popup.classList.add('clarify');
        modeEl.textContent = 'CLARIFICATION MODE · ask_user PAUSED LOOP';
        out.innerHTML = '◆ Router → AGENTIC (0.79s)<br/>ask_user: "Target environment missing — deploy to staging or production?"<br/>Loop timeout paused · background STT muted · reply below to resume';
        input.value = '';
        input.placeholder = 'Reply to ask_user (e.g. staging or production)...';
        prompts.innerHTML = '<button type="button" class="sample-q" data-q="staging">Reply: staging</button><button type="button" class="sample-q" data-q="production">Reply: production</button>';
        bindPromptButtons();
        syncPopupBrand('listening');
        input.focus();
      } else if (low.indexOf('email') !== -1 || low.indexOf('whatsapp') !== -1 || low.indexOf('telegram') !== -1) {
        modeEl.textContent = 'AGENT PANEL · HITL CONSENT GATE';
        out.innerHTML = '◆ Router → AGENTIC · email_action queued<br/>ZMQ :5556 raised recipient-locked HITL card (90s TTL)<br/>Press Ctrl+Enter to send or Esc to abort — never auto-approved';
        syncPopupBrand('hitl');
      } else {
        modeEl.textContent = 'FASTBRAIN · STATELESS EXECUTION';
        out.innerHTML = '◆ Router → FASTBRAIN (0.68s)<br/>system_controller: executed "' + safe + '"<br/>Completed in 1.1s · Typing Popup synced with TTS';
        syncPopupBrand('fast');
      }
      out.classList.add('show');
    }

    bindPromptButtons();
    document.querySelectorAll('.open-palette').forEach(function (el) { el.addEventListener('click', openP); });
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closeP(); });
    send.addEventListener('click', function () { runQ(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); runQ(); }
      else if (e.key === 'Escape') closeP();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && backdrop.classList.contains('open')) { closeP(); return; }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        if (backdrop.classList.contains('open')) closeP(); else openP();
      }
    });
  })();

  (function () {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      els.forEach(function (e) { e.classList.add('visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    els.forEach(function (e) { io.observe(e); });
  })();
})();