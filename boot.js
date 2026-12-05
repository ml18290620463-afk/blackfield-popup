/* Classic bootstrap: deliberately independent of modules and import maps. */
(function () {
  var control = document.getElementById('startup');
  var state = window.__startup = { status: 'loading', stage: 'script', error: null, started: Date.now() };
  document.body.setAttribute('data-loading', '');
  function fail(error) {
    if (state.status === 'error') return;
    state.status = 'error';
    state.error = String(error && error.message || error || 'Unable to start');
    clearTimeout(timer);
    control.hidden = false;
    control.disabled = false;
    control.className = 'retry';
    control.setAttribute('aria-label', '加载失败，点击重新加载');
  }
  var timer = setTimeout(function () { fail('Scene startup timed out'); }, 90000);
  window.__sceneBoot = {
    stage: function (stage) { state.stage = stage; },
    fail: fail,
    ready: function () {
      if (state.status === 'error') return;
      clearTimeout(timer);
      state.status = 'ready'; state.elapsed = Date.now() - state.started;
      control.hidden = true;
      document.body.removeAttribute('data-loading');
      var canvas = document.querySelector('canvas');
      if (canvas) canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); fail('WebGL context lost'); });
    }
  };
  window.addEventListener('error', function (e) { if (state.status === 'loading') fail(e.error || e.message); });
  window.addEventListener('unhandledrejection', function (e) { if (state.status === 'loading') fail(e.reason); });
  control.onclick = function () {
    var url = new URL(location.href); url.searchParams.set('retry', Date.now()); location.replace(url.href);
  };
  var script = document.createElement('script');
  script.src = './app.js?v=mobile-startup-2';
  script.onerror = function () { fail('Scene script download failed'); };
  document.body.appendChild(script);
}());
