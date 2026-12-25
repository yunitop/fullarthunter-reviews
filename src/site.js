// Minimal progressive enhancement: theme toggle only. No tracking, no third-party requests.
(function () {
  var root = document.documentElement;
  var btn = document.getElementById('themeToggle');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var light = root.getAttribute('data-theme') === 'light';
    if (light) root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', 'light');
    try { localStorage.setItem('fah-theme', light ? 'dark' : 'light'); } catch (e) {}
    btn.setAttribute('aria-label', light ? 'Switch to light theme' : 'Switch to dark theme');
  });
  // Close the mobile menu after choosing a link
  var menu = document.querySelector('.nav-mobile');
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A') menu.removeAttribute('open');
    });
  }
})();
