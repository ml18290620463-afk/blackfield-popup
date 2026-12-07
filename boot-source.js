/* Classic bootstrap: no modules, no inline script, no network beyond the package files.
   The poster paints first; the engine is fetched only after that first frame. */
(function () {
  var NL = String.fromCharCode(10);
  var cover = document.getElementById('cover'), enter = document.getElementById('enter-experience');
  var poster = document.getElementById('poster'), control = document.getElementById('startup');
  var panel = null, timer = null, watchdog = null, lostTimer = null, started = Date.now();
  var requested = false, leaving = false;
  var portraitMedia = matchMedia('(pointer: coarse) and (orientation: landscape) and (max-height: 540px)');
  var STAGES = { script: '下载场景程序', assets: '加载场景资源', renderer: '初始化图形引擎', assembly: '布置花海', frame: '绘制第一帧' };

  function flag(name, on) { if (on) document.body.setAttribute(name, ''); else document.body.removeAttribute(name); }
  function setBlocked(el, blocked) {
    if (!el) return;
    el.setAttribute('aria-hidden', String(blocked));
    if (blocked) el.classList.add('is-blocked'); else el.classList.remove('is-blocked');
  }
  function syncOrientation() {
    var blocked = portraitMedia.matches, i;
    document.getElementById('portrait-notice').setAttribute('aria-hidden', String(!blocked));
    flag('data-portrait-blocked', blocked);
    var nodes = document.querySelectorAll('#cover,#startup,canvas');
    for (i = 0; i < nodes.length; i++) setBlocked(nodes[i], blocked);
    var chrome = document.querySelectorAll('footer,#walk-pad');
    for (i = 0; i < chrome.length; i++) setBlocked(chrome[i], blocked || !cover.hidden);
    if (blocked) window.dispatchEvent(new Event('blur'));
  }
  if (portraitMedia.addEventListener) portraitMedia.addEventListener('change', syncOrientation); else portraitMedia.addListener(syncOrientation);
  addEventListener('scene-ready', syncOrientation);
  addEventListener('keydown', function (e) { if (portraitMedia.matches) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  function draw(message, withRetry) {
    if (!document.body) return;
    if (!panel) {
      panel = document.createElement('div'); panel.id = 'load-diagnostic'; panel.setAttribute('role', 'status');
      panel.style.cssText = 'position:fixed;z-index:99999;left:8%;right:8%;bottom:21%;padding:14px;background:#f5efe4;color:#34302b;text-align:center;font:13px/1.7 sans-serif;border-radius:8px;box-shadow:0 3px 20px #39271822;white-space:pre-line';
      document.body.appendChild(panel);
    }
    if (panel.getAttribute('data-message') !== message) { panel.setAttribute('data-message', message); panel.textContent = message; }
    if (withRetry && !panel.querySelector('button')) {
      var b = document.createElement('button'); b.textContent = '重新加载'; b.className = 'diag-retry'; b.onclick = retry;
      panel.appendChild(b);
    }
  }
  function clearPanel() { if (panel && panel.parentNode) panel.parentNode.removeChild(panel); panel = null; }

  // Startup watchdog: a slow link is not a hung start. Any sign of life (a new stage, one more finished download,
  // one fewer pending asset) resets the stall clock, so only a real stall or the absolute cap fails the load.
  var STALL_MS = 45000, CAP_MS = 180000, lastProgressAt = Date.now(), progressKey = '';
  function idle() {
    var s = window.__startup;
    var pending = window.__pendingAssets ? Object.keys(window.__pendingAssets).length : 0;
    var loaded = performance.getEntriesByType ? performance.getEntriesByType('resource').length : 0;
    var key = (s ? s.stage + ':' + Object.keys(s.timings).length : '') + ':' + pending + ':' + loaded;
    if (key !== progressKey) { progressKey = key; lastProgressAt = Date.now(); }
    return Date.now() - lastProgressAt;
  }
  function arm() {
    clearTimeout(timer); lastProgressAt = Date.now(); progressKey = '';
    timer = setTimeout(function () { fail('场景启动超时'); }, CAP_MS);
  }

  var state = window.__startup = { status: 'loading', stage: 'script', error: null, started: started, timings: { boot: performance.now() } };
  flag('data-loading', true);
  function fail(error) {
    if (state.status === 'error') return;
    state.status = 'error';
    var message = String(error && error.message || error || 'Unable to start');
    if (/webgl|context|3d/i.test(message)) message = '当前设备或浏览器不支持 WebGL 2，无法显示 3D 场景';
    state.error = message;
    document.body.removeAttribute('data-enter-pending'); enter.removeAttribute('aria-busy');
    enter.textContent = '加载中断，点击重试'; enter.setAttribute('aria-label', '加载中断，点击重试');
    control.title = state.stage + ': ' + message;
    clearTimeout(timer);
    control.hidden = false; control.disabled = false; control.className = 'retry';
    control.setAttribute('aria-label', '加载失败，点击重新加载');
    draw('加载未完成 · ' + (STAGES[state.stage] || state.stage) + NL + message, true);
  }
  function retry() {
    clearPanel();
    var old = document.querySelectorAll('canvas');
    for (var i = 0; i < old.length; i++) if (old[i].parentNode) old[i].parentNode.removeChild(old[i]);
    state.status = 'loading'; state.error = null; state.stage = 'script';
    control.hidden = true; control.disabled = true; control.className = '';
    enter.textContent = '进入体验'; enter.removeAttribute('aria-busy');
    flag('data-loading', true); flag('data-context-lost', false);
    started = Date.now();
    arm();
    boot();
  }
  arm();
  watchdog = setInterval(function () {
    var s = window.__startup, elapsed = Date.now() - started;
    if (s && s.status === 'ready') { clearPanel(); clearInterval(watchdog); return; }
    var stalled = idle() >= STALL_MS;
    if (stalled && !(s && s.status === 'error')) fail('场景启动超时');
    if (elapsed < 6000 && !(s && s.status === 'error')) return;
    var stage = s ? (STAGES[s.stage] || s.stage) : '连接启动程序';
    var pending = window.__pendingAssets ? Object.keys(window.__pendingAssets).join('、') : '';
    if (stalled || elapsed >= CAP_MS || (s && s.status === 'error')) {
      draw('加载未完成 · ' + stage + NL + (s && s.error || '连接暂时中断') + NL + '版本 wx26' + (pending ? ' · ' + pending : ''), true);
      if (control) control.hidden = true;
    } else draw('正在' + stage + '…' + NL + (pending || '首次加载取决于设备性能') + ' · wx26', false);
  }, 500);

  window.__sceneBoot = {
    stage: function (stage) { state.stage = stage; state.timings[stage] = performance.now(); },
    fail: fail,
    ready: function () {
      clearTimeout(timer); clearInterval(watchdog);
      state.timings.ready = performance.now(); state.status = 'ready'; state.elapsed = Date.now() - state.started;
      control.hidden = true; clearPanel();
      enter.textContent = '进入体验'; enter.setAttribute('aria-label', '进入体验'); enter.removeAttribute('aria-busy');
      window.dispatchEvent(new Event('scene-ready'));
      document.body.removeAttribute('data-loading');
      if (poster) { poster.classList.add('gone'); setTimeout(function () { if (poster.parentNode) poster.parentNode.removeChild(poster); }, 900); }
      var canvas = document.querySelector('canvas');
      if (canvas) {
        canvas.addEventListener('webglcontextlost', function (e) {
          e.preventDefault(); flag('data-context-lost', true);
          clearTimeout(lostTimer); lostTimer = setTimeout(function () { fail('图形上下文丢失'); }, 10000);
        });
        canvas.addEventListener('webglcontextrestored', function () { flag('data-context-lost', false); clearTimeout(lostTimer); });
      }
      syncOrientation();
    }
  };
  window.addEventListener('error', function (e) { if (state.status === 'loading') fail(e.error || e.message); });
  window.addEventListener('unhandledrejection', function (e) { if (state.status === 'loading') fail(e.reason); });
  control.onclick = retry;

  function reveal() {
    if (!requested || leaving || window.__startup.status !== 'ready') return;
    leaving = true;
    try {
      if (window.__enterAudio) Promise.resolve(window.__enterAudio()).catch(function () {});
      if (window.__beginExperience) window.__beginExperience();
    } catch (e) { leaving = false; fail(e); return; }
    cover.classList.add('leaving');
    setTimeout(function () {
      cover.hidden = true; document.body.removeAttribute('data-cover'); document.body.removeAttribute('data-enter-pending');
      var chrome = document.querySelectorAll('footer,#walk-pad');
      for (var i = 0; i < chrome.length; i++) setBlocked(chrome[i], portraitMedia.matches);
      var pad = document.getElementById('walk-pad');
      if (pad && pad.focus) { try { pad.focus({ preventScroll: true }); } catch (e) { pad.focus(); } }
    }, 1400);
  }
  enter.onclick = function () {
    if (window.__startup.status === 'error') { retry(); return; }
    if (requested) return;
    requested = true;
    document.body.setAttribute('data-enter-pending', ''); enter.setAttribute('aria-busy', 'true');
    // The audio context has to be created inside the gesture; extras.js adopts it when it loads.
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      window.__coverAudioContext = window.__coverAudioContext || new AC();
      var p = window.__coverAudioContext.resume(); if (p && p.catch) p.catch(function () {});
    } catch (e) {}
    reveal();
  };
  // Block global movement shortcuts until the cover has fully disappeared.
  addEventListener('keydown', function (e) {
    if (!cover.hidden) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter.click(); } e.stopImmediatePropagation(); }
  }, true);
  addEventListener('scene-ready', reveal);

  function loadEngine() {
    var s = document.createElement('script'); s.src = './app.js'; s.async = true;
    s.onerror = function () { fail('场景程序加载失败'); };
    document.head.appendChild(s);
  }
  function boot() {
    // The poster has to be on screen before the engine is parsed: wait for its decode (capped), then one frame,
    // then the task queue. The first paint never waits for app.js.
    var go = function () { requestAnimationFrame(function () { setTimeout(loadEngine, 0); }); };
    var img = poster && poster.querySelector('img');
    if (!img || img.complete) { go(); return; }
    var done = false, fire = function () { if (done) return; done = true; go(); };
    img.addEventListener('load', fire); img.addEventListener('error', fire);
    setTimeout(fire, 300);
  }
  syncOrientation();
  var chrome0 = document.querySelectorAll('footer,#walk-pad');
  for (var k = 0; k < chrome0.length; k++) setBlocked(chrome0[k], true);
  boot();
}());