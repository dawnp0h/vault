// Under Reviews on the Personal page, a section shows only when its drawing is clicked, one section at a time. Clicking the drawing again puts it away.
// Show all opens every section, and Hide all puts them away
// A link that ends with a section's name, such as /personal/#music, opens that section
(function () {
  var buttons = [].slice.call(document.querySelectorAll('#contents ol button'));
  var all = document.querySelector('#contents .all');

  // id is the section to show; 'all' shows every one, and '' none
  function choose(id) {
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
  var asked = location.hash.slice(1);
  if (buttons.some(function (button) { return button.getAttribute('aria-controls') === asked; })) choose(asked);
})();
