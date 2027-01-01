// A cassette opens its video. On a touch screen nothing can be pointed at, so the first tap picks the cassette up and the next one opens the video
(function () {
  var touch = false;
  function drop(except) {
    document.querySelectorAll('.stack .held').forEach(function (li) { if (li !== except) li.classList.remove('held'); });
  }
  document.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; }, true);
  document.addEventListener('click', function (e) {
    var link = e.target.closest('.play');
    var li = link && link.parentNode;
    drop(li);
    if (!li || !touch || li.classList.contains('held')) return;
    e.preventDefault();
    li.classList.add('held');
  });
})();
