/* Classic bootstrap: deliberately independent of modules and import maps. */
(function () {
  var cover=document.getElementById('cover'), enter=document.getElementById('enter-experience');
  var requested=false, leaving=false;
  function layoutCover(){
    // Limit cropping to a central safe rectangle enclosing title, button and heroine.
    var w=innerWidth,h=innerHeight,scale=Math.min(Math.max(w/1376,h/768),w/520,h/620);
    cover.style.setProperty('--cover-w',(1376*scale)+'px');
    cover.style.setProperty('--cover-h',(768*scale)+'px');
  }
  layoutCover();addEventListener('resize',layoutCover);
  document.querySelectorAll('footer,#walk-pad').forEach(function(el){el.inert=true;});
  function reveal(){
    if(!requested||leaving||window.__startup.status!=='ready')return;
    leaving=true;
    if(window.__enterAudio)window.__enterAudio();
    cover.classList.add('leaving');
    setTimeout(function(){cover.hidden=true;document.body.removeAttribute('data-cover');document.body.removeAttribute('data-enter-pending');document.querySelectorAll('footer,#walk-pad').forEach(function(el){el.inert=false;});document.getElementById('walk-pad').focus({preventScroll:true});},650);
  }
  enter.onclick=function(){
    if(requested)return;
    requested=true;document.body.setAttribute('data-enter-pending','');enter.setAttribute('aria-busy','true');
    try{var AC=window.AudioContext||window.webkitAudioContext;window.__coverAudioContext=window.__coverAudioContext||new AC();window.__coverAudioContext.resume().catch(function(){});}catch(e){}
    reveal();
  };
  // Block global movement shortcuts until the cover has fully disappeared.
  addEventListener('keydown',function(e){if(!cover.hidden){if(['Enter',' '].includes(e.key)){e.preventDefault();enter.click();}e.stopImmediatePropagation();}},true);
  addEventListener('scene-ready',reveal);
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
      window.dispatchEvent(new Event('scene-ready'));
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
  script.src = './app.js?v=cover-5';
  script.onerror = function () { fail('Scene script download failed'); };
  document.body.appendChild(script);
}());
