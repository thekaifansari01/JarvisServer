(function () {
  'use strict';

  var OUTER_N = 64;
  var INNER_N = 32;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var STATES = {
    idle: {
      colors: ['#00f0ff', '#0066ff', '#a855f7'],
      paths: [
        'M168 24 L348 14 Q298 44 252 60 L204 92 L168 24 Z',
        'M348 14 C338 72 338 176 340 272 L298 232 L298 136 L260 186 L260 92 L302 58 C314 38 330 24 348 14 Z',
        'M172 110 C84 94 12 152 12 232 C12 310 70 350 132 346 C76 330 38 286 38 230 C38 164 98 118 172 110 Z',
        'M128 326 C74 322 46 280 46 230 C46 156 98 112 156 114 C194 115 224 138 258 172 L352 266 C392 306 434 300 456 266 C446 314 402 344 352 328 C316 316 288 288 216 214 C188 186 168 164 146 160 C104 154 78 188 78 230 C78 274 100 308 128 326 Z',
        'M346 114 C420 94 500 150 500 228 C500 302 448 354 386 348 C442 336 476 292 476 228 C476 164 412 122 346 138 L346 168 C402 152 450 184 450 236 C450 290 416 326 370 332 C410 318 432 284 432 236 C432 192 396 170 346 184 Z',
        'M228 234 L256 262 L176 346 C176 392 204 414 234 408 C256 404 260 378 260 342 L260 276 L300 314 L336 342 C332 422 282 478 216 478 C154 478 110 426 108 352 Z'
      ]
    },
    listening: {
      colors: ['#0a84ff', '#00d4ff', '#38bdf8'],
      paths: [
        'M96 196 C96 178 134 178 134 196 L134 304 C134 322 96 322 96 304 Z',
        'M166 138 C166 120 204 120 204 138 L204 362 C204 380 166 380 166 362 Z',
        'M237 92 C237 74 275 74 275 92 L275 408 C275 426 237 426 237 408 Z',
        'M308 138 C308 120 346 120 346 138 L346 362 C346 380 308 380 308 362 Z',
        'M378 196 C378 178 416 178 416 196 L416 304 C416 322 378 322 378 304 Z',
        'M82 444 L430 444 C442 444 442 466 430 466 L82 466 C70 466 70 444 82 444 Z'
      ]
    },
    fast: {
      colors: ['#00f0ff', '#bae6fd', '#0284c7'],
      paths: [
        'M286 30 L416 30 L330 198 L216 198 Z',
        'M154 226 L388 226 L326 300 L108 300 Z',
        'M256 260 L356 260 L212 486 L246 312 L176 312 Z',
        'M92 126 L210 126 L186 164 L68 164 Z',
        'M354 340 L446 340 L424 378 L332 378 Z',
        'M256 184 L306 234 L256 284 L206 234 Z'
      ]
    },
    thinking: {
      colors: ['#bf5af2', '#6366f1', '#00d4ff'],
      paths: [
        'M256 36 C284 36 306 134 306 256 C306 378 284 476 256 476 C228 476 206 378 206 256 C206 134 228 36 256 36 Z M256 76 C240 76 228 156 228 256 C228 356 240 436 256 436 C272 436 284 356 284 256 C284 156 272 76 256 76 Z',
        'M70 148 C84 124 180 154 284 214 C388 274 456 342 442 366 C428 390 332 360 228 300 C124 240 56 172 70 148 Z M104 168 C96 182 158 234 242 282 C326 330 402 356 410 342 C418 328 356 276 272 228 C188 180 112 154 104 168 Z',
        'M442 148 C456 172 388 240 284 300 C180 360 84 390 70 366 C56 342 124 274 228 214 C332 154 428 124 442 148 Z M408 168 C400 154 324 180 240 228 C156 276 94 328 102 342 C110 356 186 330 270 282 C354 234 416 182 408 168 Z',
        'M166 174 L196 204 L166 234 L136 204 Z',
        'M346 278 L376 308 L346 338 L316 308 Z',
        'M256 196 L316 256 L256 316 L196 256 Z'
      ]
    },
    interrupt: {
      colors: ['#f59e0b', '#fbbf24', '#00d4ff'],
      paths: [
        'M116 212 C136 124 218 70 306 86 C356 96 396 126 420 168 L378 190 C360 158 330 136 294 128 C230 116 170 156 156 220 Z',
        'M426 104 L438 202 L344 190 Z',
        'M396 300 C376 388 294 442 206 426 C156 416 116 386 92 344 L134 322 C152 354 182 376 218 384 C282 396 342 356 356 292 Z',
        'M86 408 L74 310 L168 322 Z',
        'M256 196 L310 250 L256 250 L202 250 Z',
        'M202 262 L310 262 L256 316 Z'
      ]
    },
    hitl: {
      colors: ['#10b981', '#34d399', '#047857'],
      paths: [
        'M170 210 L170 144 C170 84 208 46 256 46 C304 46 342 84 342 144 L342 210 L306 210 L306 144 C306 106 284 82 256 82 C228 82 206 106 206 144 L206 210 Z',
        'M138 214 L374 214 L398 238 L398 430 L368 460 L144 460 L114 430 L114 238 Z',
        'M114 238 L150 238 L150 430 L114 430 Z',
        'M362 238 L398 238 L398 430 L362 430 Z',
        'M176 244 L336 244 L336 268 L176 268 Z',
        'M256 296 C276 296 290 310 290 330 C290 344 282 356 272 362 L280 416 L232 416 L240 362 C230 356 222 344 222 330 C222 310 236 296 256 296 Z'
      ]
    },
    verified: {
      colors: ['#30d158', '#10b981', '#00d4ff'],
      paths: [
        'M86 176 L86 96 L166 96 L166 130 L120 130 L120 176 Z',
        'M346 96 L426 96 L426 176 L392 176 L392 130 L346 130 Z',
        'M86 336 L120 336 L120 382 L166 382 L166 416 L86 416 Z',
        'M392 336 L426 336 L426 416 L346 416 L346 382 L392 382 Z',
        'M142 264 L182 224 L238 280 L238 352 Z',
        'M238 280 L368 150 L408 190 L238 360 Z'
      ]
    }
  };

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var samplerPath = null;
  var stateCache = {};
  var instances = [];
  var instanceByEl = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  var visibilityObserver = null;
  var uidSeed = 0;
  var rafId = null;
  var lastFrameTime = performance.now();

  function ensureObserver() {
    if (visibilityObserver || typeof IntersectionObserver === 'undefined') return;
    visibilityObserver = new IntersectionObserver(function (entries) {
      var anyVisible = false;
      for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        var inst = instanceByEl ? instanceByEl.get(entry.target) : null;
        if (inst) {
          inst.visible = entry.isIntersecting;
          if (inst.visible) anyVisible = true;
        }
      }
      if (anyVisible && !document.hidden && !reduced && !rafId) {
        startLoop();
      }
    }, { rootMargin: '80px' });
  }

  function ensureSampler() {
    if (samplerPath) return;
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 512 512');
    svg.style.cssText = 'position:fixed;left:-9999px;width:0;height:0;pointer-events:none';
    samplerPath = document.createElementNS(SVG_NS, 'path');
    svg.appendChild(samplerPath);
    document.body.appendChild(svg);
  }

  function signedArea(pts) {
    var a = 0;
    var n = pts.length;
    for (var i = 0; i < n; i++) {
      var p1 = pts[i];
      var p2 = pts[(i + 1) % n];
      a += p1[0] * p2[1] - p2[0] * p1[1];
    }
    return a * 0.5;
  }

  function computeCentroid(pts) {
    var sx = 0;
    var sy = 0;
    for (var i = 0; i < pts.length; i++) {
      sx += pts[i][0];
      sy += pts[i][1];
    }
    return [sx / pts.length, sy / pts.length];
  }

  function sampleContour(d, count) {
    ensureSampler();
    samplerPath.setAttribute('d', d);
    var len = samplerPath.getTotalLength() || 1;
    var pts = new Array(count);
    for (var i = 0; i < count; i++) {
      var pt = samplerPath.getPointAtLength((i / count) * len);
      pts[i] = [pt.x, pt.y];
    }
    if (signedArea(pts) < 0) pts.reverse();
    return pts;
  }

  function collapseToCentroid(cx, cy, count) {
    var pts = new Array(count);
    for (var i = 0; i < count; i++) pts[i] = [cx, cy];
    return pts;
  }

  function getStateData(key) {
    if (!stateCache[key]) {
      stateCache[key] = STATES[key].paths.map(function (d) {
        var subpaths = d.trim().match(/[Mm][^Mm]*/g) || [d];
        var outer = sampleContour(subpaths[0], OUTER_N);
        var centroid = computeCentroid(outer);
        var hasHole = subpaths.length > 1;
        var inner = hasHole ? sampleContour(subpaths[1], INNER_N) : null;
        return { outer: outer, inner: inner, hasHole: hasHole, centroid: centroid };
      });
    }
    return stateCache[key];
  }

  function cloneRing(ring) {
    return ring.map(function (p) { return [p[0], p[1]]; });
  }

  function alignRing(fromPts, toPts) {
    var n = fromPts.length;
    var step = n >= 64 ? 4 : 2;
    var bestOffset = 0;
    var bestDist = Infinity;
    for (var offset = 0; offset < n; offset += 2) {
      var dist = 0;
      for (var i = 0; i < n; i += step) {
        var a = fromPts[i];
        var b = toPts[(i + offset) % n];
        var dx = a[0] - b[0];
        var dy = a[1] - b[1];
        dist += dx * dx + dy * dy;
      }
      if (dist < bestDist) {
        bestDist = dist;
        bestOffset = offset;
      }
    }
    if (bestOffset === 0) return toPts;
    var shifted = new Array(n);
    for (var j = 0; j < n; j++) shifted[j] = toPts[(j + bestOffset) % n];
    return shifted;
  }

  function ringToD(pts) {
    var out = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      out += ' L' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1);
    }
    return out + ' Z';
  }

  function layerToD(layer) {
    if (layer.hasHole && layer.inner) {
      return ringToD(layer.outer) + ' ' + ringToD(layer.inner);
    }
    return ringToD(layer.outer);
  }

  function hexToRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(function (v) {
      return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    }).join('');
  }

  function lerpColor(aHex, bHex, t) {
    var a = hexToRgb(aHex);
    var b = hexToRgb(bHex);
    return rgbToHex(
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t
    );
  }

  function easeInOutQuint(t) {
    return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
  }

  function transformRing(pts, cx, cy, angle, sx, sy, tx, ty) {
    var cos = Math.cos(angle);
    var sin = Math.sin(angle);
    var out = new Array(pts.length);
    for (var i = 0; i < pts.length; i++) {
      var dx = (pts[i][0] - cx) * sx;
      var dy = (pts[i][1] - cy) * sy;
      out[i] = [cx + dx * cos - dy * sin + tx, cy + dx * sin + dy * cos + ty];
    }
    return out;
  }

  function transformLayer(layer, cx, cy, angle, sx, sy, tx, ty) {
    var cos = Math.cos(angle);
    var sin = Math.sin(angle);
    var outer = transformRing(layer.outer, cx, cy, angle, sx, sy, tx, ty);
    var inner = layer.hasHole && layer.inner ? transformRing(layer.inner, cx, cy, angle, sx, sy, tx, ty) : null;
    var cdx = (layer.centroid[0] - cx) * sx;
    var cdy = (layer.centroid[1] - cy) * sy;
    return {
      outer: outer,
      inner: inner,
      hasHole: layer.hasHole,
      centroid: [cx + cdx * cos - cdy * sin + tx, cy + cdx * sin + cdy * cos + ty]
    };
  }

  function animateStateLayers(stateKey, phase, smoothSettle) {
    var base = getStateData(stateKey);
    var out = new Array(6);

    if (smoothSettle < 0.0005) return base;

    if (stateKey === 'idle') {
      var dy = Math.sin(phase * 1.4) * 5.0 * smoothSettle;
      var w = Math.sin(phase * 1.65) * smoothSettle;
      var c = (1 - Math.cos(phase * 1.65)) * 0.5 * smoothSettle;
      out[0] = transformLayer(base[0], 256, 52, 0, 1, 1, w * 1.8, dy - c * 2.2);
      out[1] = transformLayer(base[1], 304, 144, 0, 1, 1, c * 1.4, dy);
      out[2] = transformLayer(base[2], 92, 228, 0, 1 + 0.018 * w, 1 + 0.018 * w, -w * 2.6, dy);
      out[3] = transformLayer(base[3], 256, 228, 0, 1 + 0.014 * c, 1 + 0.014 * c, 0, dy);
      out[4] = transformLayer(base[4], 420, 228, 0, 1 - 0.018 * w, 1 - 0.018 * w, w * 2.6, dy);
      out[5] = transformLayer(base[5], 222, 356, 0, 1, 1, 0, dy + Math.sin(phase * 1.4 + 0.55) * 2.4 * smoothSettle);
      return out;
    }

    if (stateKey === 'listening') {
      var speechEnv = 0.44 + 0.56 * Math.pow(0.5 + 0.5 * Math.sin(phase * 2.2) * Math.cos(phase * 0.85), 1.2);
      var freqs = [4.6, 6.1, 5.2, 6.4, 4.9];
      var phases = [0.0, 1.15, 2.35, 3.5, 4.75];
      for (var i = 0; i < 5; i++) {
        var osc = 0.5 + 0.5 * Math.sin(phase * freqs[i] + phases[i]) * Math.cos(phase * 1.7 + i * 0.7);
        var sy = 1 + ((0.44 + 0.74 * osc * speechEnv) - 1) * smoothSettle;
        out[i] = transformLayer(base[i], base[i].centroid[0], 250, 0, 1, sy, 0, 0);
      }
      var baseSx = 1 + (speechEnv - 0.65) * 0.09 * smoothSettle;
      var baseTy = Math.sin(phase * 5.2) * 2 * speechEnv * smoothSettle;
      out[5] = transformLayer(base[5], 256, 455, 0, baseSx, 1, 0, baseTy);
      return out;
    }

    if (stateKey === 'fast') {
      var surge = Math.pow(0.5 + 0.5 * Math.sin(phase * 5.2 - Math.PI * 0.5), 3) * smoothSettle;
      var vx = surge * 5.8;
      var vy = -surge * 6.8;
      var sc = 1 + surge * 0.028;
      out[0] = transformLayer(base[0], 256, 256, 0, sc, sc, vx, vy);
      out[1] = transformLayer(base[1], 256, 256, 0, sc, sc, vx * 0.8, vy * 0.8);
      out[2] = transformLayer(base[2], 256, 256, 0, sc, sc, vx * 1.1, vy * 1.1);
      var s1 = (Math.sin(phase * 5.2) + 0.25 * Math.sin(phase * 10.4)) * 16 * smoothSettle;
      var s2 = (Math.sin(phase * 5.2 + Math.PI) + 0.25 * Math.sin(phase * 10.4)) * 16 * smoothSettle;
      out[3] = transformLayer(base[3], base[3].centroid[0], base[3].centroid[1], 0, 1 + 0.08 * surge, 1, s1, -s1 * 0.12);
      out[4] = transformLayer(base[4], base[4].centroid[0], base[4].centroid[1], 0, 1 + 0.08 * surge, 1, s2, -s2 * 0.12);
      out[5] = transformLayer(base[5], 256, 234, surge * 0.2, 1 + 0.12 * surge, 1 + 0.12 * surge, vx * 0.6, vy * 0.6);
      return out;
    }

    if (stateKey === 'thinking') {
      var orbit = phase * 0.56;
      for (var t = 0; t < 3; t++) {
        var b = 1 + 0.022 * Math.sin(phase * 2.5 + t * 2.094) * smoothSettle;
        out[t] = transformLayer(base[t], 256, 256, orbit, b, b, 0, 0);
      }
      var nodeOrbit = -phase * 0.84;
      for (var n = 3; n < 5; n++) {
        var pulse = 1 + 0.09 * Math.sin(phase * 3.4 + n * Math.PI) * smoothSettle;
        var p1 = transformLayer(base[n], base[n].centroid[0], base[n].centroid[1], 0, pulse, pulse, 0, 0);
        out[n] = transformLayer(p1, 256, 256, nodeOrbit, 1, 1, 0, 0);
      }
      var coreScale = 1 + 0.095 * Math.sin(phase * 3.3) * smoothSettle;
      var coreRot = Math.sin(phase * 1.65) * 0.16 * smoothSettle;
      out[5] = transformLayer(base[5], 256, 256, coreRot, coreScale, coreScale, 0, 0);
      return out;
    }

    if (stateKey === 'interrupt') {
      var spin = phase * 1.18 + 0.24 * Math.sin(phase * 2.36);
      for (var r = 0; r < 4; r++) {
        out[r] = transformLayer(base[r], 256, 256, spin, 1, 1, 0, 0);
      }
      var sep = 5.5 * (0.5 - 0.5 * Math.cos(phase * 2.36)) * smoothSettle;
      var pivRot = -0.18 * Math.sin(phase * 2.36) * smoothSettle;
      out[4] = transformLayer(base[4], 256, 256, pivRot, 1, 1, 0, -sep);
      out[5] = transformLayer(base[5], 256, 256, pivRot, 1, 1, 0, sep);
      return out;
    }

    if (stateKey === 'hitl') {
      var clamp = Math.pow(0.5 + 0.5 * Math.sin(phase * 2.0 - Math.PI * 0.5), 4) * smoothSettle;
      var keyPulse = 1 + 0.065 * Math.sin(phase * 2.7) * smoothSettle;
      out[0] = transformLayer(base[0], 256, 128, 0, 1, 1, 0, clamp * 6.5);
      out[1] = transformLayer(base[1], 256, 337, 0, 1 - clamp * 0.012, 1 - clamp * 0.012, 0, 0);
      out[2] = transformLayer(base[2], 132, 334, 0, 1, 1, clamp * 5.2, 0);
      out[3] = transformLayer(base[3], 380, 334, 0, 1, 1, -clamp * 5.2, 0);
      out[4] = transformLayer(base[4], 256, 256, 0, 1 + clamp * 0.04, 1, 0, 0);
      out[5] = transformLayer(base[5], 256, 354, 0, keyPulse, keyPulse, 0, 0);
      return out;
    }

    var lock = (0.5 - 0.5 * Math.cos(phase * 2.0)) * smoothSettle;
    var inset = lock * 7.2;
    out[0] = transformLayer(base[0], 126, 136, 0, 1, 1, inset, inset);
    out[1] = transformLayer(base[1], 386, 136, 0, 1, 1, -inset, inset);
    out[2] = transformLayer(base[2], 126, 376, 0, 1, 1, inset, -inset);
    out[3] = transformLayer(base[3], 386, 376, 0, 1, 1, -inset, -inset);
    var checkLift = -Math.sin(phase * 2.0) * 3.8 * smoothSettle;
    var checkScale = 1 + 0.025 * lock;
    out[4] = transformLayer(base[4], 256, 260, 0, checkScale, checkScale, 0, checkLift);
    out[5] = transformLayer(base[5], 256, 260, 0, checkScale, checkScale, 0, checkLift);
    return out;
  }

  function applyInstanceFrame(inst, dList, colors) {
    for (var i = 0; i < 6; i++) {
      inst.layers[i].setAttribute('d', dList[i]);
    }
    inst.s1.setAttribute('stop-color', colors[0]);
    inst.s2.setAttribute('stop-color', colors[1]);
    inst.s3.setAttribute('stop-color', colors[2]);
    inst.s1b.setAttribute('stop-color', colors[0]);
    inst.s2b.setAttribute('stop-color', colors[1]);
    inst.s3b.setAttribute('stop-color', colors[2]);
  }

  function mountElement(el) {
    if (!el || el.dataset.jarvisMounted === '1') return;
    el.dataset.jarvisMounted = '1';

    var initKey = STATES[el.dataset.jarvisInit] ? el.dataset.jarvisInit : 'idle';
    var group = el.dataset.jarvisGroup || 'global';
    var uid = ++uidSeed;
    var g1 = 'jbg1-' + uid;
    var g2 = 'jbg2-' + uid;
    var init = STATES[initKey];

    el.innerHTML = '<svg viewBox="0 0 512 512" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="display:block;overflow:visible">' +
      '<defs>' +
      '<linearGradient id="' + g1 + '" x1="16" y1="16" x2="496" y2="496" gradientUnits="userSpaceOnUse">' +
      '<stop class="s1" offset="0%" stop-color="' + init.colors[0] + '"/>' +
      '<stop class="s2" offset="52%" stop-color="' + init.colors[1] + '"/>' +
      '<stop class="s3" offset="100%" stop-color="' + init.colors[2] + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + g2 + '" x1="496" y1="16" x2="16" y2="496" gradientUnits="userSpaceOnUse">' +
      '<stop class="s3b" offset="0%" stop-color="' + init.colors[2] + '"/>' +
      '<stop class="s2b" offset="52%" stop-color="' + init.colors[1] + '"/>' +
      '<stop class="s1b" offset="100%" stop-color="' + init.colors[0] + '"/>' +
      '</linearGradient>' +
      '</defs>' +
      init.paths.map(function (d, i) {
        return '<path class="jl" fill-rule="evenodd" d="' + d + '" fill="url(#' + (i % 2 === 0 ? g1 : g2) + ')" stroke="rgba(6,8,18,0.52)" stroke-width="1.15" stroke-linejoin="round"/>';
      }).join('') +
      '</svg>';

    var svg = el.querySelector('svg');
    var inst = {
      el: el,
      group: group,
      visible: true,
      layers: Array.prototype.slice.call(svg.querySelectorAll('.jl')),
      s1: svg.querySelector('.s1'),
      s2: svg.querySelector('.s2'),
      s3: svg.querySelector('.s3'),
      s1b: svg.querySelector('.s1b'),
      s2b: svg.querySelector('.s2b'),
      s3b: svg.querySelector('.s3b'),
      state: initKey,
      morphing: false,
      morphStart: 0,
      morphDur: 580,
      morphFrom: null,
      morphTo: null,
      morphHasHole: [false, false, false, false, false, false],
      morphFromCols: init.colors.slice(),
      morphToCols: init.colors.slice(),
      renderedLayers: getStateData(initKey),
      currentColors: init.colors.slice(),
      enteredAt: performance.now(),
      phase: 0
    };
    instances.push(inst);
    if (instanceByEl) instanceByEl.set(el, inst);
    ensureObserver();
    if (visibilityObserver) visibilityObserver.observe(el);
  }

  function morphInstance(inst, targetKey, ms) {
    if (!STATES[targetKey] || inst.state === targetKey) return;

    if (reduced || !inst.visible) {
      inst.state = targetKey;
      inst.morphing = false;
      inst.renderedLayers = getStateData(targetKey);
      inst.currentColors = STATES[targetKey].colors.slice();
      applyInstanceFrame(inst, STATES[targetKey].paths, inst.currentColors);
      return;
    }

    var currentSource = inst.renderedLayers || getStateData(inst.state);
    var targetData = getStateData(targetKey);
    var fromArr = new Array(6);
    var toArr = new Array(6);
    var holeFlags = new Array(6);

    for (var i = 0; i < 6; i++) {
      var fLayer = currentSource[i];
      var tLayer = targetData[i];
      var fOuter = cloneRing(fLayer.outer);
      var tOuter = alignRing(fOuter, tLayer.outer);
      var needsHole = Boolean(fLayer.hasHole || tLayer.hasHole);
      holeFlags[i] = needsHole;

      var fInner = null;
      var tInner = null;
      if (needsHole) {
        fInner = fLayer.hasHole && fLayer.inner
          ? cloneRing(fLayer.inner)
          : collapseToCentroid(fLayer.centroid[0], fLayer.centroid[1], INNER_N);
        tInner = tLayer.hasHole && tLayer.inner
          ? (fLayer.hasHole && fLayer.inner ? alignRing(fInner, tLayer.inner) : cloneRing(tLayer.inner))
          : collapseToCentroid(tLayer.centroid[0], tLayer.centroid[1], INNER_N);
      }

      fromArr[i] = { outer: fOuter, inner: fInner, hasHole: needsHole, centroid: fLayer.centroid.slice() };
      toArr[i] = { outer: tOuter, inner: tInner, hasHole: needsHole, centroid: tLayer.centroid.slice() };
    }

    inst.state = targetKey;
    inst.morphFrom = fromArr;
    inst.morphTo = toArr;
    inst.morphHasHole = holeFlags;
    inst.morphFromCols = inst.currentColors.slice();
    inst.morphToCols = STATES[targetKey].colors.slice();
    inst.morphStart = performance.now();
    inst.morphDur = typeof ms === 'number' ? ms : 580;
    inst.morphing = true;
    startLoop();
  }

  function stepInstance(inst, now, dt) {
    var frameLayers;
    var frameD;
    var frameCols;

    if (inst.morphing) {
      var globalRaw = Math.min(1, (now - inst.morphStart) / inst.morphDur);
      var swirl = Math.sin(globalRaw * Math.PI) * 0.068;
      var pull = 1 - Math.sin(globalRaw * Math.PI) * 0.028;

      frameLayers = new Array(6);
      frameD = new Array(6);

      for (var i = 0; i < 6; i++) {
        var layerDelay = i * 0.032;
        var localRaw = Math.max(0, Math.min(1, (globalRaw - layerDelay) / (1 - 5 * 0.032)));
        var t = easeInOutQuint(localRaw);
        var fL = inst.morphFrom[i];
        var tL = inst.morphTo[i];
        var cos = Math.cos(swirl * (i % 2 === 0 ? 1 : -0.7));
        var sin = Math.sin(swirl * (i % 2 === 0 ? 1 : -0.7));

        var outer = new Array(OUTER_N);
        for (var j = 0; j < OUTER_N; j++) {
          var lx = fL.outer[j][0] + (tL.outer[j][0] - fL.outer[j][0]) * t;
          var ly = fL.outer[j][1] + (tL.outer[j][1] - fL.outer[j][1]) * t;
          var dx = (lx - 256) * pull;
          var dy = (ly - 256) * pull;
          outer[j] = [256 + dx * cos - dy * sin, 256 + dx * sin + dy * cos];
        }

        var inner = null;
        if (inst.morphHasHole[i]) {
          inner = new Array(INNER_N);
          for (var h = 0; h < INNER_N; h++) {
            var hlx = fL.inner[h][0] + (tL.inner[h][0] - fL.inner[h][0]) * t;
            var hly = fL.inner[h][1] + (tL.inner[h][1] - fL.inner[h][1]) * t;
            var hdx = (hlx - 256) * pull;
            var hdy = (hly - 256) * pull;
            inner[h] = [256 + hdx * cos - hdy * sin, 256 + hdx * sin + hdy * cos];
          }
        }

        var cx = fL.centroid[0] + (tL.centroid[0] - fL.centroid[0]) * t;
        var cy = fL.centroid[1] + (tL.centroid[1] - fL.centroid[1]) * t;
        frameLayers[i] = { outer: outer, inner: inner, hasHole: inst.morphHasHole[i], centroid: [cx, cy] };
        frameD[i] = layerToD(frameLayers[i]);
      }

      var colorT = easeInOutQuint(globalRaw);
      frameCols = [
        lerpColor(inst.morphFromCols[0], inst.morphToCols[0], colorT),
        lerpColor(inst.morphFromCols[1], inst.morphToCols[1], colorT),
        lerpColor(inst.morphFromCols[2], inst.morphToCols[2], colorT)
      ];

      if (globalRaw >= 1) {
        inst.morphing = false;
        inst.enteredAt = now;
        inst.phase = 0;
        frameLayers = getStateData(inst.state);
        frameD = STATES[inst.state].paths;
        frameCols = inst.morphToCols.slice();
      }
    } else {
      var settleRaw = Math.min(1, (now - inst.enteredAt) / 360);
      var smoothSettle = settleRaw * settleRaw * (3 - 2 * settleRaw);
      inst.phase += dt * smoothSettle;
      frameLayers = animateStateLayers(inst.state, inst.phase, smoothSettle);
      frameD = frameLayers.map(layerToD);
      frameCols = STATES[inst.state].colors;
    }

    inst.renderedLayers = frameLayers;
    inst.currentColors = frameCols;
    applyInstanceFrame(inst, frameD, frameCols);
  }

  function loop(now) {
    if (document.hidden) {
      rafId = null;
      return;
    }
    var dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) * 0.001));
    lastFrameTime = now;
    var activeCount = 0;
    for (var k = 0; k < instances.length; k++) {
      if (!instances[k].visible) continue;
      activeCount++;
      stepInstance(instances[k], now, dt);
    }
    if (activeCount === 0) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (reduced || rafId || !instances.length) return;
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function mountAll() {
    var nodes = document.querySelectorAll('[data-jarvis-logo]');
    for (var i = 0; i < nodes.length; i++) {
      mountElement(nodes[i]);
    }
    startLoop();
  }

  window.setJarvisGroup = function (group, stateKey, ms) {
    if (!STATES[stateKey]) return;
    for (var i = 0; i < instances.length; i++) {
      if (group === 'all' || instances[i].group === group) {
        morphInstance(instances[i], stateKey, ms);
      }
    }
  };

  window.setJarvisState = function (stateKey, ms) {
    window.setJarvisGroup('global', stateKey, ms);
  };

  window.mountJarvisLogos = mountAll;

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && !reduced && instances.length && !rafId) {
      startLoop();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountAll);
  } else {
    mountAll();
  }
})();