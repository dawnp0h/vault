// A mobile game with reflections opens when it is clicked: its tablet fills the screen, and the reflections are chat
// messages over the game, newest first, one for each sentence
(function () {
  var box = document.getElementById('chatting');
  if (!box || !box.showModal) return;
  var screen = box.querySelector('.screen');
  var chat = box.querySelector('.chat');

  function make(tag, text) {
    var e = document.createElement(tag);
    e.textContent = text;
    return e;
  }

  document.querySelectorAll('.tablets .noted').forEach(function (li) {
    var title = li.querySelector('b').textContent;
    var notes = li.querySelector('template').content.children;
    li.setAttribute('role', 'button');
    li.setAttribute('aria-haspopup', 'dialog');
    li.setAttribute('aria-label', title + '. Read ' + notes.length + (notes.length === 1 ? ' reflection' : ' reflections'));

    function open() {
      screen.replaceChildren.apply(screen, [].map.call(li.querySelector('.screen').children, function (e) { return e.cloneNode(true); }));
      chat.replaceChildren(make('b', title));
      [].forEach.call(notes, function (note) {
        chat.append(make('time', note.querySelector('time').textContent));
        // a new message after each full stop that a capital letter follows
        note.querySelector('p').textContent.split(/(?<=[a-z0-9\u201d][.!?])\s+(?=[A-Z\u201c])/).forEach(function (said) { chat.append(make('p', said)); });
      });
      box.showModal();
      chat.scrollTop = 0;
    }
    li.addEventListener('click', open);
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open();
    });
  });

  // closes from the cross, or from anywhere outside the messages
  box.addEventListener('click', function (e) { if (!e.target.closest('.chat p, .chat time')) box.close(); });
})();
