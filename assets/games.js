// A board game with reflections opens when it is clicked: the lid lifts off its box and a card comes out with them, newest first
(function () {
  var box = document.getElementById('unboxed');
  if (!box || !box.showModal) return;
  var crate = box.querySelector('.crate');
  var card = box.querySelector('.card');

  document.querySelectorAll('.boxes .noted').forEach(function (li) {
    var lid = li.querySelector('.lid');
    var name = lid.querySelector('b');
    var title = name.firstChild.textContent.trim() + (name.children[0] ? ': ' + name.children[0].textContent : '');
    var notes = li.querySelector('template').content;
    var count = notes.querySelectorAll('div').length;
    li.setAttribute('role', 'button');
    li.setAttribute('aria-haspopup', 'dialog');
    li.setAttribute('aria-label', title + '. Read ' + count + (count === 1 ? ' reflection' : ' reflections'));

    function open() {
      var name = document.createElement('b');
      name.textContent = title;
      crate.classList.toggle('pale', li.classList.contains('pale'));
      box.querySelector('.top').replaceChildren(lid.cloneNode(true));
      card.replaceChildren(name, notes.cloneNode(true));
      if (count > 1) card.querySelectorAll('time').forEach(function (time, i) {   // more than one share the card, numbered
        time.prepend((i + 1) + ' of ' + count, document.createElement('br'));
      });
      name.append(card.querySelector('small') || '');   // how it is played, under the name
      box.showModal();
      card.scrollTop = 0;
    }
    li.addEventListener('click', open);
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open();
    });
  });

  // closes from the cross, or from anywhere outside the card
  box.addEventListener('click', function (e) { if (!e.target.closest('.card')) box.close(); });
})();
