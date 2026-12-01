// The hero chart on the homepage: press to run. Since 2026-12-01 it shows the best result first:
// compounding_cycles_v2 run_1, locked test of 90 -- training on its own checked programs 37 -> 69 -> 85 over six rounds;
// the same training on a fixed set 35, then 11. The numbers and points live in index.html; this file only animates them.
// Without JS the final chart shows; with JS it starts at the start point and draws on press. Zero dependencies.
(function () {
  'use strict';

  var fig = document.querySelector('[data-climb]');
  if (!fig) return;
  var btn = fig.querySelector('[data-climb-run]');
  var line = fig.querySelector('[data-climb-line]');
  var paths = fig.querySelectorAll('.climb-path');
  var counters = fig.querySelectorAll('[data-count-from]');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DURATION = 1600;
  var raf = null;
  var timer = null;

  for (var i = 0; i < paths.length; i++) {
    paths[i].style.setProperty('--len', String(Math.ceil(paths[i].getTotalLength())));
  }

  function setCounters(t) {
    for (var j = 0; j < counters.length; j++) {
      var a = Number(counters[j].getAttribute('data-count-from'));
      var b = Number(counters[j].getAttribute('data-count-to'));
      counters[j].textContent = String(Math.round(a + (b - a) * t));
    }
  }

  function reset() {
    if (raf) cancelAnimationFrame(raf);
    if (timer) clearTimeout(timer);
    fig.classList.remove('climb--ran');
    line.classList.remove('is-on');
    setCounters(0);
  }

  function done() {
    line.classList.add('is-on');
    btn.textContent = btn.getAttribute('data-again') || 'Again';
  }

  function run() {
    reset();
    void fig.getBoundingClientRect();   // let the reset land before the transition starts
    fig.classList.add('climb--ran');
    if (reduce) {
      setCounters(1);
      done();
      return;
    }
    var t0 = null;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var t = Math.min(1, (ts - t0) / DURATION);
      setCounters(1 - Math.pow(1 - t, 3));
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        timer = setTimeout(done, 250);
      }
    }
    raf = requestAnimationFrame(step);
  }

  fig.classList.add('climb--ready');
  setCounters(0);
  btn.hidden = false;
  btn.addEventListener('click', run);
})();
