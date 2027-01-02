// Notable figures: while the cursor is on a portrait it smiles, and blinks now and then. data-eyes and data-mouth on each
// drawing say where they are, as "x y half-width half-height"; the line itself is bent there, so it stays one line
(function () {
  function boxes(text) {
    return (text || '').split(',').map(function (b) { return b.trim().split(/\s+/).map(Number); });
  }
  // 1 inside the box, fading to 0 a little outside it, so that the line bends without a break
  function near(d, half, pad) {
    var t = Math.min(1, Math.max(0, 1 - (Math.abs(d) - half) / pad));
    return t * t * (3 - 2 * t);
  }
  function ease(t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }

  document.querySelectorAll('.figures svg[data-eyes]').forEach(function (svg) {
    var eyes = boxes(svg.dataset.eyes);
    var mouths = boxes(svg.dataset.mouth);
    var item = svg.closest('li');
    var lines = [].map.call(svg.querySelectorAll('path'), function (path) {
      var d = path.getAttribute('d');
      return { path: path, d: d, parts: d.split(/(-?[\d.]+[ ,]+-?[\d.]+)/) };
    });
    var frame = 0;
    var start = 0;
    var last = 0;
    var smile = 0;

    function bend(shut) {
      lines.forEach(function (line) {
        line.path.setAttribute('d', line.parts.map(function (part, i) {
          if (i % 2 === 0) return part;
          var p = part.split(/[ ,]+/);
          var x = Number(p[0]);
          var y = Number(p[1]);
          eyes.forEach(function (e) {
            var w = near(x - e[0], e[2], 2.5) * near(y - e[1], e[3], 2.5) * shut;
            var u = (x - e[0]) / e[2];
            if (w) y += w * .94 * (e[1] + e[3] * .5 * (1 - Math.min(1, u * u)) - y);
          });
          mouths.forEach(function (m) {
            var w = near(x - m[0], m[2], 5) * near(y - m[1], m[3], 5) * smile;
            var u = Math.max(-1.1, Math.min(1.1, (x - m[0]) / m[2]));
            if (w) { y += w * m[2] * (.1 - .34 * u * u); x += w * m[2] * .09 * u; }
          });
          return x.toFixed(1) + ' ' + y.toFixed(1);
        }).join(''));
      });
    }

    function step(now) {
      var on = item.matches(':hover, :focus');
      var t = now - start;
      var gone = Math.min(50, now - last);
      last = now;
      // it is drawn first, then smiles
      var to = on ? ease((t - 900) / 450) : 0;
      smile = on ? Math.max(to, smile - gone / 300) : Math.max(0, smile - gone / 300);
      // two quick blinks, then one about every two and a half seconds
      var shut = 0;
      if (on) [1500, 1850].concat(t > 3000 ? 3000 + Math.floor((t - 3000) / 2500) * 2500 + 1200 : []).forEach(function (at) {
        shut = Math.max(shut, ease(1 - Math.abs(t - at) / 130));
      });
      if (!on && !smile) {
        lines.forEach(function (line) { line.path.setAttribute('d', line.d); });
        frame = 0;
        return;
      }
      bend(shut);
      frame = requestAnimationFrame(step);
    }
    function begin() {
      if (calm()) return;   // view.js: the visitor asked for less motion
      if (frame && smile) return;   // still smiling from a moment ago
      start = last = performance.now();
      if (!frame) frame = requestAnimationFrame(step);
    }
    item.addEventListener('pointerenter', begin);
    item.addEventListener('focus', begin);
  });
})();
