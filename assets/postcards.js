// A postcard opens when it is clicked: it comes up picture first, then turns over to the written side
(function () {
  var box = document.getElementById('mail');
  if (!box || !box.showModal) return;
  var card = box.querySelector('.sheet');
  var front = card.querySelector('.front');
  var back = card.querySelector('.back');
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var timer;

  function turn(written) {
    clearTimeout(timer);
    card.classList.toggle('turned', written);
    front.inert = written;
    back.inert = !written;
  }
  function over() { turn(!card.classList.contains('turned')); }

  document.querySelectorAll('.post li').forEach(function (li) {
    var picture = li.querySelector('.postcard');
    li.setAttribute('role', 'button');
    li.setAttribute('aria-haspopup', 'dialog');
    li.setAttribute('aria-label', picture.querySelector('b').textContent + '. Turn the postcard over');

    function open() {
      front.replaceChildren(picture.cloneNode(true));
      front.querySelectorAll('canvas').forEach(function (c) { c.remove(); }); // the moving picture stays on the page
      back.replaceChildren(li.querySelector('template').content.cloneNode(true));
      turn(still.matches);
      box.showModal();
      if (!still.matches) timer = setTimeout(turn, 700, true);
    }
    li.addEventListener('click', open);
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open();
    });
  });

  // a click on the card, or on Turn over, shows its other side; the cross and anywhere outside the card close it
  box.addEventListener('click', function (e) {
    if (e.target.closest('.sheet, .over')) { if (getSelection().isCollapsed) over(); }
    else box.close();
  });
  box.addEventListener('close', function () { clearTimeout(timer); });
})();
