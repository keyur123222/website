// Home page: once the "KEYUR RANA" letters finish spinning in, a big bolt
// strikes the gap between the two words, forks into both, throws sparks,
// flashes the screen and briefly electrifies the name. Plays once per visit.
(function () {
  var KEY = "kr-struck";
  var hero = document.querySelector(".hero");
  var name = hero && hero.querySelector(".hero-name");
  if (!hero || !name) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var seen = false;
  try {
    seen = sessionStorage.getItem(KEY) === "1";
  } catch (e) {}
  if (reduce || seen || !window.Lightning) return;

  // Hold the tagline and buttons back until the strike reveals them.
  hero.classList.add("strike-armed");

  var L = window.Lightning;
  var rand = L.rand;
  var fired = false;

  var letters = name.querySelectorAll("span[style]");
  var last = letters[letters.length - 1];
  if (last) last.addEventListener("animationend", fire);

  // Fallback if animationend never arrives: only fire once the last letter
  // has actually landed, so the bolt never aims at letters still spinning.
  setTimeout(function check() {
    if (fired) return;
    if (last && getComputedStyle(last).opacity === "1") fire();
    else setTimeout(check, 400);
  }, 3500);

  // Safety net: whatever happens, never leave the tagline and buttons hidden.
  setTimeout(reveal, 9000);
  function reveal() {
    hero.classList.add("struck");
  }

  var waiting = false;

  function fire() {
    if (fired) return;
    // Don't waste the strike on a background tab; wait until it's visible.
    if (document.hidden) {
      if (!waiting) {
        waiting = true;
        document.addEventListener("visibilitychange", function onVis() {
          if (document.hidden) return;
          document.removeEventListener("visibilitychange", onVis);
          waiting = false;
          fire();
        });
      }
      return;
    }
    fired = true;
    try {
      run();
    } catch (e) {
      reveal();
    }
  }

  function run() {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch (e) {}

    var heroRect = hero.getBoundingClientRect();
    var w = heroRect.width, h = heroRect.height;

    var canvas = document.createElement("canvas");
    canvas.className = "strike-canvas";
    canvas.setAttribute("aria-hidden", "true");
    hero.prepend(canvas);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var flash = document.createElement("div");
    flash.className = "strike-flash";
    flash.setAttribute("aria-hidden", "true");
    document.body.appendChild(flash);

    // Impact point: the top of whichever letter sits closest to the middle
    // of the name. The bolt drops from (almost) straight above it.
    var nameRect = name.getBoundingClientRect();
    var mid = nameRect.left + nameRect.width / 2;
    var hit = letters[0];
    Array.prototype.forEach.call(letters, function (el) {
      var r = el.getBoundingClientRect(), hr = hit.getBoundingClientRect();
      if (Math.abs(r.left + r.width / 2 - mid) < Math.abs(hr.left + hr.width / 2 - mid)) hit = el;
    });
    var hr = hit.getBoundingClientRect();
    var tx = hr.left - heroRect.left + hr.width / 2;
    var ty = hr.top - heroRect.top + hr.height * 0.14;

    var x0 = tx + rand(-0.03, 0.03) * w;
    var segs = L.aimed(x0, -10, tx, ty, 3.4, 0.5);

    // Two short forks crackle down across the struck letter.
    [[hr.left + hr.width * 0.12, hr.top + hr.height * 0.62], [hr.left + hr.width * 0.88, hr.top + hr.height * 0.55]].forEach(function (p) {
      var px = p[0] - heroRect.left, py = p[1] - heroRect.top;
      var pts = [[tx, ty]];
      L.jag(tx, ty, px, py, Math.hypot(px - tx, py - ty) * 0.2, pts);
      segs.push({ pts: pts, width: 1.8, fade: 0.85 });
    });

    flash.style.setProperty("--fx", (tx / window.innerWidth) * 100 + "%");
    flash.style.setProperty("--fy", ((ty + heroRect.top) / window.innerHeight) * 100 + "%");

    // A couple of faint flickers in the clouds before the strike.
    var pre = [[0, 0.07], [70, 0], [150, 0.05], [220, 0]];
    pre.forEach(function (p) {
      setTimeout(function () {
        flash.style.opacity = String(p[1]);
      }, p[0]);
    });

    setTimeout(strike, 280);

    function boltLevel(t) {
      if (t < 50) return t / 50;
      if (t < 110) return 1 - ((t - 50) / 60) * 0.7;
      if (t < 170) return 0.3 + ((t - 110) / 60) * 0.7;
      if (t < 1100) return 1 - (t - 170) / 930;
      return 0;
    }

    function flashLevel(t) {
      if (t < 40) return (t / 40) * 0.5;
      if (t < 110) return 0.5 - ((t - 40) / 70) * 0.4;
      if (t < 160) return 0.1 + ((t - 110) / 50) * 0.2;
      if (t < 750) return 0.3 * (1 - (t - 160) / 590);
      return 0;
    }

    function strike() {
      var sparks = [];
      for (var i = 0; i < 22; i++) {
        var a = rand(Math.PI * 1.05, Math.PI * 1.95); // mostly upward and sideways
        var v = rand(2.5, 6.5);
        sparks.push({ x: tx, y: ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(280, 560) });
      }

      name.classList.add("electrified");
      var content = hero.querySelector(":scope > div");
      if (content) content.classList.add("shake");
      setTimeout(reveal, 250);

      var start = performance.now(), prev = start;
      requestAnimationFrame(function frame(now) {
        var t = now - start;
        var dt = Math.min(now - prev, 40) / 16.7;
        prev = now;

        ctx.clearRect(0, 0, w, h);
        L.draw(ctx, segs, boltLevel(t), 40);
        flash.style.opacity = String(flashLevel(t));

        var alive = false;
        ctx.lineCap = "round";
        sparks.forEach(function (s) {
          if (t > s.life) return;
          alive = true;
          var drag = Math.pow(0.9, dt);
          s.vx *= drag;
          s.vy = s.vy * drag + 0.12 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          var k = 1 - t / s.life;
          ctx.strokeStyle = "rgba(233, 213, 255, " + k + ")";
          ctx.shadowColor = "rgba(168, 85, 247, " + k + ")";
          ctx.shadowBlur = 10;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 2, s.y - s.vy * 2);
          ctx.stroke();
        });
        ctx.shadowBlur = 0;

        if (t < 1100 || alive) requestAnimationFrame(frame);
        else {
          canvas.remove();
          flash.remove();
        }
      });
    }
  }
})();
