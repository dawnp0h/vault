// A book with a note opens when it is clicked: the cover swings back, a few pages turn, and the note pops up on the first page
(function () {
  var box = document.getElementById('opened');
  if (!box || !box.showModal) return;
  var tome = box.querySelector('.tome');

  document.querySelectorAll('.shelf .noted').forEach(function (li) {
    var book = li.querySelector('.book');
    var cover = li.querySelector('.cover');
    var title = cover.querySelector('b').firstChild.textContent;   // without the subtitle
    var hint = document.createElement('em');
    hint.textContent = 'Open for a note';
    cover.append(hint);
    li.setAttribute('role', 'button');
    li.setAttribute('aria-haspopup', 'dialog');
    li.setAttribute('aria-label', title + ', open for a note');

    function open() {
      var front = tome.querySelector('.front i');
      front.replaceChildren.apply(front, [].map.call(cover.querySelectorAll('b, span'), function (e) { return e.cloneNode(true); }));
      tome.classList.toggle('pale', book.classList.contains('pale'));
      tome.style.setProperty('--w', li.style.getPropertyValue('--w'));
      tome.style.setProperty('--h', li.style.getPropertyValue('--h'));
      tome.querySelector('.first > b').textContent = title;
      tome.querySelector('.note').replaceChildren(li.querySelector('template').content.cloneNode(true));
      box.showModal();
    }
    li.addEventListener('click', open);
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open();
    });
  });

  // closes from the cross, or from anywhere outside the note
  box.addEventListener('click', function (e) { if (!e.target.closest('.note')) box.close(); });
})();
