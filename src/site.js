// Minimal progressive enhancement: theme toggle only (light is the default; dark is opt-in). No third-party requests.
(function () {
  var root = document.documentElement;
  var btn = document.getElementById('themeToggle');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') === 'dark';
    if (dark) root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', 'dark');
    try { localStorage.setItem('fah-theme', dark ? 'light' : 'dark'); } catch (e) {}
    btn.setAttribute('aria-label', dark ? 'Switch to dark theme' : 'Switch to light theme');
  });
  // Close the mobile menu after choosing a link
  var menu = document.querySelector('.nav-mobile');
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A') menu.removeAttribute('open');
    });
  }
})();
