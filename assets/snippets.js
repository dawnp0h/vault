// See more shows every snippet; See less folds them back to the first three
(function () {
  var more = document.querySelector('#snippets .more');
  if (!more) return;
  var list = document.getElementById('snippet-list');
  more.addEventListener('click', function () {
    var folded = list.classList.toggle('folded');
    list.querySelectorAll('li:nth-child(n+4)').forEach(function (li) { li.inert = folded; });
    more.textContent = folded ? 'See more' : 'See less';
    more.setAttribute('aria-expanded', String(!folded));
    if (folded) more.scrollIntoView({ block: 'nearest' });
  });
})();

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
      // the small map of where it was taken sits beside the picture
      var spot = card.querySelector('.spot');
      if (spot) frame.append(spot);
      box.showModal();
      box.scrollTop = 0;
    });
  });
  // the x or anywhere outside the polaroid closes it; Esc does too
  box.addEventListener('click', function (e) {
    var card = e.target.closest('figure');
    if (card && matchMedia('(hover: none)').matches) card.classList.toggle('words');
    if (e.target.closest('.shut') || !e.target.closest('figure, .spot')) box.close();
  });
})();
