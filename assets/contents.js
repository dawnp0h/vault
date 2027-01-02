// Contents: a section of the Personal page shows only when its drawing is clicked, one section at a time. Clicking the drawing again puts it away.
// A link that ends with a section's name, such as /personal/#music, opens that section
(function () {
  var buttons = [].slice.call(document.querySelectorAll('#contents button'));

  function choose(id) {
    buttons.forEach(function (button) {
      var mine = button.getAttribute('aria-controls');
      button.setAttribute('aria-expanded', String(mine === id));
      document.getElementById(mine).classList.toggle('chosen', mine === id);
    });
  }
  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      choose(button.getAttribute('aria-expanded') === 'true' ? '' : button.getAttribute('aria-controls'));
    });
  });
  var asked = location.hash.slice(1);
  if (buttons.some(function (button) { return button.getAttribute('aria-controls') === asked; })) choose(asked);
})();
