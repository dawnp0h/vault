// Find by tag: choosing a tag, beside the heading or under an article, shows only the publications that have it.
// Choosing it again, or Show all, brings back the list as it was
(function () {
  var list = document.getElementById('paper-list');
  var find = document.querySelector('.find');
  if (!list || !find) return;
  var section = list.closest('section');
  var more = section.querySelector('.more');
  var note = find.querySelector('[role=status]');
  var all = find.querySelector('.all');
  var items = [].slice.call(list.children);
  var chosen = '';
  var wasFolded = false;

  function choose(tag) {
    if (!chosen) wasFolded = list.classList.contains('folded');
    chosen = tag === chosen ? '' : tag;
    var count = 0;
    items.forEach(function (li, i) {
      var has = [].some.call(li.querySelectorAll('.tag'), function (b) { return b.textContent === chosen; });
      li.hidden = Boolean(chosen) && !has;
      li.inert = !chosen && wasFolded && i >= Number(list.dataset.shown);
      if (has) count++;
    });
    list.classList.toggle('found', Boolean(chosen));
    list.classList.toggle('folded', !chosen && wasFolded);
    if (more) more.hidden = Boolean(chosen);
    all.hidden = !chosen;
    note.textContent = chosen ? count + (count === 1 ? ' publication' : ' publications') : '';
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
