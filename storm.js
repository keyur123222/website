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

  var L = window.Lightning;
  var rand = L.rand;

  function drawBolt(segs, alpha) {
    ctx.clearRect(0, 0, w, h);
    L.draw(ctx, segs, alpha, 24);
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
    var segs = L.bolt(x, -10, h * rand(0.5, 0.85), Math.PI / 2 + rand(-0.25, 0.25), rand(1.6, 2.4), 0);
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
