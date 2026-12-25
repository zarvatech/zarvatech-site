/* Shared behaviour: nav line, scroll reveals, and the play / pause / replay control for each demo. */
(function(){
  var nav = document.getElementById('navBar');
  function line(){ nav.classList.toggle('scrolled', scrollY > 8); }
  addEventListener('scroll', line, {passive:true}); line();

  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(n){ io.observe(n); });

  var STOP = {};
  window.Demo = function(play){
    var root = document.getElementById('demo'), gen = 0;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pauseBtn = root.querySelector('[data-pause]'), replay = root.querySelector('[data-replay]');
    var D = {root:root, reduce:reduce, paused:false};

    // Starting a new run cancels the one before it: its next sleep() rejects.
    D.run = function(fn){
      var g = ++gen;
      D.setPaused(false);
      function sleep(ms){
        return new Promise(function(res, rej){
          function check(){
            if (g !== gen) return rej(STOP);
            if (D.paused) return setTimeout(check, 120);
            res();
          }
          setTimeout(check, reduce ? 0 : ms);
        });
      }
      return fn(sleep).catch(function(e){ if (e !== STOP) throw e; });
    };
    D.setPaused = function(p){
      D.paused = p;
      root.classList.toggle('paused', p);
      pauseBtn.textContent = p ? 'Continue' : 'Pause';
    };
    D.type = async function(sleep, el, text, ms){
      var key = 'value' in el ? 'value' : 'textContent';
      if (reduce){ el[key] = text; return; }
      for (var i = 1; i <= text.length; i++){ el[key] = text.slice(0, i); await sleep(ms || 34); }
    };
    pauseBtn.addEventListener('click', function(){ D.setPaused(!D.paused); });
    replay.addEventListener('click', function(){ D.run(play); });

    // Play once when the demo is first seen.
    var seen = new IntersectionObserver(function(es){
      if (es.some(function(e){ return e.isIntersecting; })){ seen.disconnect(); if (!gen) D.run(play); }
    }, {threshold:.2});
    setTimeout(function(){ seen.observe(root); }, 0);
    return D;
  };
  window.el = function(tag, cls, text){
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
})();
