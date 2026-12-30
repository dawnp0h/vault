// Opens a snippet picture full screen as a polaroid
(function () {
  var box = document.getElementById('polaroid');
  if (!box || !box.showModal) return;
  var frame = box.querySelector('div');
  document.querySelectorAll('#snippets .open').forEach(function (button) {
    button.addEventListener('click', function () {
      var card = button.closest('figure').cloneNode(true);
      var open = card.querySelector('.open');
      open.replaceWith(open.firstElementChild);
      card.querySelectorAll('[hidden]').forEach(function (e) { e.hidden = false; });
      frame.replaceChildren(card);
      // a small copy of the Travel map for the place the picture names
      var link = card.querySelector('a'), stop = link && document.querySelector(link.getAttribute('href'));
      var map = stop && stop.querySelector('.map');
      if (map) {
        var spot = document.createElement('a');
        spot.className = 'spot';
        spot.href = link.getAttribute('href');
        spot.append(map.cloneNode(true));
        ['b', 'small'].forEach(function (tag, i) {
          var words = stop.querySelector(i ? '.where span' : '.where b').textContent;
          var line = document.createElement(tag);
          line.textContent = words;
          if (words) spot.append(line);
        });
        frame.append(spot);
      }
      box.showModal();
      box.scrollTop = 0;
    });
  });
  // keep each hover label inside the window
  document.querySelectorAll('#snippets figure').forEach(function (f) {
    var place = function () {
      var r = f.getBoundingClientRect(), c = r.left + r.width / 2, half = 105, w = document.documentElement.clientWidth;
      f.style.setProperty('--shift', Math.max(8 + half - c, Math.min(0, w - 8 - half - c)) + 'px');
    };
    f.addEventListener('pointerenter', place);
    f.addEventListener('focusin', place);
  });
  // the x, a link, or anywhere outside the polaroid closes it; Esc does too
  box.addEventListener('click', function (e) {
    if (e.target.closest('.shut, a') || !e.target.closest('figure, .spot')) box.close();
  });
})();
