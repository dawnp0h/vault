// Quotes, Vocabulary and Phrases: the bar at the top leaves only the quotes, words and phrases that hold what is typed in it.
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
  sorts.push(function (book, typed) {
    var left = words.filter(function (w) { return !(w.hidden = Boolean(book) && w.dataset.book !== book || !holds(w, typed)); });
    var letter = '';
    left.forEach(function (w) {
      var tab = w.querySelector('i');
      tab.hidden = tab.textContent === letter;
      letter = tab.textContent;
    });
    var part = drawer.parentNode;
    part.hidden = !left.length && !(part.querySelector('.find') && !typed);   // the books' tags stay within reach
    drawer.hidden = !left.length;
    part.querySelector('.n').textContent = '(' + left.length + ')';
    drawer.querySelector('.words').scrollTop = 0;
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

var find = section.querySelector('.find');
var all = find.querySelector('.all');
var chosen = '';
find.addEventListener('click', function (e) {
  var tag = e.target.closest('.tag');
  if (!tag && !e.target.closest('.all')) return;
  if (tag && typed) { bar.value = ''; look(); }
  chosen = tag && tag.textContent !== chosen ? tag.textContent : '';
  var count = sorts.reduce(function (sum, sort) { return sum + sort(chosen); }, 0);
  find.querySelectorAll('.tag').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === chosen)); });
  find.querySelector('[role=status]').textContent = chosen ? count + (count === 1 ? ' entry' : ' entries') : '';
  all.hidden = !chosen;
  if (!tag) find.querySelector('.tag').focus({ preventScroll: true });
});

var seek = section.querySelector('.seek');
var bar = seek.querySelector('input');
var quotes = [].slice.call(section.querySelectorAll('.said'));
var typed = '';
function look() {
  typed = plain(bar.value);
  if (typed && chosen) {
    chosen = '';
    find.querySelectorAll('.tag').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    find.querySelector('[role=status]').textContent = '';
    all.hidden = true;
  }
  find.hidden = Boolean(typed);
  var said = quotes.filter(function (q) { return !(q.hidden = !holds(q, typed)); }).length;
  if (quotes.length) {
    quotes[0].closest('.part').hidden = !said;
    quotes[0].closest('.part').querySelector('.n').textContent = '(' + said + ')';
  }
  var count = sorts.reduce(function (sum, sort) { return sum + sort(chosen, typed); }, said);
  seek.querySelector('[role=status]').textContent = typed ? (count ? count + ' found' : 'Nothing found') : '';
}
bar.addEventListener('input', look);
bar.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.value) { e.preventDefault(); bar.value = ''; look(); } });
seek.hidden = false;
find.hidden = false;
})();
