// Find by tag in Skincare: choosing a tag, beside the heading or under a product, shows only the products that have it.
// Choosing it again, or Show all, brings back the groups as they were
(function () {
  var section = document.getElementById('skincare');
  var find = section && section.querySelector('.find');
  if (!find) return;
  var list = section.querySelector('.cares');
  var groups = [].slice.call(list.children);
  var more = section.querySelector('.more');
  var note = find.querySelector('[role=status]');
  var all = find.querySelector('.all');
  var chosen = '';
  var wasFolded = true;

  function choose(tag) {
    if (!chosen) wasFolded = more.getAttribute('aria-expanded') !== 'true';
    chosen = tag === chosen ? '' : tag;
    var count = 0;
    groups.forEach(function (group) {
      var left = 0;
      group.querySelectorAll('li').forEach(function (li) {
        li.hidden = Boolean(chosen) && ![].some.call(li.querySelectorAll('.tag'), function (b) { return b.textContent === chosen; });
        if (!li.hidden) left++;
      });
      group.hidden = !left;
      count += left;
    });
    list.classList.toggle('found', Boolean(chosen));
    list.dispatchEvent(new CustomEvent('fold', { detail: !chosen && wasFolded }));
    all.hidden = !chosen;
    note.textContent = chosen ? count + (count === 1 ? ' product' : ' products') : '';
    section.querySelectorAll('.tag').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === chosen)); });
  }

  section.addEventListener('click', function (e) {
    var tag = e.target.closest('.tag');
    if (!tag && !e.target.closest('.all')) return;
    choose(tag ? tag.textContent : chosen);
    if (!find.contains(e.target)) section.scrollIntoView({ block: 'start' });
    else if (!tag) find.querySelector('.tag').focus({ preventScroll: true });
  });
  find.hidden = false;
})();

// A product with reflections opens when it is clicked: it is drawn large, and its back label, with them printed on it, stands beside it
(function () {
  var box = document.getElementById('labelled');
  if (!box || !box.showModal) return;
  var bottle = box.querySelector('.bottle');
  var label = box.querySelector('.label-back');

  function make(tag, text) {
    var e = document.createElement(tag);
    e.textContent = text;
    return e;
  }

  document.querySelectorAll('.care .noted').forEach(function (li) {
    function open() {
      var detail = li.querySelector('small');
      bottle.replaceChildren(li.querySelector(':scope > svg').cloneNode(true));
      label.replaceChildren(make('b', li.querySelector(':scope > b').textContent), make('span', (detail ? detail.textContent + ' · ' : '') + li.querySelector('.tag').textContent), li.querySelector('template').content.cloneNode(true));
      box.showModal();
      label.scrollTop = 0;
    }
    li.addEventListener('click', function (e) { if (!e.target.closest('.tag')) open(); });
    li.addEventListener('keydown', function (e) {
      if (e.target !== li || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      open();
    });
  });

  // closes from the cross, or from anywhere outside the label
  box.addEventListener('click', function (e) { if (!e.target.closest('.label-back')) box.close(); });
})();
