// A book opens when its spine is clicked: its cover slides out with the drawing. One book is open at a time, and clicking its spine again closes it
(function () {
  var open = null;
  function turn(li, on) {
    li.classList.toggle('open', on);
    li.querySelector('.spine').setAttribute('aria-expanded', String(on));
  }
  document.querySelectorAll('.shelf .spine').forEach(function (spine) {
    var li = spine.parentNode;
    spine.addEventListener('click', function () {
      if (open && open !== li) turn(open, false);
      turn(li, open !== li);
      open = open === li ? null : li;
    });
    // a cover that would end outside the shelf is brought into view once it is out
    li.addEventListener('transitionend', function (e) {
      if (e.propertyName !== 'width' || e.target !== li || open !== li) return;
      var shelf = li.parentNode;
      var over = li.getBoundingClientRect().right - shelf.getBoundingClientRect().right;
      if (over > 0) shelf.scrollBy({ left: over, behavior: 'smooth' });
    });
  });
})();

// Read reflections, on the cover, opens the book itself: the cover swings back and a library card slides up
// from a pocket on the first page, with them on it, newest first
(function () {
  var box = document.getElementById('opened');
  if (!box || !box.showModal) return;
  var tome = box.querySelector('.tome');
  var loan = box.querySelector('.loan');   // the library card
  var note = box.querySelector('.note');

  document.querySelectorAll('.shelf .read').forEach(function (read) {
    var li = read.closest('li');
    var cover = li.querySelector('.cover');
    var title = cover.querySelector('b').firstChild.textContent;   // without the subtitle
    var author = cover.querySelector('span').firstChild.textContent.trim();

    function open() {
      // the cover is on the outside, and again on the left once the book is open
      tome.querySelectorAll('.front i').forEach(function (side) {
        side.replaceChildren.apply(side, [].filter.call(cover.children, function (e) { return e !== read; }).map(function (e) {
          if (!e.matches('.number')) return e.cloneNode(true);
          var number = document.createElement('span');
          number.textContent = e.textContent;
          return number;
        }));
      });
      tome.style.setProperty('--c', getComputedStyle(li).getPropertyValue('--c'));
      tome.style.setProperty('--w', li.style.getPropertyValue('--w'));
      tome.style.setProperty('--h', li.style.getPropertyValue('--h'));
      tome.querySelector('.head b').textContent = title;
      tome.querySelector('.head span').textContent = author;
      note.replaceChildren(li.querySelector('template').content.cloneNode(true));
      box.showModal();
      note.scrollTop = 0;
    }
    read.addEventListener('click', open);
  });

  // closes from the cross, or from anywhere outside the card
  box.addEventListener('click', function (e) { if (!e.target.closest('.loan')) box.close(); });
})();
