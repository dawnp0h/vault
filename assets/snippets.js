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
      box.showModal();
      box.scrollTop = 0;
    });
  });
  // the x, a link, or anywhere outside the polaroid closes it; Esc does too
  box.addEventListener('click', function (e) {
    if (e.target.closest('.shut, a') || !e.target.closest('figure')) box.close();
  });
})();
