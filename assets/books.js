// A book with reflections opens when it is clicked: the cover swings back and a library card slides up
// from a pocket on the first page, with the newest one on it. With more than one, arrows (or the arrow keys) turn a page to the next card
(function () {
  var box = document.getElementById('opened');
  if (!box || !box.showModal) return;
  var tome = box.querySelector('.tome');
  var loan = box.querySelector('.loan');   // the library card
  var note = box.querySelector('.note');
  var turn = box.querySelector('.turn');
  var leaves = box.querySelectorAll('.leaf:not(.front)');   // the page that turns, then one already turned, lying under it
  var leaf = leaves[0];
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var notes = [];
  var at = 0;
  var turning = false;

  function show(i) {
    at = i;
    note.replaceChildren.apply(note, [].map.call(notes[i].children, function (e) { return e.cloneNode(true); }));
    turn.hidden = notes.length < 2;
    turn.querySelector('span').textContent = (i + 1) + ' of ' + notes.length;
    turn.firstElementChild.disabled = i === 0;
    turn.lastElementChild.disabled = i === notes.length - 1;
    leaves.forEach(function (l, n) { l.style.visibility = i > n ? 'visible' : 'hidden'; });   // the first page has none before it
    fit();
  }

  // a longer reflection is written smaller, so that it fits on the page; past the smallest size it scrolls
  function fit() {
    var text = note.querySelector('p');
    if (!text) return;
    for (var size = 13; size >= 12; size -= .5) {
      text.style.fontSize = size + 'px';
      if (note.scrollHeight <= note.clientHeight) break;
    }
  }
  addEventListener('resize', function () { if (box.open) fit(); });

  function go(step) {
    var i = at + step;
    if (turning || !notes[i]) return;
    if (still.matches) return show(i);
    turning = true;
    var lies = { transform: 'rotateY(-180deg)' };
    var covers = { transform: 'none' };
    function pop() {
      loan.animate([{ transform: 'translateY(84%)' }, {}], { duration: 650, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    }
    if (step > 0) show(i);   // the page turning over uncovers it
    leaf.animate(step > 0 ? [covers, lies] : [lies, covers], { duration: 600, easing: 'cubic-bezier(.4, 0, .3, 1)' }).onfinish = function () {
      if (step < 0) { show(i); pop(); }
      turning = false;
    };
  }

  turn.firstElementChild.addEventListener('click', function () { go(-1); });
  turn.lastElementChild.addEventListener('click', function () { go(1); });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
  });

  document.querySelectorAll('.shelf .noted').forEach(function (li) {
    var book = li.querySelector('.book');
    var cover = li.querySelector('.cover');
    var title = cover.querySelector('b').firstChild.textContent;   // without the subtitle
    var author = cover.querySelector('span:not(.number)').firstChild.textContent.trim();
    var found = li.querySelector('template').content.children;
    var hint = document.createElement('em');
    hint.textContent = 'Read ' + found.length + (found.length === 1 ? ' reflection' : ' reflections');
    cover.append(hint);
    li.setAttribute('role', 'button');
    li.setAttribute('aria-haspopup', 'dialog');
    li.setAttribute('aria-label', title + '. ' + hint.textContent);

    function open() {
      // the cover is on the outside, and again on the left once the book is open
      tome.querySelectorAll('.front i, .leaf:not(.front) i + i').forEach(function (side) {
        side.replaceChildren.apply(side, [].filter.call(cover.children, function (e) { return e !== hint; }).map(function (e) {
          if (!e.matches('.number')) return e.cloneNode(true);
          var number = document.createElement('span');
          number.textContent = e.textContent;
          return number;
        }));
      });
      tome.classList.toggle('pale', book.classList.contains('pale'));
      tome.style.setProperty('--w', li.style.getPropertyValue('--w'));
      tome.style.setProperty('--h', li.style.getPropertyValue('--h'));
      tome.querySelector('.head b').textContent = title;
      tome.querySelector('.head span').textContent = author;
      notes = found;
      turning = false;
      box.showModal();
      show(0);
    }
    li.addEventListener('click', open);
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open();
    });
  });

  // closes from the cross, or from anywhere outside the card and its arrows
  box.addEventListener('click', function (e) { if (!e.target.closest('.loan, .turn')) box.close(); });
})();
