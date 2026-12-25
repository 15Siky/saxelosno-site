// Loaded in the head, before the CSS, so the page never flashes the wrong theme.
// Dark mode: the visitor's own choice, else the device setting.
(function () {
  var t;
  try { t = localStorage.getItem('theme'); } catch (e) {}
  document.documentElement.dataset.theme = t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
})();
