// The note from the author opens when Note is clicked in the top bar. It closes from the cross, Escape or anywhere outside the paper
(function () {
  document.querySelectorAll('dialog.from-me').forEach(function (box) {
    var link = box.parentNode.querySelector('.note-link');
    if (!link || !box.showModal || box.dataset.ready) return;
    box.dataset.ready = '1';
    link.addEventListener('click', function () {
      box.showModal();
      box.querySelector('.ripped').scrollTop = 0;
    });
    box.addEventListener('click', function (e) { if (!e.target.closest('.leaflet')) box.close(); });
  });
})();
