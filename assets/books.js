// A book with reflections opens when it is clicked: the cover swings back and a library card slides up
// from a pocket on the first page, with them on it, newest first.
// A book of the Bible has its chapters above the reflections on the whole book; one with a reflection of its own opens it in their place.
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
    note.querySelectorAll('.chapters button').forEach(function (b) { if (seen.has(name(li) + b.textContent.trim())) b.classList.add('seen'); });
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

  // A chapter opens like a window of an advent calendar: its door swings open, and the paper behind it grows from there to fill the card.
  // Going back shrinks it into its window again, and the door stays ajar
  var seen = new Set();
  function still() { return window.calm && window.calm() || matchMedia('(prefers-reduced-motion: reduce)').matches; }
  // the window's place on the card, as what has to be cut away on each side
  function place(chapter) {
    var x = chapter.offsetLeft - note.offsetLeft, y = chapter.offsetTop - note.offsetTop - note.scrollTop;
    return 'inset(' + [y, note.clientWidth - x - chapter.offsetWidth, note.clientHeight - y - chapter.offsetHeight, x].map(function (n) { return Math.max(0, n) + 'px'; }).join(' ') + ' round 3px)';
  }
  note.addEventListener('click', function (e) {
    var chapter = e.target.closest('.chapters button');
    if (!chapter || note.querySelector('.opening')) return;
    var head = tome.querySelector('.head b');
    var title = head.textContent;
    chapter.classList.add('opening');
    setTimeout(function () {
      if (!chapter.isConnected || !box.open) return;   // closed in the meantime
      var number = chapter.querySelector('.door').textContent;
      var whole = [].slice.call(note.childNodes);
      var at = note.scrollTop;
      var from = place(chapter);
      var back = document.createElement('button');
      back.type = 'button';
      back.className = 'back';
      back.textContent = 'All chapters';
      head.textContent = (title === 'Psalms' ? 'Psalm' : title) + ' ' + number;
      note.replaceChildren(back, chapter.nextElementSibling.content.cloneNode(true));
      note.scrollTop = 0;
      back.focus({ preventScroll: true });
      if (!still()) note.animate([{ clipPath: from, backgroundColor: '#fff' }, { clipPath: 'inset(0 round 3px)', backgroundColor: 'rgb(255 255 255 / 0)' }], { duration: 520, easing: 'cubic-bezier(.3, .7, .2, 1)' });
      seen.add(title + number);
      back.addEventListener('click', function () {
        function home() {
          head.textContent = title;
          note.replaceChildren.apply(note, whole);
          note.scrollTop = at;
          chapter.focus({ preventScroll: true });
          chapter.classList.add('seen');
          chapter.offsetWidth;   // the door starts from wide open
          chapter.classList.remove('opening');
        }
        if (still()) return home();
        back.disabled = true;
        note.animate([{ clipPath: 'inset(0 round 3px)' }, { clipPath: from }], { duration: 300, easing: 'cubic-bezier(.5, 0, .8, .4)' }).onfinish = function () { if (back.isConnected) home(); };
      });
    }, still() ? 0 : 430);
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
    if (!from) return;   // not from a book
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
  box.addEventListener('click', function (e) { if (e.composedPath().indexOf(loan) < 0) box.close(); });
})();
