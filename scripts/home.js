(function () {
  'use strict';

  var word = document.getElementById('rotateWord');
  if (word) {
    var phrases = ['computer networks', 'Linux systems', 'service monitoring', 'web interfaces'];
    var index = 0;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      setInterval(function () {
        word.classList.add('is-out');
        setTimeout(function () {
          index = (index + 1) % phrases.length;
          word.textContent = phrases[index];
          word.classList.remove('is-out');
        }, 280);
      }, 2800);
    }
  }

  var canvas = document.getElementById('netCanvas');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var parent = canvas.parentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nodes = [];
  var mouse = { x: -9999, y: -9999 };
  var raf = 0;
  var live = false;
  var width = 0;
  var height = 0;

  function resize() {
    var rect = parent.getBoundingClientRect();
    width = Math.max(rect.width, 1);
    height = Math.max(rect.height, 1);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.max(14, Math.min(40, Math.round(width * height / 15000)));
    nodes = [];
    for (var i = 0; i < count; i += 1) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.7 + 1.2
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    var i, j, a, b, dx, dy, dist;
    for (i = 0; i < nodes.length; i += 1) {
      a = nodes[i];
      if (!reduceMotion) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
        dx = a.x - mouse.x;
        dy = a.y - mouse.y;
        dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 130) {
          a.x += (dx / dist) * 0.7;
          a.y += (dy / dist) * 0.7;
        }
      }
    }
    for (i = 0; i < nodes.length; i += 1) {
      for (j = i + 1; j < nodes.length; j += 1) {
        a = nodes[i];
        b = nodes[j];
        dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 148) {
          ctx.strokeStyle = 'rgba(196, 181, 253, ' + ((1 - dist / 148) * 0.55) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    for (i = 0; i < nodes.length; i += 1) {
      a = nodes[i];
      ctx.fillStyle = '#f5f3ff';
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame() {
    draw();
    if (live) raf = requestAnimationFrame(frame);
  }

  function play() {
    if (reduceMotion) {
      draw();
      return;
    }
    if (live) return;
    live = true;
    frame();
  }

  function stop() {
    live = false;
    cancelAnimationFrame(raf);
  }

  resize();
  play();

  if ('ResizeObserver' in window) {
    var observer = new ResizeObserver(function () {
      resize();
      if (reduceMotion) draw();
    });
    observer.observe(parent);
  } else {
    window.addEventListener('resize', function () {
      resize();
      if (reduceMotion) draw();
    });
  }

  parent.addEventListener('pointermove', function (event) {
    var rect = parent.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
  });

  parent.addEventListener('pointerleave', function () {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else play();
  });
})();
