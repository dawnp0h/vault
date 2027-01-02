// The Prelims wall of sticky notes. At the top, a stroke of paint leaves one section on the page (pressing it again brings back the rest), and Concept or Card leaves only the notes of that kind, and an overarching tag, such as Pathology, only the notes that have it.
// Under a section's name, its own parts, such as Metabolism under Biochemistry, leave only the notes of that part in that section
(function () {
  var topics = [].slice.call(document.querySelectorAll('.topic'));
  var flags = document.querySelector('.flags');
  var kinds = document.querySelector('.kinds');
  var wides = document.querySelector('.wide');
  var kind = '', only = '', wide = '';
  if (!flags) return;

  function press(group, name) {
    group.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.topic || b.textContent) === name)); });
  }
  function sort() {
    topics.forEach(function (topic) {
      var notes = [].slice.call(topic.querySelectorAll('.board > li'));
      var right = notes.filter(function (n) { return (!kind || n.dataset.kind === kind) && (!wide || n.dataset.parts.split(',').indexOf(wide) > -1); });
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
      topic.hidden = only ? topic.id !== only : Boolean(kind || wide) && !right.length;
    });
    press(kinds, kind);
    press(wides, wide);
    press(flags, only);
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
  topics.forEach(function (topic) {
    topic.dataset.part = '';
    if (topic.querySelector('.parts')) listen(topic.querySelector('.parts'), function (name) { topic.dataset.part = name; });
  });
})();
