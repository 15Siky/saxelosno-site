// Home page, in the head: Georgian by default; English if chosen before or asked for with ?lang=en.
(function () {
  var root = document.documentElement;
  var lang = new URLSearchParams(location.search).get('lang');
  try { lang = lang || localStorage.getItem('lang'); } catch (e) {}
  if (lang === 'en') { root.dataset.lang = 'en'; root.lang = 'en'; }
  root.classList.add('js');
})();
