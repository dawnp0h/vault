// Paper sways a little as it is scrolled, and comes to rest: the sticky notes and the word cards as the page goes by,
// and an opened paper (the note, a reflection in a book, a ticket, a postcard...) as its words are scrolled. The paper stays in its place and only tilts
(function () {
  var onPage = '.board > li, .on > .entry';
  var opened = '.leaflet, .loan, .ticket, .card, .label-back, .mail .back, .deck';
  var swaying = new Map();   // each paper that is moving: how far it is tilted, and how fast
  var seen = new Set();
  var last = new WeakMap();
  var frame = 0;
  var before = 0;

  var watch = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { seen[e.isIntersecting ? 'add' : 'delete'](e.target); });
  });
  document.querySelectorAll('.board > li, .entry').forEach(function (paper, i) {
    paper.lean = (i % 2 ? -1 : 1) * (1 + i % 3 * .2);   // neighbours do not move as one
    watch.observe(paper);
  });

  function push(paper, by) {
    var s = swaying.get(paper);
    if (!s) {
      // a wide paper tilts less, so that its edges move about as far as a small one's
      swaying.set(paper, s = { at: 0, speed: 0, rest: parseFloat(getComputedStyle(paper).rotate) || 0, most: Math.min(1.8, 420 / Math.max(paper.offsetWidth, paper.offsetHeight)) });
      paper.style.willChange = 'rotate';
    }
    s.speed += by * (paper.lean || 1) * s.most * .22;
    if (!frame) { before = performance.now(); frame = requestAnimationFrame(step); }
  }
  // a weight on a spring: each turn of the clock pulls it back and slows it
  function step(now) {
    var time = Math.min(.04, (now - before) / 1000);
    before = now;
    swaying.forEach(function (s, paper) {
      s.speed += (-70 * s.at - 5 * s.speed) * time;
      s.at = Math.max(-s.most, Math.min(s.most, s.at + s.speed * time));
      if (Math.abs(s.at) < .01 && Math.abs(s.speed) < .08 || !paper.isConnected) {
        paper.style.rotate = paper.style.willChange = '';
        swaying.delete(paper);
      } else paper.style.rotate = (s.rest + s.at).toFixed(3) + 'deg';
    });
    frame = swaying.size ? requestAnimationFrame(step) : 0;
  }

  addEventListener('scroll', function (e) {
    var page = e.target === document;
    var at = page ? scrollY : e.target.scrollTop;
    var moved = at - (last.get(e.target) || 0);
    last.set(e.target, at);
    if (!moved || window.calm && window.calm()) return;
    var by = Math.max(-30, Math.min(30, moved));
    if (page) seen.forEach(function (paper) { if (paper.matches(onPage)) push(paper, by); });
    else {
      var paper = e.target.closest(opened) || e.target.matches('dialog') && e.target.querySelector(opened);   // on a phone the postcard is scrolled with what is round it
      if (paper) push(paper, by);
    }
  }, { capture: true, passive: true });
})();
