(function () {
  var cfg = window.CK_CONFIG || {};

  // ---- Contact details from the shared config ----
  document.querySelectorAll('[data-phone]').forEach(function (a) {
    a.textContent = cfg.phone; a.href = 'tel:' + (cfg.phone || '').replace(/[^\d+]/g, '');
  });
  document.querySelectorAll('[data-email]').forEach(function (a) {
    a.textContent = cfg.email; a.href = 'mailto:' + cfg.email;
  });
  document.querySelectorAll('[data-area]').forEach(function (el) { el.textContent = cfg.serviceArea; });
  document.querySelectorAll('.contact li').forEach(function (li) {
    if (!li.querySelector('a, b').textContent) li.hidden = true;
  });
  document.getElementById('year').textContent = new Date().getFullYear();

  // ---- Mobile menu ----
  var burger = document.getElementById('burger');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
  }
  burger.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  document.querySelectorAll('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  // ---- Services carousel ----
  var track = document.getElementById('carousel');
  function step(dir) {
    var card = track.querySelector('.svc');
    var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    var by = card.getBoundingClientRect().width + gap;
    var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    if (dir > 0 && atEnd) track.scrollTo({ left: 0, behavior: 'smooth' });
    else if (dir < 0 && track.scrollLeft <= 4) track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
    else track.scrollBy({ left: dir * by, behavior: 'smooth' });
  }
  document.querySelector('.car-prev').addEventListener('click', function () { step(-1); });
  document.querySelector('.car-next').addEventListener('click', function () { step(1); });
})();
