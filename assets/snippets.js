// See more shows every snippet; See less folds them back to the first three
(function () {
  var more = document.querySelector('#snippets .more');
  if (!more) return;
  var list = document.getElementById('snippet-list');
  more.addEventListener('click', function () {
    var folded = list.classList.toggle('folded');
    list.querySelectorAll('li:nth-child(n+4)').forEach(function (li) { li.inert = folded; });
    more.textContent = folded ? 'See more' : 'See less';
    more.setAttribute('aria-expanded', String(!folded));
    if (folded) more.scrollIntoView({ block: 'nearest' });
  });
})();

// Opens a snippet picture full screen as a polaroid, with arrows in its white frame to the ones before and after
(function () {
  var box = document.getElementById('polaroid');
  if (!box || !box.showModal) return;
  var frame = box.querySelector('div');
  var pictures = [].slice.call(document.querySelectorAll('#snippets .open'));
  var at = 0;

  function arrow(name, label, path, step) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'step ' + name;
    b.setAttribute('aria-label', label);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';
    b.addEventListener('click', function () { go(step); });
    return b;
  }

  function show(i) {
    at = (i + pictures.length) % pictures.length;
    var card = pictures[at].closest('figure').cloneNode(true);
    var open = card.querySelector('.open');
    open.replaceWith(open.firstElementChild);
    card.querySelectorAll('[hidden]').forEach(function (e) { e.hidden = false; });
    if (pictures.length > 1) {
      card.append(arrow('back', 'Previous picture', 'M20 12H4m7-7-7 7 7 7', -1), arrow('next', 'Next picture', 'M4 12h16m-7-7 7 7-7 7', 1));
    }
    frame.replaceChildren(card);
    // the small map of where it was taken sits beside the picture
    var spot = card.querySelector('.spot');
    if (spot) frame.append(spot);
    return card;
  }

  // steps to another picture, keeping the focus on the same arrow and the words open if they were
  function go(step) {
    var words = frame.querySelector('figure.words');
    var name = step < 0 ? '.back' : '.next';
    var card = show(at + step);
    box.classList.add('stepped');
    if (words) card.classList.add('words');
    card.querySelector(name).focus({ preventScroll: true });
    new Image().src = pictures[(at + step + pictures.length) % pictures.length].firstElementChild.src;
  }

  pictures.forEach(function (button, i) {
    button.addEventListener('click', function () {
      box.classList.remove('stepped');
      show(i);
      box.showModal();
      box.scrollTop = 0;
    });
  });
  box.addEventListener('keydown', function (e) {
    if (pictures.length < 2) return;
    if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
    else return;
    e.preventDefault();
  });
  // the x or anywhere outside the polaroid closes it; Esc does too
  box.addEventListener('click', function (e) {
    if (e.target.closest('.step')) return;
    var card = e.target.closest('figure');
    if (card && matchMedia('(hover: none)').matches) card.classList.toggle('words');
    if (e.target.closest('.shut') || !e.target.closest('figure, .spot')) box.close();
  });
})();
