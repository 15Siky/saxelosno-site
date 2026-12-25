// Saxelosno home page: language switch, live Tbilisi clock, scroll reveals, active tab.
(function () {
  var root = document.documentElement;

  // Language: Georgian by default, remembered on this device.
  function setLang(next) {
    if (next === 'en') root.dataset.lang = 'en'; else delete root.dataset.lang;
    root.lang = next;
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.setLang === next));
    });
  }
  setLang(root.dataset.lang || 'ka');
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      setLang(b.dataset.setLang);
      try { localStorage.setItem('lang', b.dataset.setLang); } catch (e) {}
    });
  });

  // The hero's traffic light goes red, amber, green as the page opens: "go".
  var hero = document.querySelector('.hero');
  if (hero && hero.querySelector('.lamp-green')) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) hero.classList.add('green');
    else {
      setTimeout(function () { hero.classList.add('amber'); }, 1500);
      setTimeout(function () { hero.classList.add('green'); }, 2300);
      setTimeout(function () { hero.classList.remove('amber'); }, 2700);
    }
  }

  // Sun/moon buttons switch light and dark and remember the choice.
  var root = document.documentElement;
  var toggles = document.querySelectorAll('[data-theme-toggle]');
  function showTheme() {
    toggles.forEach(function (b) { b.setAttribute('aria-pressed', String(root.dataset.theme === 'dark')); });
  }
  toggles.forEach(function (b) {
    b.addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
      showTheme();
    });
  });
  showTheme();

  // The floating pill menu appears once the hero's own top bar has scrolled away.
  var fnav = document.querySelector('.float-nav'), htop = document.querySelector('.hero .top');
  if (fnav && htop && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { fnav.classList.toggle('show', !e[0].isIntersecting); }).observe(htop);
  }

  // Live time in Tbilisi, like the reference's local clock.
  var clock = document.querySelector('[data-clock]');
  if (clock) {
    var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tbilisi', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    var tick = function () { clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 1000);
  }

  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
    return;
  }

  // Tiles and cards rise and fade in once.
  var rv = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(function (el) { rv.observe(el); });

  // Underline the tab of the section in view.
  var tabs = document.querySelectorAll('.fn-links a');
  var so = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      tabs.forEach(function (a) {
        if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('#features, #how, #mechanics, #faq').forEach(function (s) { so.observe(s); });

})();
