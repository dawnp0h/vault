// Under Reviews on the Personal page, a section shows only when its drawing is clicked, one section at a time. Clicking the drawing again puts it away.
// Show all opens every section, and Hide all puts them away
// A link that ends with a section's name, such as /personal/#music, opens that section
(function () {
  var buttons = [].slice.call(document.querySelectorAll('#contents ol button'));
  var all = document.querySelector('#contents .all');

  var away = null;   // puts a section that was moved back where it was

  // id is the section to show; 'all' shows every one, and '' none
  function choose(id) {
    if (away) away();
    buttons.forEach(function (button) {
      var mine = button.getAttribute('aria-controls');
      var on = id === 'all' || mine === id;
      button.setAttribute('aria-expanded', String(on));
      document.getElementById(mine).classList.toggle('chosen', on);
    });
    all.setAttribute('aria-expanded', String(id === 'all'));
    all.textContent = id === 'all' ? 'Hide all' : 'Show all ' + buttons.length + ' sections';
  }
  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      choose(button.getAttribute('aria-expanded') === 'true' && all.getAttribute('aria-expanded') !== 'true' ? '' : button.getAttribute('aria-controls'));
    });
  });
  all.addEventListener('click', function () { choose(all.getAttribute('aria-expanded') === 'true' ? '' : 'all'); });

  // another script can open a section below the one being read, as a word's book does: it sends 'below' to the section to open
  document.addEventListener('below', function (e) {
    var section = e.target;
    if (away) away();
    var next = section.nextElementSibling;
    e.detail.after(section);
    away = function () { next.before(section); away = null; };
    section.classList.add('chosen');
    buttons.forEach(function (b) { if (b.getAttribute('aria-controls') === section.id) b.setAttribute('aria-expanded', 'true'); });
  });

  // a link to a section here, from the menu or from another page
  function visit(id, go) {
    var button = buttons.filter(function (b) { return b.getAttribute('aria-controls') === id; })[0];
    if (!button) return;
    if (button.getAttribute('aria-expanded') !== 'true') choose(id);
    if (go) document.getElementById(id).scrollIntoView();
  }
  document.addEventListener('click', function (e) {
    var link = e.target.closest('.menu a[href*="#"]');
    if (link) visit(link.hash.slice(1));
  });
  addEventListener('hashchange', function () { visit(location.hash.slice(1), true); });
  visit(location.hash.slice(1), true);
})();
