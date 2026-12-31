// See more shows the whole list; See less folds it back. The list says how many stay in view with data-shown
document.querySelectorAll('.more').forEach(function (more) {
  var list = document.getElementById(more.getAttribute('aria-controls'));
  more.addEventListener('click', function () {
    var folded = list.classList.toggle('folded');
    [].slice.call(list.children, Number(list.dataset.shown)).forEach(function (li) { li.inert = folded; });
    more.textContent = folded ? 'See more' : 'See less';
    more.setAttribute('aria-expanded', String(!folded));
    if (folded) more.scrollIntoView({ block: 'nearest' });
  });
});

// A list with data-rows folds by what fits on the screen: that many rows stay in view, the next one fades, the rest wait behind See more.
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
    more.hidden = rows.length <= shown;
    more.textContent = folded ? 'See more' : 'See less';
    more.setAttribute('aria-expanded', String(!folded));
  }

  more.addEventListener('click', function () {
    folded = !folded;
    lay();
    if (folded) more.scrollIntoView({ block: 'nearest' });
  });
  lay();
  // again when the window changes width, which changes how many fit in a row
  new ResizeObserver(function () {
    if (list.clientWidth === width) return;
    width = list.clientWidth;
    lay();
  }).observe(list);
});

// A book to read moves left as it is picked up. On a phone it can stand at the left of the shelf, so it moves no further than it has room for
document.querySelectorAll('.shelf .want').forEach(function (book) {
  function room() { book.style.setProperty('--x', book.offsetLeft); }
  book.addEventListener('pointerenter', room);
  book.addEventListener('focus', room);
});
