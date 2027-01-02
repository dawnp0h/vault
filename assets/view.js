// The round buttons (reduce motion, night mode, black and white, back to top) and the menu under the site name.
// It is loaded in the head, so that the choices a visitor made earlier are in place before the page is drawn. They are kept on their own device only
(function () {
  var root = document.documentElement;
  var system = matchMedia('(prefers-reduced-motion: reduce)');
  var dark = matchMedia('(prefers-color-scheme: dark)');
  var chosen = {};
  try { chosen = JSON.parse(localStorage.getItem('view')) || {}; } catch (e) { /* no storage here: choices last until the page is left */ }

  // until a visitor chooses, motion and night mode follow their device
  var is = {
    calm: function () { return 'calm' in chosen ? chosen.calm : system.matches; },
    night: function () {
      if ('night' in chosen) return chosen.night;
      var scheme = getComputedStyle(root).colorScheme;
      return scheme === 'dark' || (scheme !== 'light' && dark.matches);
    },
    mono: function () { return !!chosen.mono; }
  };
  window.calm = is.calm; // for the scripts that move things

  // The style sheet says what moves with (prefers-reduced-motion) rules; those are switched on and off here
  function motion(rules) {
    [].forEach.call(rules, function (rule) {
      if (rule.media) {
        var asks = rule.asks || (rule.asks = (/prefers-reduced-motion: (reduce|no-preference)/.exec(rule.media.mediaText) || ['', 'none'])[1]);
        if (asks !== 'none') rule.media.mediaText = (asks === 'reduce') === is.calm() ? 'all' : 'not all';
      }
      if (rule.cssRules && rule.cssRules.length) motion(rule.cssRules);
    });
  }
  function apply() {
    [].forEach.call(document.styleSheets, function (sheet) {
      try { motion(sheet.cssRules); } catch (e) { /* the fonts, from another site */ }
    });
    if ('night' in chosen) root.style.colorScheme = chosen.night ? 'dark' : 'light';
    root.classList.toggle('mono', is.mono());
    document.querySelectorAll('.modes button').forEach(function (button) {
      button.setAttribute('aria-pressed', String(is[button.dataset.mode]()));
    });
  }
  apply();
  system.addEventListener('change', apply);
  dark.addEventListener('change', apply);

  document.addEventListener('DOMContentLoaded', function () {
    apply();
    document.querySelectorAll('.modes button').forEach(function (button) {
      button.addEventListener('click', function () {
        chosen[button.dataset.mode] = !is[button.dataset.mode]();
        try { localStorage.setItem('view', JSON.stringify(chosen)); } catch (e) { /* as above */ }
        apply();
      });
    });

    // Back to top: the ring fills as the page is scrolled
    var ups = document.querySelectorAll('.up');
    function ring() {
      var room = root.scrollHeight - innerHeight;
      var far = room > 4 ? Math.min(1, Math.max(0, scrollY / room)) : 0;
      ups.forEach(function (up) {
        up.hidden = room <= 4;
        up.classList.toggle('resting', scrollY < 4);
        up.style.setProperty('--far', far.toFixed(4));
      });
    }
    ups.forEach(function (up) {
      up.addEventListener('click', function () { scrollTo({ top: 0, behavior: is.calm() ? 'auto' : 'smooth' }); });
    });
    addEventListener('scroll', ring, { passive: true });
    addEventListener('resize', ring);
    new ResizeObserver(ring).observe(document.body);
    ring();

    // The menu opens when the name is pointed at, or reached with the Tab key. Without a cursor the first tap opens it, and a second goes to the landing page
    document.querySelectorAll('.home').forEach(function (home) {
      var name = home.querySelector('.name');
      function open(on) { home.classList.toggle('open', on); }
      name.addEventListener('click', function (e) {
        var tapped = e.pointerType ? e.pointerType === 'touch' : matchMedia('(hover: none)').matches;
        if (tapped && !home.classList.contains('open')) { e.preventDefault(); e.stopPropagation(); open(true); }
        else open(false);
      });
      home.querySelector('.menu').addEventListener('click', function (e) {
        if (!e.target.closest('a')) return;
        open(false);
        home.classList.add('shut');
        document.activeElement.blur();
      });
      home.addEventListener('mouseleave', function () { home.classList.remove('shut'); });
      home.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) { home.classList.remove('shut'); open(true); } });
      home.addEventListener('focusout', function (e) { if (e.relatedTarget && !home.contains(e.relatedTarget)) open(false); });
      document.addEventListener('pointerdown', function (e) { if (!home.contains(e.target)) open(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { open(false); home.classList.add('shut'); } });
    });
  });
})();
