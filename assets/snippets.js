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
        var name = document.createElement('b');
        name.textContent = stop.querySelector('.where b').textContent;
        spot.append(name);
        frame.append(spot);
      }
      box.showModal();
      box.scrollTop = 0;
    });
  });
  // the x, a link, or anywhere outside the polaroid closes it; Esc does too
  box.addEventListener('click', function (e) {
    var card = e.target.closest('figure');
    if (card && matchMedia('(hover: none)').matches) card.classList.toggle('words');
    if (e.target.closest('.shut, a') || !e.target.closest('figure, .spot')) box.close();
  });
})();
