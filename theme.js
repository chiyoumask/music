
/* Tibet Music: theme + background toggles, branding cleanup, ocean waves */
(function () {
  var root = document.documentElement;
  function get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var theme = get('tibet-music-theme', 'light');
  var bg = get('tibet-music-bg', 'waves');
  if (theme !== 'dark') theme = 'light';
  if (bg !== 'particles') bg = 'waves';
  root.dataset.theme = theme;
  root.dataset.bg = bg;
  document.title = 'Tibet Music';

  function brand() {
    document.title = 'Tibet Music';
    var box = document.querySelector('.pikachu-box');
    if (box && !box.dataset.tm) { box.dataset.tm = '1'; box.textContent = 'T'; }
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var s = n.nodeValue;
      if (!s) return;
      var t = s
        .replace(/皮卡丘的音乐站/g, 'Tibet Music')
        .replace(/Pikachu Music/g, 'Tibet Music')
        .replace(/Pikachu/g, 'Tibet Music')
        .replace(/作者：Zhenchao Jin \+ GPT 5\.1/g, 'Search · Play · Collect')
        .replace(/Author: Zhenchao Jin \+ GPT 5\.1/g, 'Search · Play · Collect');
      if (t !== s) n.nodeValue = t;
    });
    document.querySelectorAll('img[alt="Pikachu"]').forEach(function (im) { im.remove(); });
  }

  function seg(id, options, current, onPick) {
    var el = document.createElement('div');
    el.className = 'tm-seg';
    el.id = id;
    options.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = o[1];
      b.dataset.v = o[0];
      if (o[0] === current) b.className = 'on';
      b.addEventListener('click', function () { onPick(o[0]); });
      el.appendChild(b);
    });
    return el;
  }
  function mark(id, v) {
    document.querySelectorAll('#' + id + ' button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.v === v);
    });
  }

  function setupToggles() {
    var controls = document.querySelector('.header-controls');
    if (!controls || document.getElementById('tm-seg-theme')) return;
    var themeSeg = seg('tm-seg-theme', [['light', '亮色'], ['dark', '暗色']], theme, function (v) {
      theme = v; root.dataset.theme = v; set('tibet-music-theme', v); mark('tm-seg-theme', v);
    });
    var bgSeg = seg('tm-seg-bg', [['waves', '海洋波浪'], ['particles', '粒子']], bg, function (v) {
      bg = v; root.dataset.bg = v; set('tibet-music-bg', v); mark('tm-seg-bg', v);
    });
    controls.insertBefore(bgSeg, controls.firstChild);
    controls.insertBefore(themeSeg, controls.firstChild);
  }

  function setupWaves() {
    var cv = document.createElement('canvas');
    cv.id = 'wave-canvas';
    document.body.insertBefore(cv, document.body.firstChild);
    var ctx = cv.getContext('2d');
    function resize() {
      var d = window.devicePixelRatio || 1;
      cv.width = window.innerWidth * d;
      cv.height = window.innerHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var t0 = performance.now();
    function draw(now) {
      var W = window.innerWidth, H = window.innerHeight;
      var t = reduced ? 0 : (now - t0) / 1000;
      var dark = root.dataset.theme === 'dark';
      ctx.clearRect(0, 0, W, H);
      var g = ctx.createLinearGradient(0, 0, 0, H);
      if (dark) { g.addColorStop(0, '#070b18'); g.addColorStop(1, '#0b1730'); }
      else { g.addColorStop(0, '#f4f8f8'); g.addColorStop(1, '#e3f0f2'); }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      var cols = dark
        ? ['rgba(24,90,140,.34)', 'rgba(18,120,150,.30)', 'rgba(16,150,160,.26)', 'rgba(70,190,190,.20)']
        : ['rgba(120,190,220,.34)', 'rgba(90,180,205,.30)', 'rgba(70,175,190,.26)', 'rgba(120,215,200,.24)'];
      for (var L = 0; L < 4; L++) {
        ctx.beginPath();
        var base = H * (0.58 + L * 0.11), amp = 13 + L * 7, len = 260 + L * 90;
        var sp = t * (0.16 + L * 0.045) + L * 1.7;
        for (var x = 0; x <= W; x += 6) {
          var y = base + Math.sin(x / len * Math.PI * 2 + sp) * amp
                + Math.sin(x / (len * 0.47) - sp * 0.7) * amp * 0.35;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
        ctx.fillStyle = cols[L];
        ctx.fill();
      }
      if (reduced) return;
      if (document.hidden || root.dataset.bg !== 'waves') {
        setTimeout(function () { requestAnimationFrame(draw); }, 600);
      } else {
        requestAnimationFrame(draw);
      }
    }
    requestAnimationFrame(draw);
  }

  function init() {
    brand();
    setupToggles();
    setupWaves();
    var timer = null;
    var obs = new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(function () { obs.disconnect(); brand(); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Tibet Music search resilience (plan B) */
(function () {
  var TM_SOURCES = [
    { key: 'netease', label: '网易云', host: 'api.qijieya.cn', timeout: 4000, retry: false,
      isSearch: function (u) { return u.searchParams.get('type') === 'search'; },
      empty: '[]',
      count: function (j) { return Array.isArray(j) ? j.length : 0; } },
    { key: 'qq', label: 'QQ', host: 'tang.api.s01s.cn', timeout: 4000, retry: false,
      isSearch: function (u) { return !u.searchParams.get('mid'); },
      empty: '[]',
      count: function (j) { return Array.isArray(j) ? j.length : (j && Array.isArray(j.data) ? j.data.length : 0); } },
    { key: 'kuwo', label: '酷我', host: 'oiapi.net', timeout: 7000, retry: true,
      isSearch: function (u) { return !u.searchParams.get('n'); },
      empty: '{"code":0,"data":{"items":[]}}',
      count: function (j) { return j && j.data && Array.isArray(j.data.items) ? j.data.items.length : 0; } },
    { key: 'joox', label: 'JOOX', host: 'apicx.asia', timeout: 7000, retry: true,
      isSearch: function (u) { return !u.searchParams.get('n'); },
      empty: '{"code":0,"data":{"songs":[]}}',
      count: function (j) { return j && j.data && Array.isArray(j.data.songs) ? j.data.songs.length : 0; } }
  ];
  var tmStatus = {};
  function tmRenderStatus() {
    var el = document.getElementById('tm-source-status');
    if (!el) return;
    var parts = TM_SOURCES.filter(function (s) { return tmStatus[s.key] !== undefined; }).map(function (s) {
      var st = tmStatus[s.key];
      return s.label + (st === 'pending' ? '…' : st === 'fail' ? '✕' : '✓' + st);
    });
    el.textContent = parts.length ? parts.join(' · ') : '';
    el.style.display = parts.length ? '' : 'none';
  }
  function tmNormalizeKw(s) {
    return (s || '').replace(/[\s\u3000]+/g, ' ').trim();
  }
  function tmAttempt(origFetch, url, init, ms) {
    return new Promise(function (resolve, reject) {
      var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timedOut = false;
      var timer = setTimeout(function () {
        timedOut = true;
        if (ctrl) ctrl.abort();
        var e = new Error('timeout'); e.tmTimeout = true; reject(e);
      }, ms);
      var opts = {};
      if (init) { for (var k in init) opts[k] = init[k]; }
      if (ctrl && !opts.signal) opts.signal = ctrl.signal;
      origFetch(url, opts).then(function (res) {
        clearTimeout(timer); if (!timedOut) resolve(res);
      }, function (err) {
        clearTimeout(timer); if (!timedOut) reject(err);
      });
    });
  }
  function setupSearchFix() {
    if (!window.fetch || window.__tmFetchPatched) return;
    window.__tmFetchPatched = true;
    var origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      var urlStr = typeof input === 'string' ? input : (input && input.url) || '';
      var src = null, u = null;
      try { u = new URL(urlStr, location.href); } catch (e) {}
      if (u) {
        for (var i = 0; i < TM_SOURCES.length; i++) {
          if (u.hostname === TM_SOURCES[i].host) { src = TM_SOURCES[i]; break; }
        }
      }
      if (!src) return origFetch(input, init);
      var search = src.isSearch(u);
      if (search) {
        ['msg', 'id'].forEach(function (p) {
          var v = u.searchParams.get(p);
          if (v && /[^\d]/.test(v)) u.searchParams.set(p, tmNormalizeKw(v));
        });
        tmStatus[src.key] = 'pending'; tmRenderStatus();
      }
      var finalUrl = u.toString();
      function run(attempt) {
        return tmAttempt(origFetch, finalUrl, init, src.timeout).then(function (res) {
          if (!res.ok) {
            var e = new Error('http ' + res.status); e.tmHttp = res.status; throw e;
          }
          return res;
        }).catch(function (err) {
          var canRetry = src.retry && attempt === 0 && !err.tmTimeout &&
            !(init && init.signal && init.signal.aborted);
          if (canRetry) {
            return new Promise(function (r) { setTimeout(r, 400); }).then(function () { return run(1); });
          }
          throw err;
        });
      }
      return run(0).then(function (res) {
        if (search) {
          try {
            res.clone().json().then(function (j) {
              tmStatus[src.key] = src.count(j); tmRenderStatus();
            }, function () { tmStatus[src.key] = 'fail'; tmRenderStatus(); });
          } catch (e) { tmStatus[src.key] = 'fail'; tmRenderStatus(); }
        }
        return res;
      }, function (err) {
        if (search) {
          tmStatus[src.key] = 'fail'; tmRenderStatus();
          return new Response(src.empty, { status: 200, headers: { 'content-type': 'application/json' } });
        }
        throw err;
      });
    };
    var stats = document.querySelector('.search-stats');
    if (stats && !document.getElementById('tm-source-status')) {
      var div = document.createElement('div');
      div.id = 'tm-source-status';
      div.style.cssText = 'font-size:12px;opacity:.75;margin-top:4px;display:none;';
      stats.parentNode.insertBefore(div, stats.nextSibling);
    }
    function normalizeInput() {
      var inp = document.getElementById('search-input');
      if (inp) inp.value = tmNormalizeKw(inp.value);
      tmStatus = {}; tmRenderStatus();
    }
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('#search-btn')) normalizeInput();
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'search-input') normalizeInput();
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupSearchFix);
  else setupSearchFix();
})();
