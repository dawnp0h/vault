// See all shows the whole list; See less folds it back. data-all says what is in it, such as 12 snippets. The list says how many stay in view with data-shown
document.querySelectorAll('.more[aria-controls]').forEach(function (more) {
  var list = document.getElementById(more.getAttribute('aria-controls'));
  more.addEventListener('click', function () {
    var folded = list.classList.toggle('folded');
    [].slice.call(list.children, Number(list.dataset.shown)).forEach(function (li) { li.inert = folded; });
    more.textContent = folded ? 'See all ' + list.dataset.all : 'See less';
    more.setAttribute('aria-expanded', String(!folded));
    if (folded) more.scrollIntoView({ block: 'nearest' });
  });
});

// A list with data-rows folds by what fits on the screen: that many rows stay in view, the next one fades, the rest wait behind See all.
// data-items names what the rows are made of when they stand in groups; a group's heading folds with its first row
document.querySelectorAll('[data-rows]').forEach(function (list) {
  var items = [].slice.call(list.dataset.items ? list.querySelectorAll(list.dataset.items) : list.children);
  var groups = list.dataset.items ? [].slice.call(list.children) : [];
  var folded = true;
  var width = 0;
  var more = document.createElement('button');
  more.type = 'button';
  more.className = 'more';
  more.hidden = true;
  list.after(more);

  function lay() {
    items.concat(groups).forEach(function (e) { e.classList.remove('peek', 'gone', 'faint'); });
    var tops = items.map(function (e) { return e.offsetTop; });
    var rows = tops.filter(function (t, i) { return tops.indexOf(t) === i; });
    // data-least: never fewer items than this, for when only one fits in a row
    var least = items[Math.min(Number(list.dataset.least || 1), items.length) - 1];
    var shown = Math.max(Number(list.dataset.rows), least ? rows.indexOf(least.offsetTop) + 1 : 0);
    items.forEach(function (e, i) {
      var row = rows.indexOf(tops[i]);
      e.inert = folded && row >= shown;
      e.classList.toggle('peek', folded && row === shown);
      e.classList.toggle('gone', folded && row > shown);
    });
    groups.forEach(function (g) {
      var first = items.filter(function (e) { return g.contains(e); })[0].classList;
      g.classList.toggle('gone', first.contains('gone'));
      g.classList.toggle('faint', first.contains('peek'));
    });
    more.hidden = rows.length <= shown || list.classList.contains('found');
    more.textContent = folded ? 'See all ' + list.dataset.all : 'See less';
    more.setAttribute('aria-expanded', String(!folded));
  }

  more.addEventListener('click', function () {
    folded = !folded;
    lay();
    if (folded) more.scrollIntoView({ block: 'nearest' });
  });
  // another script can fold or unfold the list, as Find by tag does
  list.addEventListener('fold', function (e) { folded = e.detail; lay(); });
  lay();
  // again when the window changes width, which changes how many fit in a row
  new ResizeObserver(function () {
    if (list.clientWidth === width) return;
    width = list.clientWidth;
    lay();
  }).observe(list);
});

// A book near the right end of its shelf moves left as it is picked up, just far enough for its cover to stay in view
document.querySelectorAll('.shelf li').forEach(function (book) {
  var shelf = book.parentNode;
  function room() {
    var cover = book.querySelector('.cover').offsetWidth;
    var right = book.getBoundingClientRect().left + book.offsetWidth * .75 + cover * .8 + 8;
    shelf.style.setProperty('--s', Math.max(0, Math.round(right - shelf.getBoundingClientRect().right + 24)));
  }
  book.addEventListener('pointerenter', room);
  book.addEventListener('focus', room);
});

// Under a row too long for the page, something shows how far along it you are. Under books it is a slim ruler: the line there
// stands tall, and the ones beside it rise a little. Under cassettes it is a plain slim bar. Both can be dragged or clicked
document.querySelectorAll('.shelf, .rack').forEach(function (shelf) {
  var ruler = document.createElement('div');
  var plain = shelf.matches('.rack');
  ruler.className = plain ? 'bar' : 'ruler';
  if (plain) ruler.append(document.createElement('i'));
  ruler.setAttribute('aria-hidden', 'true');
  shelf.after(ruler);

  // Want to read, above the shelf, slides it along to those books. Pressed there, it slides back to the start
  var label = shelf.parentNode.querySelector('.ends > .n');
  var jump = label && document.createElement('button');
  if (jump) {
    jump.type = 'button';
    jump.textContent = label.textContent;
    label.replaceChildren(jump);
    jump.addEventListener('click', function () {
      var to = Math.min(most(), shelf.querySelector('.want').offsetLeft - shelf.offsetLeft - parseFloat(getComputedStyle(shelf).paddingLeft));
      var calm = window.calm && window.calm() || matchMedia('(prefers-reduced-motion: reduce)').matches;
      shelf.scrollTo({ left: Math.abs(shelf.scrollLeft - to) < 3 ? 0 : to, behavior: calm ? 'auto' : 'smooth' });
    });
  }

  // how far it scrolls, measured to the last item where it stands, as books that move aside make the shelf seem longer
  function most() {
    var last = shelf.lastElementChild;
    return last.offsetLeft + last.offsetWidth - shelf.offsetLeft + parseFloat(getComputedStyle(shelf).paddingRight) - shelf.clientWidth;
  }
  function lay() {
    var far = most();
    ruler.hidden = far <= 1;
    if (jump) jump.disabled = far <= 1;   // all in view already
    if (ruler.hidden) return;
    var at = Math.min(1, Math.max(0, shelf.scrollLeft / far));
    if (plain) {
      var part = shelf.clientWidth / (shelf.clientWidth + far);
      ruler.firstChild.style.width = part * 100 + '%';
      ruler.firstChild.style.left = at * (1 - part) * 100 + '%';
      return;
    }
    var lines = Math.round(ruler.clientWidth / 9) + 1;
    while (ruler.children.length > lines) ruler.lastChild.remove();
    while (ruler.children.length < lines) ruler.append(document.createElement('i'));
    var here = Math.round(at * (lines - 1));
    [].forEach.call(ruler.children, function (line, n) {
      var off = Math.abs(n - here);
      line.className = off ? off < 4 ? 'by' + off : '' : 'here';
    });
  }
  function move(e) {
    var track = ruler.getBoundingClientRect();
    var held = plain ? ruler.firstChild.offsetWidth : 0;   // the dark part is held by its middle
    shelf.scrollLeft = (e.clientX - track.left - held / 2) / (track.width - held) * most();
  }
  ruler.addEventListener('pointerdown', function (e) {
    ruler.setPointerCapture(e.pointerId);
    e.preventDefault();
    shelf.style.scrollSnapType = 'none';
    move(e);
  });
  ruler.addEventListener('pointermove', function (e) { if (ruler.hasPointerCapture(e.pointerId)) move(e); });
  ruler.addEventListener('lostpointercapture', function () { shelf.style.scrollSnapType = ''; });
  shelf.addEventListener('scroll', lay, { passive: true });
  new ResizeObserver(lay).observe(shelf);
  lay();
});
