// The Prelims wall of sticky notes. At the top, a stroke of paint leaves one section on the page (pressing it again brings back the rest), and Concept or Card leaves only the notes of that kind, and an overarching tag, such as Pathology, only the notes that have it.
// The bar above the sections leaves only the notes that hold what is typed in it, in the chosen section or in all of them.
// Under a section's name, its own parts, such as Metabolism under Biochemistry, leave only the notes of that part in that section
(function () {
  var topics = [].slice.call(document.querySelectorAll('.topic'));
  var flags = document.querySelector('.flags');
  var kinds = document.querySelector('.kinds');
  var wides = document.querySelector('.wide');
  var kind = '', only = '', wide = '', typed = '';
  if (!flags) return;
  var seek = flags.parentNode.querySelector('.seek');

  // capitals, accents, small raised or lowered numbers and the shape of an apostrophe make no difference to what is found
  function plain(text) { return text.normalize('NFKD').replace(/[\u0300-\u036f\u00ad]/g, '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase(); }
  function holds(note, topic) {
    if (!typed) return true;
    note.text = note.text || plain([topic.querySelector('h2').textContent, note.dataset.parts].concat([].map.call(note.querySelectorAll('h3, h4, p, dt, dd'), function (e) { return e.textContent; })).join(' '));
    return note.text.indexOf(typed) > -1;
  }

  function press(group, name) {
    group.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.topic || b.textContent) === name)); });
  }
  function sort() {
    var found = 0;
    topics.forEach(function (topic) {
      var notes = [].slice.call(topic.querySelectorAll('.board > li'));
      var right = notes.filter(function (n) { return (!kind || n.dataset.kind === kind) && (!wide || n.dataset.parts.split(',').indexOf(wide) > -1) && holds(n, topic); });
      var parts = topic.querySelector('.parts');
      if (parts) {
        // only the parts that have a note left can be chosen
        var here = right.map(function (n) { return n.dataset.parts; }).join().split(',');
        if (here.indexOf(topic.dataset.part) < 0) topic.dataset.part = '';
        parts.querySelectorAll('button').forEach(function (b) { b.hidden = here.indexOf(b.textContent) < 0; });
        press(parts, topic.dataset.part);
      }
      notes.forEach(function (n) {
        n.hidden = right.indexOf(n) < 0 || (Boolean(topic.dataset.part) && n.dataset.parts.split(',').indexOf(topic.dataset.part) < 0);
      });
      topic.hidden = only && topic.id !== only || Boolean(typed || !only && (kind || wide)) && !right.length;
      if (!topic.hidden) found += notes.filter(function (n) { return !n.hidden; }).length;
    });
    press(kinds, kind);
    press(wides, wide);
    press(flags, only);
    var where = only ? ' in ' + document.querySelector('#' + only + ' h2').firstChild.textContent.trim() : '';
    seek.querySelector('[role=status]').textContent = typed ? (found ? found + ' found' : 'Nothing found') + where : '';
  }
  // pressing what is already chosen lets it go
  function listen(group, choose) {
    group.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      choose(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.topic || b.textContent);
      sort();
    });
    group.hidden = false;
  }
  listen(flags, function (name) { only = name; });
  listen(kinds, function (name) { kind = name; });
  listen(wides, function (name) { wide = name; });
  var bar = seek.querySelector('input');
  bar.addEventListener('input', function () { typed = plain(bar.value); sort(); });
  bar.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !bar.value) return;
    e.preventDefault();
    bar.value = typed = '';
    sort();
  });
  seek.hidden = false;
  topics.forEach(function (topic) {
    topic.dataset.part = '';
    if (topic.querySelector('.parts')) listen(topic.querySelector('.parts'), function (name) { topic.dataset.part = name; });
  });
})();
