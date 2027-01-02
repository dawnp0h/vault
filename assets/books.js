// A book with reflections opens when it is clicked: the cover swings back and a library card slides up
// from a pocket on the first page, with them on it, newest first
(function () {
  var box = document.getElementById('opened');
  if (!box || !box.showModal) return;
  var tome = box.querySelector('.tome');
  var loan = box.querySelector('.loan');   // the library card
  var note = box.querySelector('.note');

  document.querySelectorAll('.shelf .noted').forEach(function (li) {
    var cover = li.querySelector('.cover');
    var title = cover.querySelector('b').firstChild.textContent;   // without the subtitle
    var author = cover.querySelector('span:not(.number)').firstChild.textContent.trim();
    var found = li.querySelector('template').content.children;
    li.setAttribute('role', 'button');
    li.setAttribute('aria-haspopup', 'dialog');
    li.setAttribute('aria-label', title + '. Read ' + found.length + (found.length === 1 ? ' reflection' : ' reflections'));

    function open() {
      // the cover is on the outside, and again on the left once the book is open
      tome.querySelectorAll('.front i').forEach(function (side) {
        side.replaceChildren.apply(side, [].map.call(cover.children, function (e) {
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
    li.addEventListener('click', open);
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open();
    });
  });

  // closes from the cross, or from anywhere outside the card
  box.addEventListener('click', function (e) { if (!e.target.closest('.loan')) box.close(); });
})();
