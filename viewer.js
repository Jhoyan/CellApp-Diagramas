// Visualizador simples: zoom com a roda do mouse (ou pinça) e arrastar para mover.
(function () {
  var stage = document.getElementById('stage'), img = document.getElementById('img');
  var s = 1, x = 0, y = 0, W = 0, H = 0;
  function apply() { img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; }
  function fit() {
    W = img.naturalWidth; H = img.naturalHeight;
    s = Math.min(stage.clientWidth / W, stage.clientHeight / H);
    x = (stage.clientWidth - W * s) / 2; y = (stage.clientHeight - H * s) / 2; apply();
  }
  function zoomAt(f, cx, cy) {
    var ns = Math.max(0.05, Math.min(8, s * f)); f = ns / s;
    x = cx - (cx - x) * f; y = cy - (cy - y) * f; s = ns; apply();
  }
  function load(name) {
    img.onload = fit; img.src = name;
    document.querySelectorAll('nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.f === name); });
    history.replaceState(null, '', '#' + name.replace('.svg', ''));
  }
  stage.addEventListener('wheel', function (e) {
    e.preventDefault(); var r = stage.getBoundingClientRect();
    zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  var drag = null, pts = {}, pinch = 0;
  stage.addEventListener('pointerdown', function (e) { stage.setPointerCapture(e.pointerId); pts[e.pointerId] = e; drag = { px: e.clientX, py: e.clientY, x: x, y: y }; });
  stage.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId]) return; pts[e.pointerId] = e; var ids = Object.keys(pts);
    if (ids.length === 2) {
      var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (pinch) { var r = stage.getBoundingClientRect(); zoomAt(d / pinch, (a.clientX + b.clientX) / 2 - r.left, (a.clientY + b.clientY) / 2 - r.top); }
      pinch = d; return;
    }
    if (drag) { x = drag.x + e.clientX - drag.px; y = drag.y + e.clientY - drag.py; apply(); }
  });
  function up(e) { delete pts[e.pointerId]; pinch = 0; drag = null; }
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  document.getElementById('fit').onclick = fit;
  document.getElementById('in').onclick = function () { zoomAt(1.4, stage.clientWidth / 2, stage.clientHeight / 2); };
  document.getElementById('out').onclick = function () { zoomAt(1 / 1.4, stage.clientWidth / 2, stage.clientHeight / 2); };
  document.getElementById('real').onclick = function () { zoomAt(1 / s, stage.clientWidth / 2, stage.clientHeight / 2); };
  document.querySelectorAll('nav button').forEach(function (b) { b.onclick = function () { load(b.dataset.f); }; });
  window.addEventListener('resize', fit);
  var h = location.hash.slice(1), map = { 'casos-de-uso': 1, 'der-conceitual': 1, 'der-logico': 1 };
  load(map[h] ? h + '.svg' : 'casos-de-uso.svg');
})();
