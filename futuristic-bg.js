/* Living spatial holographic backdrop + HUD interactions.
   Chrome 109 / Windows 7 safe: 2D canvas, rAF, no color-mix, no WebGL. */
(function () {
  'use strict';

  var canvas = document.getElementById('sh-future-canvas');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var reduce = false;
  try {
    reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}

  var dpr = 1;
  var w = 0;
  var h = 0;
  var mx = 0.5;
  var my = 0.38;
  var tx = 0.5;
  var ty = 0.38;
  var t0 = Date.now();
  var raf = 0;
  var running = false;
  var particles = [];
  var PARTICLE_N = 52;
  var LINK_DIST = 118;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    w = window.innerWidth || document.documentElement.clientWidth || 360;
    h = window.innerHeight || document.documentElement.clientHeight || 640;
    dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn() {
    particles = [];
    for (var i = 0; i < PARTICLE_N; i++) {
      particles.push({
        x: rand(0, w),
        y: rand(0, h),
        vx: rand(-0.18, 0.18),
        vy: rand(-0.14, 0.14),
        r: rand(0.7, 2.1),
        gold: i % 3 === 0,
        p: rand(0, Math.PI * 2)
      });
    }
  }

  function isLight() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  function drawAurora(time) {
    var light = isLight();
    var g1 = ctx.createRadialGradient(w * 0.18, h * 0.08, 20, w * 0.18, h * 0.08, Math.max(w, h) * 0.55);
    g1.addColorStop(0, light ? 'rgba(11,127,153,0.14)' : 'rgba(50,224,255,0.16)');
    g1.addColorStop(0.45, light ? 'rgba(11,127,153,0.05)' : 'rgba(50,224,255,0.05)');
    g1.addColorStop(1, light ? 'rgba(244,239,230,0)' : 'rgba(4,7,17,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    var g2 = ctx.createRadialGradient(w * 0.86, h * 0.04, 10, w * 0.86, h * 0.04, Math.max(w, h) * 0.48);
    g2.addColorStop(0, light ? 'rgba(154,107,18,0.12)' : 'rgba(245,196,81,0.14)');
    g2.addColorStop(0.5, light ? 'rgba(154,107,18,0.04)' : 'rgba(245,196,81,0.04)');
    g2.addColorStop(1, light ? 'rgba(244,239,230,0)' : 'rgba(4,7,17,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    var beamX = w * (0.42 + Math.sin(time * 0.00018) * 0.08);
    var beam = ctx.createLinearGradient(beamX - 90, 0, beamX + 140, h);
    beam.addColorStop(0, light ? 'rgba(11,127,153,0.00)' : 'rgba(50,224,255,0.00)');
    beam.addColorStop(0.35, light ? 'rgba(11,127,153,0.05)' : 'rgba(50,224,255,0.045)');
    beam.addColorStop(0.7, light ? 'rgba(154,107,18,0.04)' : 'rgba(245,196,81,0.03)');
    beam.addColorStop(1, light ? 'rgba(244,239,230,0)' : 'rgba(4,7,17,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, w, h);
  }

  function project(x, z, horizon, vanishX) {
    var depth = 1 / (z + 0.18);
    var px = vanishX + (x - vanishX) * depth * 1.55;
    var py = horizon + (h - horizon) * Math.min(1, depth * 0.92);
    return { x: px, y: py, a: Math.max(0.04, Math.min(0.55, depth * 0.42)) };
  }

  function drawGrid(time) {
    var horizon = h * 0.46;
    var vanishX = w * (0.5 + (mx - 0.5) * 0.06);
    var drift = reduce ? 0 : (time * 0.00022) % 1;
    var rows = 16;
    var cols = 18;
    var i;
    var z;
    var p1;
    var p2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizon - 56, w, h - horizon + 58);
    ctx.clip();

    for (i = 0; i <= rows; i++) {
      z = ((i + drift) / rows);
      z = z * z * 2.4 + 0.08;
      p1 = project(-w * 0.35, z, horizon, vanishX);
      p2 = project(w * 1.35, z, horizon, vanishX);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.strokeStyle = i % 2 === 0
        ? (isLight() ? 'rgba(11,111,134,' + (p1.a * 0.55).toFixed(3) + ')' : 'rgba(50,224,255,' + (p1.a * 0.85).toFixed(3) + ')')
        : (isLight() ? 'rgba(138,90,18,' + (p1.a * 0.40).toFixed(3) + ')' : 'rgba(245,196,81,' + (p1.a * 0.55).toFixed(3) + ')');
      ctx.lineWidth = i < 3 ? 1.4 : 1;
      ctx.stroke();
    }

    for (i = 0; i <= cols; i++) {
      var x = (i / cols) * w;
      p1 = project(x, 0.08, horizon, vanishX);
      p2 = project(x, 2.5, horizon, vanishX);
      ctx.beginPath();
      ctx.moveTo(vanishX + (x - vanishX) * 0.08, horizon);
      ctx.lineTo(p2.x, Math.max(p2.y, h + 8));
      ctx.strokeStyle = isLight()
        ? 'rgba(11,111,134,' + (0.10 + (i % 4 === 0 ? 0.10 : 0)).toFixed(3) + ')'
        : 'rgba(50,224,255,' + (0.10 + (i % 4 === 0 ? 0.12 : 0)).toFixed(3) + ')';
      ctx.lineWidth = i % 4 === 0 ? 1.25 : 0.8;
      ctx.stroke();
    }

    var glow = ctx.createLinearGradient(0, horizon - 8, 0, horizon + 90);
    glow.addColorStop(0, isLight() ? 'rgba(11,127,153,0)' : 'rgba(50,224,255,0)');
    glow.addColorStop(0.35, isLight() ? 'rgba(11,127,153,0.10)' : 'rgba(50,224,255,0.16)');
    glow.addColorStop(1, isLight() ? 'rgba(244,239,230,0)' : 'rgba(4,7,17,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, horizon - 8, w, 98);

    var fade = ctx.createLinearGradient(0, horizon - 56, 0, horizon + 72);
    fade.addColorStop(0, isLight() ? 'rgba(244,239,230,1)' : 'rgba(4,7,17,1)');
    fade.addColorStop(0.42, isLight() ? 'rgba(244,239,230,0.62)' : 'rgba(4,7,17,0.62)');
    fade.addColorStop(1, isLight() ? 'rgba(244,239,230,0)' : 'rgba(4,7,17,0)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, horizon - 56, w, 128);
    ctx.restore();
  }

  function drawParticles(time, animate) {
    var i;
    var j;
    var p;
    var q;
    var dx;
    var dy;
    var dist;
    var pullX = (mx - 0.5) * 18;
    var pullY = (my - 0.5) * 12;

    for (i = 0; i < particles.length; i++) {
      p = particles[i];
      if (animate) {
        p.x += p.vx + Math.sin(time * 0.0007 + p.p) * 0.08;
        p.y += p.vy + Math.cos(time * 0.0006 + p.p) * 0.06;
        p.x += (mx * w - p.x) * 0.0009;
        p.y += (my * h - p.y) * 0.0007;
        if (p.x < -12) p.x = w + 12;
        if (p.x > w + 12) p.x = -12;
        if (p.y < -12) p.y = h + 12;
        if (p.y > h + 12) p.y = -12;
      }
    }

    ctx.lineWidth = 1;
    for (i = 0; i < particles.length; i++) {
      p = particles[i];
      for (j = i + 1; j < particles.length; j++) {
        q = particles[j];
        dx = p.x - q.x;
        dy = p.y - q.y;
        dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DIST) {
          ctx.strokeStyle = (isLight() ? 'rgba(11,111,134,' : 'rgba(50,224,255,') + ((1 - dist / LINK_DIST) * 0.18).toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(p.x + pullX * 0.15, p.y + pullY * 0.15);
          ctx.lineTo(q.x + pullX * 0.15, q.y + pullY * 0.15);
          ctx.stroke();
        }
      }
    }

    for (i = 0; i < particles.length; i++) {
      p = particles[i];
      ctx.beginPath();
      ctx.fillStyle = p.gold
        ? (isLight() ? 'rgba(138,90,18,0.78)' : 'rgba(245,196,81,0.92)')
        : (isLight() ? 'rgba(11,111,134,0.78)' : 'rgba(50,224,255,0.92)');
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = p.gold
        ? (isLight() ? 'rgba(138,90,18,0.12)' : 'rgba(245,196,81,0.16)')
        : (isLight() ? 'rgba(11,111,134,0.12)' : 'rgba(50,224,255,0.16)');
      ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame() {
    if (!running) return;
    var time = Date.now() - t0;
    mx += (tx - mx) * 0.06;
    my += (ty - my) * 0.06;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = isLight() ? '#f4efe6' : '#040711';
    ctx.fillRect(0, 0, w, h);
    drawAurora(time);
    drawGrid(time);
    drawParticles(time, !reduce);
    if (!reduce) raf = window.requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    if (reduce) frame();
    else raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  }

  function onMove(e) {
    var x = e.clientX;
    var y = e.clientY;
    if (typeof x !== 'number') return;
    tx = Math.max(0, Math.min(1, x / Math.max(1, w)));
    ty = Math.max(0, Math.min(1, y / Math.max(1, h)));
  }

  function bindSpotlight() {
    var cards = document.querySelectorAll('.ns-bento-card, .dh-card, .idxgrid a');
    var i;
    function setSpot(card, ev) {
      var r = card.getBoundingClientRect();
      var x = ((ev.clientX - r.left) / Math.max(1, r.width)) * 100;
      var y = ((ev.clientY - r.top) / Math.max(1, r.height)) * 100;
      card.style.setProperty('--mx', x.toFixed(2) + '%');
      card.style.setProperty('--my', y.toFixed(2) + '%');
    }
    for (i = 0; i < cards.length; i++) {
      (function (card) {
        card.addEventListener('mousemove', function (ev) { setSpot(card, ev); });
        card.addEventListener('mouseleave', function () {
          card.style.setProperty('--mx', '50%');
          card.style.setProperty('--my', '28%');
        });
      })(cards[i]);
    }
  }

  function bindTilt() {
    var stage = document.querySelector('[data-holo-tilt]');
    if (!stage) return;
    var fine = true;
    try {
      fine = !(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    } catch (e2) {}
    if (reduce || !fine) return;
    stage.addEventListener('mousemove', function (ev) {
      var r = stage.getBoundingClientRect();
      var px = (ev.clientX - r.left) / Math.max(1, r.width) - 0.5;
      var py = (ev.clientY - r.top) / Math.max(1, r.height) - 0.5;
      stage.style.transform = 'perspective(1000px) rotateX(' + (-py * 7).toFixed(2) + 'deg) rotateY(' + (px * 9).toFixed(2) + 'deg)';
    });
    stage.addEventListener('mouseleave', function () {
      stage.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });
  }

  resize();
  spawn();
  start();
  bindSpotlight();
  bindTilt();

  function refreshTheme() {
    if (reduce) frame();
  }
  document.addEventListener('sami:theme', refreshTheme);
  document.addEventListener('sami:appearance-change', refreshTheme);
  try {
    var themeWatch = new MutationObserver(refreshTheme);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-jqt'] });
  } catch (eTheme) {}

  window.addEventListener('resize', function () {
    resize();
    spawn();
    if (reduce) frame();
  });
  window.addEventListener('mousemove', onMove, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else start();
  });
  try {
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      var onMq = function () {
        reduce = !!mq.matches;
        stop();
        start();
      };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
      else if (mq.addListener) mq.addListener(onMq);
    }
  } catch (e3) {}
})();
