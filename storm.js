// Subtle purple storm background: drifting cloud glow (CSS) plus occasional
// lightning strikes drawn on a canvas. Only animates while a bolt is visible.
(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var bg = document.createElement("div");
  bg.className = "storm-bg";
  bg.setAttribute("aria-hidden", "true");
  bg.innerHTML = '<div class="storm-clouds"></div><div class="storm-flash"></div><canvas class="storm-canvas"></canvas>';
  document.body.prepend(bg);

  if (reduceMotion) return;

  var canvas = bg.querySelector("canvas");
  var flash = bg.querySelector(".storm-flash");
  var ctx = canvas.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w, h;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  // Break a straight segment into finer and finer jags (midpoint
  // displacement), so the bolt is jagged at every scale, not a few long lines.
  function jag(ax, ay, bx, by, disp, out) {
    if (disp < 1.5) {
      out.push([bx, by]);
      return;
    }
    var dx = bx - ax, dy = by - ay;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var off = rand(-disp, disp);
    var mx = (ax + bx) / 2 + (-dy / len) * off;
    var my = (ay + by) / 2 + (dx / len) * off;
    jag(ax, ay, mx, my, disp / 2, out);
    jag(mx, my, bx, by, disp / 2, out);
  }

  // Build one bolt: a wandering spine that keeps its own heading, with
  // thinner branches that fan outward on alternating sides.
  function makeBolt(x, y, length, heading, width, depth) {
    var pts = [[x, y]];
    var segs = [];
    var angle = heading;
    var travelled = 0;
    var lastBranch = 0;
    var side = Math.random() < 0.5 ? -1 : 1;
    var branchChance = depth === 0 ? 0.45 : 0.25;

    while (travelled < length) {
      var step = Math.min(rand(35, 70), length - travelled + 1);
      // wander, but drift back toward this bolt's own heading so branches
      // keep fanning out instead of bending back parallel to the trunk
      angle += rand(-0.35, 0.35);
      angle += (heading - angle) * 0.3;
      angle = Math.max(Math.PI * 0.08, Math.min(Math.PI * 0.92, angle));

      var nx = x + Math.cos(angle) * step;
      var ny = y + Math.sin(angle) * step;
      jag(x, y, nx, ny, step * 0.22, pts);
      x = nx;
      y = ny;
      travelled += step;

      var spaced = travelled - lastBranch > 80 && travelled > length * 0.15;
      if (depth < 3 && spaced && travelled < length * 0.85 && Math.random() < branchChance) {
        side = -side;
        var flare = heading + side * rand(0.6, 0.95);
        segs = segs.concat(makeBolt(x, y, (length - travelled) * rand(0.4, 0.7), flare, width * 0.6, depth + 1));
        lastBranch = travelled;
      }
    }
    segs.unshift({ pts: pts, width: width, fade: [1, 0.75, 0.55, 0.4][depth] });
    return segs;
  }

  function drawBolt(segs, alpha) {
    ctx.clearRect(0, 0, w, h);
    if (alpha <= 0) return;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    var base = alpha;
    segs.forEach(function (s) {
      alpha = base * s.fade;
      ctx.beginPath();
      ctx.moveTo(s.pts[0][0], s.pts[0][1]);
      for (var i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
      // glow
      ctx.shadowColor = "rgba(168, 85, 247, " + alpha + ")";
      ctx.shadowBlur = 24;
      ctx.strokeStyle = "rgba(168, 85, 247, " + alpha * 0.6 + ")";
      ctx.lineWidth = s.width * 3;
      ctx.stroke();
      // core
      ctx.shadowBlur = 6;
      ctx.strokeStyle = "rgba(237, 222, 255, " + alpha + ")";
      ctx.lineWidth = s.width;
      ctx.stroke();
    });
    ctx.shadowBlur = 0;
  }

  // Brightness over time: a main strike, a quick dip, a re-strike, then fade.
  function intensity(t) {
    if (t < 60) return t / 60;
    if (t < 130) return 1 - ((t - 60) / 70) * 0.75;
    if (t < 190) return 0.25 + ((t - 130) / 60) * 0.65;
    if (t < 900) return 0.9 * (1 - (t - 190) / 710);
    return 0;
  }

  var MAX_ALPHA = 0.5; // keep it subtle
  var MAX_FLASH = 0.1;

  function strike() {
    if (document.hidden) return schedule();
    var x = rand(w * 0.08, w * 0.92);
    var segs = makeBolt(x, -10, h * rand(0.5, 0.85), Math.PI / 2 + rand(-0.25, 0.25), rand(1.6, 2.4), 0);
    flash.style.setProperty("--fx", (x / w) * 100 + "%");
    var start = performance.now();
    function frame(now) {
      var t = now - start;
      var k = intensity(t);
      drawBolt(segs, k * MAX_ALPHA);
      flash.style.opacity = String(k * MAX_FLASH);
      if (t < 900) requestAnimationFrame(frame);
      else {
        ctx.clearRect(0, 0, w, h);
        flash.style.opacity = "0";
        schedule();
      }
    }
    requestAnimationFrame(frame);
  }

  function schedule(delay) {
    setTimeout(strike, delay != null ? delay : rand(5000, 11000));
  }

  schedule(1200);
})();
