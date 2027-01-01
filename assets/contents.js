// Contents: a drawing leads to its section, and the eye under it hides that section or brings it back.
// What was hidden is remembered on this device only
(function () {
  var box = document.getElementById('contents');
  if (!box) return;
  var every = box.querySelector('.every');
  var hidden = [];
  try { hidden = JSON.parse(localStorage.getItem('hidden-sections')) || []; } catch (e) { /* nothing kept */ }
  var lines = [].slice.call(box.querySelectorAll('li')).map(function (li) {
    var link = li.querySelector('a');
    var line = { li: li, link: link, button: li.querySelector('button'), section: document.getElementById(link.getAttribute('href').slice(1)) };
    line.button.hidden = false;
    line.section.hidden = hidden.indexOf(line.section.id) >= 0;
    return line;
  });
  every.hidden = false;

  function show() {
    lines.forEach(function (line) {
      var off = line.section.hidden;
      line.li.classList.toggle('off', off);
      var label = (off ? 'Show ' : 'Hide ') + line.link.querySelector('b').textContent;
      line.button.setAttribute('aria-label', label);
    });
    hidden = lines.filter(function (line) { return line.section.hidden; }).map(function (line) { return line.section.id; });
    var none = hidden.length === lines.length;
    every.classList.toggle('off', none);
    every.querySelector('b').textContent = none ? 'Show all' : 'Hide all';
  }
  function keep() {
    show();
    try { localStorage.setItem('hidden-sections', JSON.stringify(hidden)); } catch (e) { /* not kept */ }
  }

  lines.forEach(function (line) {
    line.button.addEventListener('click', function () {
      line.section.hidden = !line.section.hidden;
      keep();
    });
    // a hidden section comes back when its drawing is chosen
    line.link.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (line.section.hidden) { line.section.hidden = false; keep(); }
      line.section.tabIndex = -1;
      line.section.focus({ preventScroll: true });
      line.section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  });
  every.addEventListener('click', function () {
    var off = hidden.length < lines.length;
    lines.forEach(function (line) { line.section.hidden = off; });
    keep();
  });
  show();
})();
