// Vocabulary: pointing at a word in a drawer, tapping it or reaching it with the Tab key shows its card. Words and phrases have a drawer each, and each has one card out.
// A book's tag, under the heading, leaves only the words that came from it.
// Every card in a drawer is as tall as the longest one, measured once, so nothing on the page shifts from word to word
(function () {
var section = document.getElementById('vocabulary');
if (!section) return;
var sorts = [];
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
  // the words from one book, or all of them, with a tab at each new letter
  sorts.push(function (book) {
    var left = words.filter(function (w) { return !(w.hidden = Boolean(book) && w.dataset.book !== book); });
    var letter = '';
    left.forEach(function (w) {
      var tab = w.querySelector('i');
      tab.hidden = tab.textContent === letter;
      letter = tab.textContent;
    });
    var title = drawer.previousElementSibling;
    title.hidden = !left.length;
    title.querySelector('.n').textContent = '(' + left.length + ')';
    drawer.querySelector('.words').scrollTop = 0;
    if (left.length) show(left[0]);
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
  chosen = tag && tag.textContent !== chosen ? tag.textContent : '';
  var count = sorts.reduce(function (sum, sort) { return sum + sort(chosen); }, 0);
  find.querySelectorAll('.tag').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === chosen)); });
  find.querySelector('[role=status]').textContent = chosen ? count + (count === 1 ? ' entry' : ' entries') : '';
  all.hidden = !chosen;
  if (!tag) find.querySelector('.tag').focus({ preventScroll: true });
});
find.hidden = false;
})();
