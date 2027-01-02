// Quotes, Vocabulary and Phrases: the bar at the top leaves only the quotes, words and phrases that hold what is typed in it, and the one under each part's name looks through that part alone.
// Vocabulary: pointing at a word in a drawer, tapping it or reaching it with the Tab key shows its card. Words and phrases have a drawer each, and each has one card out.
// The tags under a part's name leave only what is from that book (Vocabulary) or that author (Quotes and Phrases).
// Every card in a drawer is as tall as the longest one, measured once, so nothing on the page shifts from word to word
(function () {
var section = document.getElementById('vocabulary');
if (!section) return;
var sorts = [];
// capitals, accents, a space between initials and the shape of an apostrophe make no difference to what is found
function plain(text) { return text.normalize('NFD').replace(/[\u0300-\u036f\u00ad]/g, '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').replace(/(\b\w\.) (?=\w\.)/g, '$1').trim().toLowerCase(); }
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
  // the words from one book or author, those that hold what is typed, or all of them, with a tab at each new letter
  sorts.push({ part: drawer.parentNode, sort: function (from, typed) {
    var left = words.filter(function (w) { return !(w.hidden = Boolean(from) && w.dataset.from !== from || !holds(w, typed)); });
    var letter = '';
    left.forEach(function (w) {
      var tab = w.querySelector('i');
      tab.hidden = tab.textContent === letter;
      letter = tab.textContent;
    });
    drawer.hidden = !left.length;
    drawer.querySelector('.words').scrollTop = 0;
    slid();
    // what is typed brings out the word that starts with it, before one that only mentions it
    if (left.length) show(typed && left.filter(function (w) { return plain(w.querySelector('b').textContent).indexOf(typed) === 0; })[0] || left[0]);
    return left.length;
  } });
  words.forEach(function (word) {
    var button = word.querySelector('button');
    function lift() { show(word); }
    button.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') lift(); });
    button.addEventListener('click', lift);
    button.addEventListener('focus', lift);
  });
});

// The quotes are folded to the first one, with the next one fading, until See all is pressed. Looking for something opens them, and they fold back afterwards
var quotes = [].slice.call(section.querySelectorAll('.said'));
var folded = quotes.length > 1;
var more = document.createElement('button');
more.type = 'button';
more.className = 'more';
function fold(finding) {
  if (quotes.length < 2) return;
  var shut = folded && !finding;
  var part = quotes[0].closest('.part');
  part.classList.toggle('folded', shut);
  quotes.slice(1).forEach(function (q) { q.inert = shut; });
  more.hidden = Boolean(finding);
  more.textContent = folded ? 'See all ' + quotes.length + ' quotes' : 'See less';
  more.setAttribute('aria-expanded', String(!folded));
  if (!more.parentNode) part.append(more);
}
more.addEventListener('click', function () {
  folded = !folded;
  fold();
  if (folded) more.scrollIntoView({ block: 'nearest' });
});
fold();

if (quotes.length) sorts.unshift({ part: quotes[0].closest('.part'), sort: function (from, typed) {
  var left = quotes.filter(function (q) { return !(q.hidden = Boolean(from) && q.dataset.from !== from || !holds(q, typed)); });
  fold(from || typed);
  return left.length;
} });
var seek = section.querySelector('.seek');
var bar = seek.querySelector('input');        // the bar at the top, for all three parts
sorts.forEach(function (s) {
  s.find = s.part.querySelector('.find');
  s.inner = s.find.querySelector('input');    // the bar under the part's name, for that part alone
  s.chosen = '';                              // the tag that is pressed
});
function look() {
  var typed = plain(bar.value);
  var found = 0;
  sorts.forEach(function (s) {
    var word = typed || plain(s.inner.value);
    var here = s.sort(s.chosen, word);
    found += here;
    s.find.hidden = Boolean(typed);
    s.part.hidden = Boolean(typed) && !here;   // its own bar and tags stay within reach
    s.part.querySelector('.n').textContent = '(' + here + ')';
    s.find.querySelector('[role=status]').textContent = typed || !word && !s.chosen ? '' : here ? here + ' found' : 'Nothing found';
    s.find.querySelector('.all').hidden = !word && !s.chosen;
    s.find.querySelectorAll('.tag').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === s.chosen)); });
  });
  seek.querySelector('[role=status]').textContent = typed ? (found ? found + ' found' : 'Nothing found') : '';
}
sorts.forEach(function (s) {
  s.find.addEventListener('click', function (e) {
    var tag = e.target.closest('.tag');
    if (!tag && !e.target.closest('.all')) return;
    s.chosen = tag && tag.textContent !== s.chosen ? tag.textContent : '';
    if (!tag) s.inner.value = '';
    look();
    if (!tag) s.inner.focus({ preventScroll: true });
  });
  s.inner.addEventListener('input', look);
  s.find.hidden = false;
});
// looking through everything starts afresh
bar.addEventListener('input', function () { sorts.forEach(function (s) { s.chosen = s.inner.value = ''; }); look(); });
section.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape' || !e.target.matches('input') || !e.target.value) return;
  e.preventDefault();
  e.target.value = '';
  look();
});
seek.hidden = false;
})();
