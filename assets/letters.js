// An envelope opens when it is clicked: its flap turns back and the letter slides up out of it
(function () {
  var box = document.getElementById('mail');
  if (!box || !box.showModal) return;
  var mail = box.querySelector('.mail');
  var letter = box.querySelector('.letter');

  document.querySelectorAll('.post li').forEach(function (li) {
    var envelope = li.querySelector('.envelope');
    li.setAttribute('role', 'button');
    li.setAttribute('aria-haspopup', 'dialog');
    li.setAttribute('aria-label', envelope.querySelector('b').textContent + '. Open the letter');

    function open() {
      var old = mail.querySelector('.envelope');
      if (old) old.remove();
      letter.replaceChildren(li.querySelector('template').content.cloneNode(true));
      mail.append(envelope.cloneNode(true));
      box.showModal();
      letter.scrollTop = 0;
    }
    li.addEventListener('click', open);
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open();
    });
  });

  // closes from the cross, or from anywhere outside the letter
  box.addEventListener('click', function (e) { if (!e.target.closest('.letter')) box.close(); });
})();
