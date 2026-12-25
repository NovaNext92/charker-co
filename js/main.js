(function () {
  var cfg = window.CK_CONFIG || {};
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  // ---- Fill business details from config ----
  if (cfg.phone) {
    var tel = 'tel:' + cfg.phone.replace(/[^\d+]/g, '');
    $$('[data-phone-link]').forEach(function (a) { a.href = tel; a.hidden = false; });
    $$('[data-phone-text]').forEach(function (el) { el.textContent = cfg.phone; });
    $$('[data-sms-link]').forEach(function (a) { a.href = tel.replace('tel:', 'sms:'); a.hidden = false; });
  }
  if (cfg.email) {
    $$('[data-email-link]').forEach(function (a) { a.href = 'mailto:' + cfg.email; a.hidden = false; });
    $$('[data-email-text]').forEach(function (el) { el.textContent = cfg.email; });
    $$('[data-email-row]').forEach(function (el) { el.hidden = false; });
  }
  if (cfg.serviceArea) {
    $$('[data-area-text]').forEach(function (el) { el.textContent = cfg.serviceArea; });
    $$('[data-area-row]').forEach(function (el) { el.hidden = false; });
  }

  document.getElementById('year').textContent = new Date().getFullYear();
  document.getElementById('replay-intro').addEventListener('click', function () {
    if (window.CK_replayIntro) window.CK_replayIntro();
  });

  // ---- Header ----
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 20); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var toggle = document.getElementById('nav-toggle');
  function setMenu(open) {
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('nav-open')); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  // ---- Hero: showroom reflections follow the pointer, or drift on touch screens ----
  var hero = document.getElementById('hero');
  var target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  if (finePointer) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width * 2 - 1;
      target.y = (e.clientY - r.top) / r.height * 2 - 1;
    });
  }
  (function tick(now) {
    if (!finePointer) { target.x = Math.sin(now / 3200) * 0.8; target.y = Math.cos(now / 4100) * 0.5; }
    cur.x += (target.x - cur.x) * 0.06;
    cur.y += (target.y - cur.y) * 0.06;
    hero.style.setProperty('--px', cur.x.toFixed(3));
    hero.style.setProperty('--py', cur.y.toFixed(3));
    requestAnimationFrame(tick);
  })(0);

  // ---- Scroll reveal ----
  var items = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // ---- Quote form: opens the visitor's email app with the request filled in ----
  var form = document.getElementById('quote-form');
  var note = document.getElementById('form-note');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var missing = null;
    ['name', 'phone', 'vehicle'].forEach(function (n) {
      var f = form.elements[n];
      var bad = !f.value.trim();
      f.setAttribute('aria-invalid', bad);
      if (bad && !missing) missing = f;
    });
    if (missing) { note.textContent = 'Please fill in your name, phone, and vehicle.'; missing.focus(); return; }

    var d = form.elements;
    var body = [
      'Name: ' + d.name.value,
      'Phone: ' + d.phone.value,
      'Vehicle: ' + d.vehicle.value,
      'Service: ' + d.service.value,
      '',
      d.notes.value
    ].join('\n');

    if (cfg.email) {
      location.href = 'mailto:' + cfg.email +
        '?subject=' + encodeURIComponent('Quote request: ' + d.service.value + ' (' + d.vehicle.value + ')') +
        '&body=' + encodeURIComponent(body);
      note.textContent = 'Your email app should open with your request ready to send.';
    } else if (cfg.phone) {
      location.href = 'sms:' + cfg.phone.replace(/[^\d+]/g, '') + '?&body=' + encodeURIComponent(body);
      note.textContent = 'Your messages app should open with your request ready to send.';
    } else {
      note.textContent = 'Online quotes are coming soon. Thanks for your patience!';
    }
  });
})();
