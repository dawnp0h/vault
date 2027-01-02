// Find by tag, for publications, presentations, awards and notable figures: choosing a tag, beside the heading or under an item, shows only the items that have it.
// Choosing it again, or Show all, brings back the list as it was
document.querySelectorAll('[data-one]').forEach(function (list) {
  var section = list.closest('section');
  var find = section.querySelector('.find');
  if (!find) return;
  var note = find.querySelector('[role=status]');
  var all = find.querySelector('.all');
  var items = [].slice.call(list.children);
  var chosen = '';
  var wasFolded = false;
  var rows = Boolean(list.dataset.rows);   // more.js folds these by rows, and is told when to

  function choose(tag) {
    var more = section.querySelector('.more');
    if (!chosen) wasFolded = rows ? more.getAttribute('aria-expanded') !== 'true' : list.classList.contains('folded');
    chosen = tag === chosen ? '' : tag;
    var count = 0;
    items.forEach(function (li, i) {
      var has = li.dataset.tags ? li.dataset.tags.split(',').indexOf(chosen) > -1 : [].some.call(li.querySelectorAll('.tag'), function (b) { return b.textContent === chosen; });
      li.hidden = Boolean(chosen) && !has;
      if (!rows) li.inert = !chosen && wasFolded && i >= Number(list.dataset.shown);
      if (has) count++;
    });
    list.classList.toggle('found', Boolean(chosen));
    if (rows) list.dispatchEvent(new CustomEvent('fold', { detail: !chosen && wasFolded }));
    else {
      list.classList.toggle('folded', !chosen && wasFolded);
      if (more) more.hidden = Boolean(chosen);
    }
    all.hidden = !chosen;
    note.textContent = chosen ? count + ' ' + list.dataset.one + (count === 1 ? '' : 's') : '';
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
});
