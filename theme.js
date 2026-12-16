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
