// Shared lightning drawing used by storm.js (background) and strike.js
// (the big strike on the home page).
(function () {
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

  // A free bolt: a wandering spine that keeps its own heading, with thinner
  // branches that fan outward on alternating sides.
  function bolt(x, y, length, heading, width, depth) {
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
        segs = segs.concat(bolt(x, y, (length - travelled) * rand(0.4, 0.7), flare, width * 0.6, depth + 1));
        lastBranch = travelled;
      }
    }
    segs.unshift({ pts: pts, width: width, fade: [1, 0.75, 0.55, 0.4][depth] });
    return segs;
  }

  // An aimed bolt: wanders on the way down but always ends exactly on
  // (tx, ty). Side branches fan off the upper part.
  function aimed(x0, y0, tx, ty, width, branchChance) {
    var pts = [[x0, y0]];
    var segs = [];
    var dx = tx - x0, dy = ty - y0;
    var dist = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / dist, uy = dy / dist;
    var n = Math.max(6, Math.round(dist / 55));
    var off = 0, px = x0, py = y0, lastBranch = -1, side = 1;

    for (var i = 1; i <= n; i++) {
      var t = i / n;
      off = (off + rand(-30, 30)) * 0.8;
      var lateral = i === n ? 0 : off * Math.pow(1 - t, 0.6);
      var qx = x0 + ux * dist * t - uy * lateral;
      var qy = y0 + uy * dist * t + ux * lateral;
      var segLen = Math.sqrt((qx - px) * (qx - px) + (qy - py) * (qy - py));
      jag(px, py, qx, qy, segLen * 0.25, pts);

      if (t > 0.12 && t < 0.75 && i - lastBranch > 1 && Math.random() < branchChance) {
        side = -side;
        var heading = Math.atan2(qy - py, qx - px);
        segs = segs.concat(bolt(qx, qy, (1 - t) * dist * rand(0.35, 0.6), heading + side * rand(0.6, 0.95), width * 0.55, 1));
        lastBranch = i;
      }
      px = qx;
      py = qy;
    }
    segs.unshift({ pts: pts, width: width, fade: 1 });
    return segs;
  }

  // Stroke bolt segments: a purple glow, then a pale core on top.
  function draw(ctx, segs, alpha, glow) {
    if (alpha <= 0) return;
    glow = glow || 24;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    segs.forEach(function (s) {
      var a = alpha * s.fade;
      ctx.beginPath();
      ctx.moveTo(s.pts[0][0], s.pts[0][1]);
      for (var i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
      ctx.shadowColor = "rgba(168, 85, 247, " + a + ")";
      ctx.shadowBlur = glow;
      ctx.strokeStyle = "rgba(168, 85, 247, " + a * 0.6 + ")";
      ctx.lineWidth = s.width * 3;
      ctx.stroke();
      ctx.shadowBlur = glow / 4;
      ctx.strokeStyle = "rgba(240, 228, 255, " + a + ")";
      ctx.lineWidth = s.width;
      ctx.stroke();
    });
    ctx.shadowBlur = 0;
  }

  window.Lightning = { rand: rand, jag: jag, bolt: bolt, aimed: aimed, draw: draw };
})();
