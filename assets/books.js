// A book with reflections opens when it is clicked: the cover swings back and a library card slides up
// from a pocket on the first page, with them on it, newest first.
// A book of the Bible has its chapters under the reflections on the whole book; one with a reflection of its own opens it in their place.
// A book named on a word's card in Vocabulary opens from there too, with the word on its library card
(function () {
  var box = document.getElementById('opened');
  if (!box || !box.showModal) return;
  var tome = box.querySelector('.tome');
  var loan = box.querySelector('.loan');   // the library card
  var note = box.querySelector('.note');

  // without the subtitle
  function name(li) { return li.querySelector('.cover b').firstChild.textContent.trim(); }

  // word: a card from Vocabulary, when the book is opened from one
  function open(li, word) {
    var cover = li.querySelector('.cover');
    var notes = li.querySelector('template');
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
    tome.querySelector('.head b').textContent = name(li);
    tome.querySelector('.head span').textContent = cover.querySelector('span:not(.number)').firstChild.textContent.trim();
    note.replaceChildren(notes ? notes.content.cloneNode(true) : '');
    if (word) {
      var found = document.createElement('div');
      found.className = 'found-word';
      ['b', 'em', 'p'].forEach(function (part) { if (word.querySelector(part)) found.append(word.querySelector(part).cloneNode(true)); });
      note.prepend(found);
    }
    box.setAttribute('aria-label', name(li));
    box.showModal();
    note.scrollTop = 0;
  }

  // a chapter, and back to all of them
  note.addEventListener('click', function (e) {
    var chapter = e.target.closest('.chapters button');
    if (!chapter) return;
    var whole = [].slice.call(note.childNodes);
    var at = note.scrollTop;
    var head = tome.querySelector('.head b');
    var title = head.textContent;
    var back = document.createElement('button');
    back.type = 'button';
    back.className = 'back';
    back.textContent = 'All chapters';
    head.textContent = title + ' ' + chapter.textContent;
    note.replaceChildren(back, chapter.nextElementSibling.content.cloneNode(true));
    note.scrollTop = 0;
    back.focus({ preventScroll: true });
    back.addEventListener('click', function () {
      head.textContent = title;
      note.replaceChildren.apply(note, whole);
      note.scrollTop = at;
      chapter.focus({ preventScroll: true });
    });
  });

  document.querySelectorAll('.shelf .noted').forEach(function (li) {
    var inside = li.querySelector('template').dataset;
    var count = Number(inside.count);
    li.setAttribute('role', 'button');
    li.setAttribute('aria-haspopup', 'dialog');
    li.setAttribute('aria-label', name(li) + '. ' + (count ? 'Read ' + count + (count === 1 ? ' reflection' : ' reflections') : 'See its ' + inside.chapters + (inside.chapters === '1' ? ' chapter' : ' chapters')));
    li.addEventListener('click', function () { open(li); });
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open(li);
    });
  });

  // The book named on a word's card is a link: Books opens below Vocabulary, the page moves to the book, and the book opens
  document.querySelectorAll('.entry').forEach(function (entry) {
    var from = entry.querySelector('cite span');
    var li = [].filter.call(document.querySelectorAll('.shelf li'), function (li) { return name(li) === from.textContent.trim(); })[0];
    if (!li) return;
    var link = document.createElement('button');
    link.type = 'button';
    link.textContent = from.textContent;
    link.setAttribute('aria-haspopup', 'dialog');
    from.replaceChildren(link);
    link.addEventListener('click', function () {
      var calm = window.calm && window.calm();
      document.getElementById('books').dispatchEvent(new CustomEvent('below', { bubbles: true, detail: document.getElementById('vocabulary') }));
      li.closest('.shelves').dispatchEvent(new CustomEvent('fold', { detail: false }));
      li.focus({ preventScroll: true });
      li.scrollIntoView({ block: 'center', inline: 'center', behavior: calm ? 'auto' : 'smooth' });
      setTimeout(function () { if (!box.open) open(li, entry); }, calm ? 0 : 1100);
    });
  });

  // closes from the cross, or from anywhere outside the card
  box.addEventListener('click', function (e) { if (!e.target.closest('.loan')) box.close(); });
})();
