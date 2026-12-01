// It keeps improving itself (homepage, achieved section): the two lines draw when the chart scrolls into view.
// Numbers: compounding_cycles_v2 run_1, locked test of 90 problems -- training on its own checked programs 37 -> 69 (round 3)
// -> 85 (round 6); the same training on a fixed set 35 (round 5), 11 (round 6). Only measured points carry dots.
// Without JS, without IntersectionObserver, or with reduced motion, the final chart shows. Zero dependencies.
(function () {
  'use strict';

  var fig = document.querySelector('[data-compound]');
  if (!fig || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var paths = fig.querySelectorAll('.climb-path');
  for (var i = 0; i < paths.length; i++) {
    paths[i].style.setProperty('--len', String(Math.ceil(paths[i].getTotalLength())));
  }
  fig.classList.add('compound--ready');

  var io = new IntersectionObserver(function (entries) {
    for (var j = 0; j < entries.length; j++) {
      if (entries[j].isIntersecting) {
        void fig.getBoundingClientRect();   // let the start state land before the transition starts
        fig.classList.add('compound--ran');
        io.disconnect();
        return;
      }
    }
  }, { threshold: 0.45 });
  io.observe(fig);
})();
