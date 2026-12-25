/* Version switcher bar shown at the top of every concept.
   To add a version: add an entry below and create its folder. */
(function () {
  var VERSIONS = [
    { id: '1', name: 'Version 1: Showroom', path: '' },
    { id: '2', name: 'Version 2: AutoCorrect', path: 'v2/' }
  ];

  var me = document.currentScript;
  var base = me.src.replace(/shared\/versions\.js.*$/, '');
  var current = me.getAttribute('data-version');

  var css =
    ':root{--vbar:38px}' +
    '.vbar{position:fixed;top:0;left:0;right:0;height:var(--vbar);z-index:900;display:flex;align-items:center;justify-content:center;gap:12px;' +
    'background:#0a0f14;border-bottom:1px solid rgba(188,167,138,.25);font:500 12px/1 "Jost","Segoe UI",system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:rgba(233,229,223,.6)}' +
    '.vbar label{display:flex;align-items:center;gap:10px;cursor:pointer}' +
    '.vbar select{appearance:none;-webkit-appearance:none;background:#161f2a url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2710%27 height=%276%27%3E%3Cpath d=%27M0 0l5 6 5-6z%27 fill=%27%23BCA78A%27/%3E%3C/svg%3E") no-repeat right 10px center;' +
    'color:#E9E5DF;border:1px solid rgba(188,167,138,.45);border-radius:999px;padding:6px 30px 6px 14px;font:500 12px/1.2 "Jost","Segoe UI",system-ui,sans-serif;letter-spacing:.08em;cursor:pointer}' +
    '.vbar select:focus-visible{outline:2px solid #BCA78A;outline-offset:2px}' +
    '.vbar option{background:#111820;color:#E9E5DF}' +
    '@media (max-width:480px){.vbar .vbar-label{display:none}}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var options = VERSIONS.map(function (v) {
    return '<option value="' + v.path + '"' + (v.id === current ? ' selected' : '') + '>' + v.name + '</option>';
  }).join('');

  document.body.insertAdjacentHTML('afterbegin',
    '<div class="vbar"><label><span class="vbar-label">Concept</span>' +
    '<select aria-label="Choose a site version">' + options + '</select></label></div>');

  document.querySelector('.vbar select').addEventListener('change', function (e) {
    location.href = base + e.target.value;
  });
})();
