// A cassette opens when it is clicked: the paper insert from its case unfolds. The painting on its front moves, which films.js does. Under it are
// the title, the artist and who sang it first, with the album, the date and a small YouTube logo on the right. Then come the spine and Side B with the reflections
(function () {
  var box = document.getElementById('playing');
  if (!box || !box.showModal) return;
  var painting = box.querySelector('.painted');
  var img = painting.querySelector('img');
  var deck = box.querySelector('.deck');
  var front = box.querySelector('.face p');
  var sideB = box.querySelector('.side-b');

  // The play button in the window plays the chorus in YouTube's player, which comes up in the corner and goes when the chorus ends
  var player = document.getElementById('player');
  var screen = player.querySelector('div');
  var now = null;

  function stop() {
    if (!now) return;
    now.setAttribute('aria-pressed', 'false');
    now.closest('li').classList.remove('on');
    now = null;
    screen.replaceChildren();
    player.hidden = true;
  }
  function start(go) {
    stop();
    now = go;
    var li = go.closest('li');
    var d = go.dataset;
    var frame = document.createElement('iframe');
    go.setAttribute('aria-pressed', 'true');
    li.classList.add('on');
    player.querySelector('b').textContent = li.querySelector('.edge b').textContent;
    frame.title = 'YouTube player';
    frame.allow = 'autoplay; encrypted-media; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + d.video + '?autoplay=1&playsinline=1&rel=0&enablejsapi=1&start=' + d.from + (d.to ? '&end=' + d.to : '');
    frame.addEventListener('load', function () {   // asks the player to tell when it stops
      frame.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}', 'https://www.youtube-nocookie.com');
    });
    screen.replaceChildren(frame);
    player.hidden = false;
  }
  document.querySelectorAll('.rack .go').forEach(function (go) {
    go.addEventListener('click', function () { if (now === go) stop(); else start(go); });
  });
  player.querySelector('button').addEventListener('click', function () { var go = now; stop(); if (go) go.focus({ preventScroll: true }); });
  addEventListener('message', function (e) {
    var frame = screen.querySelector('iframe');
    if (!frame || e.source !== frame.contentWindow || typeof e.data !== 'string') return;
    try { var said = JSON.parse(e.data); } catch (x) { return; }
    var state = said.event === 'onStateChange' ? said.info : said.info && said.info.playerState;
    if (state === 0) stop();
  });
  // where the page is not allowed to show YouTube, it says so instead of staying blank
  document.addEventListener('securitypolicyviolation', function (e) {
    if (!now || !/youtube/.test(e.blockedURI)) return;
    var link = line('a', 'Watch on YouTube');
    link.href = 'https://www.youtube.com/watch?v=' + now.dataset.video + '&t=' + now.dataset.from;
    link.target = '_blank';
    link.rel = 'noopener';
    screen.replaceChildren('The song plays here on the public site only.', document.createElement('br'), link);
  });

  function line(tag, text) {
    var e = document.createElement(tag);
    e.textContent = text;
    return e;
  }

  document.querySelectorAll('.rack .play').forEach(function (button) {
    var li = button.parentNode;
    var from = li.querySelector('.label img');
    if (!from) return;
    var title = li.querySelector('.edge b').textContent;
    var artist = li.querySelector('.edge span').textContent;
    var notes = li.querySelector('template');

    button.addEventListener('click', function () {
      var album = li.querySelector('.liner em');
      var go = li.querySelector('.go');
      deck.lang = li.querySelector('.tape').lang || 'en';
      deck.querySelectorAll('.face b, .rib b').forEach(function (e) { e.textContent = title; });
      deck.querySelectorAll('.face span, .rib span').forEach(function (e) { e.textContent = artist; });
      front.querySelector('em').textContent = album ? album.textContent : '';
      front.querySelector('time').textContent = li.querySelector('.liner span').textContent;
      front.querySelector('small').textContent = button.dataset.singer || '';   // who sang it first
      sideB.hidden = !notes;   // no Side B until there is something to say
      sideB.lastElementChild.replaceChildren(notes ? notes.content.cloneNode(true) : '');
      if (front.querySelector('.watch')) front.querySelector('.watch').remove();
      if (go) {
        var watch = document.createElement('a');
        watch.className = 'watch';
        watch.href = 'https://www.youtube.com/watch?v=' + go.dataset.video;
        watch.target = '_blank';
        watch.rel = 'noopener';
        watch.setAttribute('aria-label', 'Watch on YouTube');
        watch.innerHTML = '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5.5"/><path d="M11 5.6v8.800l7.600-4.400z"/></svg>';
        front.append(watch);
      }
      stop();
      img.dataset.film = from.dataset.film;
      img.src = from.src;
      box.setAttribute('aria-label', title + ' by ' + artist);
      box.showModal();
      sideB.scrollTop = 0;
      img.decode().then(function () { if (box.open) painting.dispatchEvent(new Event('mouseenter')); }, function () {});
    });
  });

  box.addEventListener('close', function () { painting.dispatchEvent(new Event('mouseleave')); });
  // closes from the cross, or from anywhere outside the case
  box.addEventListener('click', function (e) { if (!e.target.closest('.deck')) box.close(); });
})();
