// A postcard opens when it is clicked: its picture, moving, on the left, and the written side beside it on the right
(function () {
  var box = document.getElementById('mail');
  if (!box || !box.showModal) return;
  var front = box.querySelector('.front');
  var back = box.querySelector('.back');
  var moving = null;

  document.querySelectorAll('.post li').forEach(function (li) {
    var picture = li.querySelector('.postcard');
    li.setAttribute('role', 'button');
    li.setAttribute('aria-haspopup', 'dialog');
    li.setAttribute('aria-label', picture.querySelector('b').textContent + (li.matches('.noted') ? '. Open the postcard and its reflections' : '. Open the postcard'));

    function open() {
      var card = picture.cloneNode(true);
      card.querySelectorAll('canvas').forEach(function (c) { c.remove(); }); // that one belongs to the card on the page
      front.replaceChildren(card);
      back.replaceChildren(li.querySelector('template').content.cloneNode(true));
      box.showModal();
      box.scrollTop = 0;
      var img = card.querySelector('img');
      img.loading = 'eager';
      moving = window.movingPicture && window.movingPicture(img, 2);
      if (moving) img.decode().then(moving.start, function () {});
    }
    li.addEventListener('click', open);
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open();
    });
  });

  // closes from the cross, or from anywhere outside the two sides
  box.addEventListener('click', function (e) { if (!e.target.closest('.front, .back')) box.close(); });
  box.addEventListener('close', function () {
    if (moving) moving.stop();
    moving = null;
  });
})();
