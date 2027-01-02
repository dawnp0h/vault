// Quotes, Vocabulary and Phrases: the bar at the top leaves only the quotes, words and phrases that hold what is typed in it, and the one under Vocabulary only its words.
// Vocabulary: pointing at a word in a drawer, tapping it or reaching it with the Tab key shows its card. Words and phrases have a drawer each, and each has one card out.
// A book's tag, under Vocabulary, leaves only the words that came from it.
// Every card in a drawer is as tall as the longest one, measured once, so nothing on the page shifts from word to word
(function () {
var section = document.getElementById('vocabulary');
if (!section) return;
var sorts = [];
// capitals, accents and the shape of an apostrophe make no difference to what is found
function plain(text) { return text.normalize('NFD').replace(/[\u0300-\u036f\u00ad]/g, '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase(); }
function holds(item, typed) {
  if (!typed) return true;
  // not the names of the dictionary and the kinds, which are on every card
  item.text = item.text || plain([].map.call(item.querySelectorAll('blockquote, figcaption, .entry b, .entry > p, dd, cite'), function (e) { return e.textContent; }).join(' '));
  return item.text.indexOf(typed) > -1;
}
section.querySelectorAll('.drawer').forEach(function (drawer) {
  var words = [].slice.call(drawer.querySelectorAll('.words > li'));
  var out = words[0];
  var wide = 0;
  function measure() {
    if (!drawer.offsetWidth) return;
    wide = drawer.offsetWidth;
    drawer.style.removeProperty('--tall');
    var tall = Math.max.apply(null, words.map(function (w) { return w.querySelector('.entry').offsetHeight; }));
    drawer.style.setProperty('--tall', tall + 'px');
  }
  new ResizeObserver(function () { if (drawer.offsetWidth !== wide) measure(); }).observe(drawer);
  // a slim bar down the left of the drawer, as under the cassettes: the dark part is what is in view. It can be dragged or clicked
  var list = drawer.querySelector('.words');
  var slide = document.createElement('div');
  slide.className = 'slide';
  slide.setAttribute('aria-hidden', 'true');
  slide.append(document.createElement('i'));
  drawer.append(slide);
  function slid() {
    var far = list.scrollHeight - list.clientHeight;
    slide.hidden = far < 2;
    if (slide.hidden) return;
    slide.style.top = list.offsetTop + 14 + 'px';
    slide.style.height = list.clientHeight - 14 + 'px';
    var part = Math.max(.12, list.clientHeight / list.scrollHeight);
    slide.firstChild.style.height = part * 100 + '%';
    slide.firstChild.style.top = list.scrollTop / far * (1 - part) * 100 + '%';
  }
  function slideTo(e) {
    var track = slide.getBoundingClientRect();
    var held = slide.firstChild.offsetHeight;   // the dark part is held by its middle
    list.scrollTop = (e.clientY - track.top - held / 2) / (track.height - held) * (list.scrollHeight - list.clientHeight);
  }
  slide.addEventListener('pointerdown', function (e) { slide.setPointerCapture(e.pointerId); e.preventDefault(); slideTo(e); });
  slide.addEventListener('pointermove', function (e) { if (slide.hasPointerCapture(e.pointerId)) slideTo(e); });
  list.addEventListener('scroll', slid, { passive: true });
  new ResizeObserver(slid).observe(list);
  if (document.fonts) document.fonts.ready.then(measure);
  function show(word) {
    if (word === out) return;
    out.classList.remove('on');
    out.querySelector('button').setAttribute('aria-expanded', 'false');
    word.classList.add('on');
    word.querySelector('button').setAttribute('aria-expanded', 'true');
    out = word;
  }
  // the words from one book, those that hold what is typed, or all of them, with a tab at each new letter
  sorts.push(function (book, typed, everywhere) {
    var left = words.filter(function (w) { return !(w.hidden = Boolean(book) && w.dataset.book !== book || !holds(w, typed)); });
    var letter = '';
    left.forEach(function (w) {
      var tab = w.querySelector('i');
      tab.hidden = tab.textContent === letter;
      letter = tab.textContent;
    });
    var part = drawer.parentNode;
    part.hidden = !left.length && !(part.querySelector('.find') && !everywhere);   // its own bar and the books' tags stay within reach
    drawer.hidden = !left.length;
    part.querySelector('.n').textContent = '(' + left.length + ')';
    drawer.querySelector('.words').scrollTop = 0;
    slid();
    // what is typed brings out the word that starts with it, before one that only mentions it
    if (left.length) show(typed && left.filter(function (w) { return plain(w.querySelector('b').textContent).indexOf(typed) === 0; })[0] || left[0]);
    return left.length;
  });
  words.forEach(function (word) {
    var button = word.querySelector('button');
    function lift() { show(word); }
    button.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') lift(); });
    button.addEventListener('click', lift);
    button.addEventListener('focus', lift);
  });
});

// Each part is folded to its first row until See all is pressed: one quote with the next one fading, or the top of the drawer.
// Looking for something, or choosing a book, opens them, and they fold back as they were afterwards
var folds = [].map.call(section.querySelectorAll('.part'), function (part) {
  var rows = [].slice.call(part.querySelectorAll('.said'));
  var words = [].slice.call(part.querySelectorAll('.words > li'), 3);
  var folded = rows.length !== 1;
  var more = document.createElement('button');
  more.type = 'button';
  more.className = 'more';
  part.append(more);
  function lay(finding) {
    var shut = folded && !finding;
    part.classList.toggle('folded', shut);
    rows.slice(1).concat(words).forEach(function (e) { e.inert = shut; });
    more.hidden = Boolean(finding) || rows.length === 1;
    more.textContent = folded ? 'See all ' + part.dataset.all : 'See less';
    more.setAttribute('aria-expanded', String(!folded));
  }
  more.addEventListener('click', function () {
    folded = !folded;
    lay();
    if (folded) more.scrollIntoView({ block: 'nearest' });
  });
  lay();
  return lay;
});

var find = section.querySelector('.find');
var all = find.querySelector('.all');
var inner = find.querySelector('input');      // the bar under Vocabulary, for its words alone
var seek = section.querySelector('.seek');
var bar = seek.querySelector('input');        // the bar at the top, for all three parts
var quotes = [].slice.call(section.querySelectorAll('.said'));
var chosen = '';                              // the book whose tag is pressed
function look() {
  var typed = plain(bar.value);
  var word = typed || plain(inner.value);
  find.hidden = Boolean(typed);
  var said = quotes.filter(function (q) { return !(q.hidden = !holds(q, typed)); }).length;
  if (quotes.length) {
    quotes[0].closest('.part').hidden = !said;
    quotes[0].closest('.part').querySelector('.n').textContent = '(' + said + ')';
  }
  // the first drawer is Vocabulary. A book opens the words and the phrases, and the bar under Vocabulary only the words
  var counts = sorts.map(function (sort, i) { return sort(chosen, i ? typed : word, typed); });
  folds.forEach(function (lay, i) {
    var drawer = quotes.length ? i - 1 : i;
    lay(drawer < 0 ? typed : drawer ? typed || chosen : word || chosen);
  });
  var found = counts.reduce(function (sum, n) { return sum + n; }, said);
  seek.querySelector('[role=status]').textContent = typed ? (found ? found + ' found' : 'Nothing found') : '';
  var here = inner.value.trim() ? counts[0] : found - said;
  find.querySelector('[role=status]').textContent = typed || !word && !chosen ? '' : here ? here + ' found' : 'Nothing found';
  all.hidden = !word && !chosen;
  find.querySelectorAll('.tag').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === chosen)); });
}
find.addEventListener('click', function (e) {
  var tag = e.target.closest('.tag');
  if (!tag && !e.target.closest('.all')) return;
  chosen = tag && tag.textContent !== chosen ? tag.textContent : '';
  if (!tag) inner.value = '';
  look();
  if (!tag) inner.focus({ preventScroll: true });
});
// looking through everything starts afresh
bar.addEventListener('input', function () { chosen = inner.value = ''; look(); });
inner.addEventListener('input', look);
section.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape' || !e.target.matches('input') || !e.target.value) return;
  e.preventDefault();
  e.target.value = '';
  look();
});
seek.hidden = find.hidden = false;
})();
