// A film or show with reflections opens when it is clicked: its cinema ticket slides out from behind the painting, the stub
// tears off, and the reflections are printed on it, newest first. The painting under it keeps moving, which films.js does
(function () {
  var box = document.getElementById('screening');
  if (!box || !box.showModal) return;
  var print = box.querySelector('.print');
  var painting = box.querySelector('.painted');
  var img = painting.querySelector('img');

  document.querySelectorAll('.row .noted').forEach(function (li) {
    var title = li.querySelector('b').textContent;
    var year = li.querySelector('time').textContent;
    var notes = li.querySelector('template').content;
    var count = notes.children.length;
    li.setAttribute('role', 'button');
    li.setAttribute('aria-haspopup', 'dialog');
    li.setAttribute('aria-label', title + ', ' + year + '. Read ' + count + (count === 1 ? ' reflection' : ' reflections'));

    function open() {
      var name = document.createElement('b');
      var when = document.createElement('small');
      var from = li.querySelector('img');
      name.textContent = title;
      when.textContent = year;
      name.append(when);
      print.replaceChildren(name, notes.cloneNode(true));
      img.dataset.film = from.dataset.film;
      img.src = from.src;
      box.showModal();
      print.scrollTop = 0;
      img.decode().then(function () { if (box.open) painting.dispatchEvent(new Event('mouseenter')); }, function () {});
    }
    li.addEventListener('click', open);
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open();
    });
  });

  box.addEventListener('close', function () { painting.dispatchEvent(new Event('mouseleave')); });
  // closes from the cross, or from anywhere outside the ticket
  box.addEventListener('click', function (e) { if (!e.target.closest('.print')) box.close(); });
})();
