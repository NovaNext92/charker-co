/* Intro: a rotary buffer sweeps across the logo and polishes it away,
   revealing the site underneath. Plays once per browser session. */
(function () {
  var intro = document.getElementById('intro');

  function ready() { document.body.classList.add('ready'); }

  window.CK_replayIntro = function () {
    location.href = location.pathname + '?intro';
  };

  if (!intro || document.documentElement.classList.contains('no-intro')) {
    if (intro) intro.remove();
    ready();
    return;
  }

  var logoC = document.getElementById('intro-logo');
  var fxC = document.getElementById('intro-fx');
  var buf = document.getElementById('buffer');
  var lctx = logoC.getContext('2d');
  var fctx = fxC.getContext('2d');

  var W, H, L, R;
  var raf = 0, finished = false;

  // Timeline (ms from start)
  var T_ENTER = 350, T_BUFF = 1000, T_BUFF_END = 3400, T_EXIT_END = 3900, T_END = 4400;

  document.body.style.overflow = 'hidden';

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(raf);
    try { sessionStorage.setItem('ck-intro', '1'); } catch (e) {}
    intro.classList.add('done');
    document.body.style.overflow = '';
    ready();
    if (location.search.indexOf('intro') !== -1 && history.replaceState) {
      history.replaceState(null, '', location.pathname + location.hash);
    }
    setTimeout(function () { intro.remove(); }, 1000);
  }

  document.getElementById('intro-skip').addEventListener('click', finish);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') finish(); });
  setTimeout(finish, 9000); // safety net

  var img = new Image();
  img.onload = start;
  img.onerror = finish;
  img.src = 'img/logo.png';

  function layout() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    [logoC, fxC].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var lw = Math.min(W * (W < 600 ? 0.92 : 0.86), 880);
    var lh = lw * img.height / img.width;
    L = { x: (W - lw) / 2, y: (H - lh) / 2 - H * 0.02, w: lw, h: lh };
    R = Math.max(30, lw * 0.085);
    buf.style.setProperty('--r', R + 'px');

    lctx.clearRect(0, 0, W, H);
    lctx.drawImage(img, L.x, L.y, L.w, L.h);
    lctx.globalCompositeOperation = 'destination-out';
  }

  // Back-and-forth passes over the logo, like a real polishing pattern
  function buildPass() {
    var rows = Math.max(2, Math.ceil(L.h / (R * 1.15)));
    var x0 = L.x - R * 0.15, x1 = L.x + L.w + R * 0.15;
    var top = L.y + R * 0.5, bot = Math.max(top, L.y + L.h - R * 0.5);
    var pts = [];
    for (var i = 0; i < rows; i++) {
      var y = top + (bot - top) * i / (rows - 1);
      if (i % 2 === 0) pts.push([x1, y], [x0, y]);
      else pts.push([x0, y], [x1, y]);
    }
    return smooth(pts, 3);
  }

  // Chaikin corner cutting, endpoints kept
  function smooth(pts, iter) {
    for (var k = 0; k < iter; k++) {
      var out = [pts[0]];
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1];
        out.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25]);
        out.push([a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]);
      }
      out.push(pts[pts.length - 1]);
      pts = out;
    }
    return pts;
  }

  function measure(pts) {
    var acc = [0];
    for (var i = 1; i < pts.length; i++) {
      acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    return acc;
  }

  function pointAt(pts, acc, f) {
    var d = f * acc[acc.length - 1];
    var i = 1;
    while (i < acc.length - 1 && acc[i] < d) i++;
    var seg = acc[i] - acc[i - 1] || 1;
    var t = (d - acc[i - 1]) / seg;
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
  }

  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function clamp01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeIn(t) { return t * t * t; }
  function cruise(t) { return t - 0.3 * Math.sin(2 * Math.PI * t) / (2 * Math.PI); }

  function erase(x, y) {
    var g = lctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.62, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = g;
    lctx.beginPath();
    lctx.arc(x, y, R, 0, Math.PI * 2);
    lctx.fill();
  }

  // Soft gloss left behind the pad: a fresh-polish sheen, never marks
  function shine(x, y) {
    var g = fctx.createRadialGradient(x, y, 0, x, y, R * 1.5);
    g.addColorStop(0, 'rgba(233,229,223,0.05)');
    g.addColorStop(0.5, 'rgba(188,167,138,0.02)');
    g.addColorStop(1, 'rgba(188,167,138,0)');
    fctx.fillStyle = g;
    fctx.beginPath();
    fctx.arc(x, y, R * 1.5, 0, Math.PI * 2);
    fctx.fill();
  }

  function glint(x, y, s) {
    fctx.fillStyle = 'rgba(233,229,223,.9)';
    fctx.beginPath();
    fctx.moveTo(x, y - s); fctx.quadraticCurveTo(x, y, x + s * .28, y);
    fctx.quadraticCurveTo(x, y, x, y + s); fctx.quadraticCurveTo(x, y, x - s * .28, y);
    fctx.quadraticCurveTo(x, y, x, y - s);
    fctx.moveTo(x - s * .7, y); fctx.quadraticCurveTo(x, y, x, y - s * .2);
    fctx.quadraticCurveTo(x, y, x + s * .7, y); fctx.quadraticCurveTo(x, y, x, y + s * .2);
    fctx.quadraticCurveTo(x, y, x - s * .7, y);
    fctx.fill();
  }

  function fadeFx(amount) {
    fctx.globalCompositeOperation = 'destination-out';
    fctx.fillStyle = 'rgba(0,0,0,' + amount + ')';
    fctx.fillRect(0, 0, W, H);
    fctx.globalCompositeOperation = 'source-over';
  }

  function start() {
    layout();
    intro.classList.add('loaded');

    var pass = buildPass();
    var acc = measure(pass);
    var first = pass[0], last = pass[pass.length - 1];
    var enterFrom = [W + R * 3, first[1] - R * 2.5];
    var exitTo = [last[0] < W / 2 ? -R * 4 : W + R * 4, H + R * 4];

    var t0 = performance.now();
    var prev = null, prevX = enterFrom[0], tilt = -32, trail = [];
    var logoFaded = false, gleamed = false;

    function frame(now) {
      var t = now - t0;
      var p, buffing = false;

      if (t < T_ENTER) p = enterFrom;
      else if (t < T_BUFF) p = lerp(enterFrom, first, easeOut((t - T_ENTER) / (T_BUFF - T_ENTER)));
      else if (t < T_BUFF_END) {
        buffing = true;
        var f = (t - T_BUFF) / (T_BUFF_END - T_BUFF);
        p = pointAt(pass, acc, cruise(f));
        // small orbit on top of the path: the wobble of a hand-held machine
        var amp = R * 0.13 * Math.sin(Math.PI * f);
        p = [p[0] + Math.cos(t * 0.03) * amp, p[1] + Math.sin(t * 0.03) * amp];
      } else p = lerp(last, exitTo, easeIn(clamp01((t - T_BUFF_END) / (T_EXIT_END - T_BUFF_END))));

      // Machine tilts slightly with its direction of travel
      var vx = p[0] - prevX; prevX = p[0];
      tilt += ((-32 + Math.max(-9, Math.min(9, vx * 0.6))) - tilt) * 0.15;
      buf.style.setProperty('--tilt', tilt.toFixed(2) + 'deg');
      buf.style.transform = 'translate(' + (p[0] - R) + 'px,' + (p[1] - R) + 'px)';

      fadeFx(buffing ? 0.1 : 0.12);
      if (buffing) {
        if (prev) {
          var dist = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
          var steps = Math.max(1, Math.ceil(dist / (R * 0.2)));
          for (var i = 1; i <= steps; i++) {
            erase(prev[0] + (p[0] - prev[0]) * i / steps, prev[1] + (p[1] - prev[1]) * i / steps);
          }
        } else erase(p[0], p[1]);
        prev = p;
        shine(p[0], p[1]);
        trail.push(p);
        if (trail.length > 14 && Math.random() < 0.18) {
          var q = trail[trail.length - 10 - Math.floor(Math.random() * 4)];
          glint(q[0] + (Math.random() - .5) * R, q[1] + (Math.random() - .5) * R, R * (0.12 + Math.random() * 0.14));
        }
      }

      if (!logoFaded && t > T_BUFF_END) {
        logoFaded = true;
        logoC.style.opacity = '0'; // clear any specks the pad missed
      }
      if (!gleamed && t > T_EXIT_END - 200) {
        gleamed = true;
        intro.classList.add('gleam');
      }
      if (t >= T_END) { finish(); return; }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
})();
