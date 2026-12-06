import {gunzipSync} from 'fflate';
/* Classic bootstrap: deliberately independent of modules and import maps. */
(function () {
  var cover=document.getElementById('cover'), enter=document.getElementById('enter-experience');
  var requested=false, leaving=false;
  var portraitMedia=matchMedia('(pointer: coarse) and (orientation: landscape) and (max-height: 540px)');
  function syncOrientation(){
    var blocked=portraitMedia.matches;
    document.getElementById('portrait-notice').setAttribute('aria-hidden',String(!blocked));
    document.querySelectorAll('#cover,#startup,canvas').forEach(function(el){el.inert=blocked;});
    document.querySelectorAll('footer,#walk-pad').forEach(function(el){el.inert=blocked||!cover.hidden;});
    if(blocked)window.dispatchEvent(new Event('blur'));
  }
  portraitMedia.addEventListener('change',syncOrientation);
  addEventListener('scene-ready',syncOrientation);
  addEventListener('keydown',function(e){if(portraitMedia.matches){e.preventDefault();e.stopImmediatePropagation();}},true);
  syncOrientation();
  document.querySelectorAll('footer,#walk-pad').forEach(function(el){el.inert=true;});
  function reveal(){
    if(!requested||leaving||window.__startup.status!=='ready')return;
    leaving=true;
    if(window.__enterAudio)window.__enterAudio();
    window.__beginExperience?.();
    cover.classList.add('leaving');
    setTimeout(function(){cover.hidden=true;document.body.removeAttribute('data-cover');document.body.removeAttribute('data-enter-pending');document.querySelectorAll('footer,#walk-pad').forEach(function(el){el.inert=portraitMedia.matches;});document.getElementById('walk-pad').focus({preventScroll:true});},1400);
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
  var state = window.__startup = { status: 'loading', stage: 'script', error: null, started: Date.now(), timings: {boot: performance.now()} };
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
  var timer = setTimeout(function () { fail('Scene startup timed out'); }, 20000);
  window.__sceneBoot = {
    stage: function (stage) { state.stage = stage; state.timings[stage]=performance.now(); },
    fail: fail,
    ready: function () {
      clearTimeout(timer);
      state.timings.ready=performance.now(); state.status = 'ready'; state.elapsed = Date.now() - state.started;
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
  fetch('./app.js.gz?v=fast-start-21').then(function(response){
    if(!response.ok)throw new Error('Scene download HTTP '+response.status);
    return response.arrayBuffer();
  }).then(function(bytes){
    var url=URL.createObjectURL(new Blob([gunzipSync(new Uint8Array(bytes))],{type:'text/javascript'}));
    script.src=url;
    script.onload=function(){URL.revokeObjectURL(url);};
    script.onerror=function(){URL.revokeObjectURL(url);fail('Scene script failed');};
    document.body.appendChild(script);
  }).catch(fail);
}());
