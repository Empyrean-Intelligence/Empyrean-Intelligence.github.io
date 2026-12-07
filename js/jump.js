// Empyrean Intelligence - destination band (2026-12-07): a jump to lightspeed, through one ceiling after another.
// Replaces the rocket (js/rocket.js) with the same meaning: gates labelled "ceiling" come at you, flash as you pass
// through them ("ceiling, passed"), and the stars stream past. Canvas 2D, zero dependencies. One static frame under
// prefers-reduced-motion; paused while off-screen or in a hidden tab.

(function () {
  'use strict';

  var canvas = document.querySelector('[data-jump]');
  if (!canvas || !canvas.getContext) return;
  var band = canvas.parentElement;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var STAR = '236,230,216', GOLD = '233,180,76', BLUE = '127,166,219';
  var SPEED = 0.2;          // depth units per second
  var GATE_EVERY = 3.4;     // seconds between gates
  var GATE_R = 0.95;        // gate radius in world units

  var W = 0, H = 0, dpr = 1, cx = 0, cy = 0, k = 1, narrow = false;
  var stars = [], gates = [];
  var t = 0, last = 0, running = false, visible = true, gateClock = 0.8, flash = 0;

  function star(z) {
    var r = Math.random();
    return { x: (Math.random() * 2 - 1) * 1.7, y: (Math.random() * 2 - 1) * 1.7, z: z,
             rgb: r < 0.8 ? STAR : (r < 0.92 ? GOLD : BLUE) };
  }

  function resize() {
    var rect = band.getBoundingClientRect();
    W = Math.max(1, rect.width); H = Math.max(1, rect.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    narrow = W < 720;
    // the vanishing point sits away from the statement (bottom left) on wide screens
    cx = narrow ? W * 0.5 : W * 0.66;
    cy = narrow ? H * 0.34 : H * 0.42;
    k = Math.min(W, H) * 0.36;
    var n = Math.min(420, Math.round(W * H / 2600));
    stars = [];
    for (var i = 0; i < n; i++) stars.push(star(0.05 + Math.random() * 0.95));
    if (reduce) {
      // the still frame: one gate ahead, labelled
      gates = [{ z: 0.55, crossed: false }];
    }
    if (reduce || !running) draw();
  }

  function project(x, y, z) {
    return { x: cx + (x / z) * k, y: cy + (y / z) * k };
  }

  function update(dt) {
    t += dt;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      s.z -= SPEED * dt;
      var p = project(s.x, s.y, Math.max(s.z, 0.001));
      if (s.z <= 0.02 || p.x < -40 || p.x > W + 40 || p.y < -40 || p.y > H + 40) stars[i] = star(1);
    }
    gateClock -= dt;
    if (gateClock <= 0) { gateClock = GATE_EVERY; gates.push({ z: 1.25, crossed: false }); }
    for (var j = gates.length - 1; j >= 0; j--) {
      var g = gates[j];
      g.z -= SPEED * dt;
      if (!g.crossed && g.z < 0.16) { g.crossed = true; flash = 1; }
      if (g.z < 0.04) gates.splice(j, 1);
    }
    flash = Math.max(0, flash - dt * 0.75);
  }

  function drawStars() {
    ctx.lineCap = 'round';
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var near = 1 - s.z;
      var head = project(s.x, s.y, s.z);
      // the streak: where the star was a moment ago; longer as it comes close (none in the still frame)
      var tail = project(s.x, s.y, s.z + (reduce ? 0.004 : 0.035 + 0.05 * near));
      ctx.strokeStyle = 'rgba(' + s.rgb + ',' + (0.12 + 0.85 * Math.pow(near, 1.4)).toFixed(3) + ')';
      ctx.lineWidth = 0.4 + 1.8 * near * near;
      ctx.beginPath(); ctx.moveTo(tail.x, tail.y); ctx.lineTo(head.x, head.y); ctx.stroke();
    }
  }

  function drawGates() {
    ctx.save();
    ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
    ctx.textBaseline = 'bottom';
    for (var i = 0; i < gates.length; i++) {
      var g = gates[i];
      var r = (GATE_R / g.z) * k;
      var a = Math.min(0.8, (1.25 - g.z) * 0.9);
      // the glow, then the gate: a dashed ring turning slowly
      ctx.strokeStyle = 'rgba(' + GOLD + ',' + (a * 0.18).toFixed(3) + ')';
      ctx.lineWidth = 6 + 10 * (1 - g.z);
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = 'rgba(' + GOLD + ',' + a.toFixed(3) + ')';
      ctx.lineWidth = 1 + 2.2 * (1 - g.z);
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = reduce ? 0 : -t * 24;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.stroke();
      ctx.setLineDash([]);
      if (!g.crossed) {
        // the label rides the gate's upper right edge
        var lx = cx + r * Math.cos(-0.7) + 8, ly = cy + r * Math.sin(-0.7) - 4;
        if (lx < W - 70 && ly > 14) {
          ctx.fillStyle = 'rgba(' + STAR + ',' + (a * 0.8).toFixed(3) + ')';
          ctx.fillText('ceiling', lx, ly);
        }
      }
    }
    ctx.restore();
  }

  function drawFlash() {
    if (flash <= 0) return;
    var gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.8);
    gr.addColorStop(0, 'rgba(' + GOLD + ',' + (0.16 * flash).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(' + GOLD + ',0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(' + GOLD + ',' + (0.9 * flash).toFixed(3) + ')';
    ctx.fillText('ceiling, passed', cx, cy + 28);
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // the core: a faint light at the vanishing point
    var core = ctx.createRadialGradient(cx, cy, 0, cx, cy, k * 0.9);
    core.addColorStop(0, 'rgba(' + BLUE + ',0.10)');
    core.addColorStop(1, 'rgba(' + BLUE + ',0)');
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, W, H);
    drawStars();
    drawGates();
    drawFlash();
  }

  function frame(now) {
    if (!running) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  function setRunning(on) {
    if (reduce) return;
    if (on && !running) { running = true; last = 0; requestAnimationFrame(frame); }
    if (!on) running = false;
  }

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () { setRunning(!document.hidden && visible); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      setRunning(visible && !document.hidden);
    }, { threshold: 0.05 }).observe(band);
  }
  resize();
  if (reduce) draw(); else setRunning(true);
})();
