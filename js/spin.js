/* The dish as 36 photos taken all around it: for phones that cannot draw 3D. Drag turns it, pinch zooms. */
window.Spin = (function () {
  var N = 36;
  function frames(slug, cut) { // downloads every 4th photo first, so it can turn quickly
    var list = [], order = [];
    [0, 2, 1, 3].forEach(function (k) { for (var i = k; i < N; i += 4) order.push(i); });
    (function next() {
      var i = order.shift(); if (i === undefined) return;
      var im = new Image(); im.onload = function () { list[i] = im; next(); }; im.onerror = next; im.src = Phone.photo(slug, i, cut);
    })();
    return { // nearest photo already there
      at: function (turn) { var n = ((Math.round(turn * N) % N) + N) % N; for (var d = 0; d <= N / 2; d++) { var a = list[(n + d) % N] || list[(n - d + N) % N]; if (a) return a.src; } return null; }
    };
  }
  /** shared finger handling: drag(dx, dy), pinch(factor), twist(radians) */
  function fingers(el, on) {
    var pts = {}, ids = function () { return Object.keys(pts); };
    var pair = function () { var k = ids(), a = pts[k[0]], b = pts[k[1]]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, r: Math.atan2(b.y - a.y, b.x - a.x) }; };
    function down(id, x, y) { pts[id] = { x: x, y: y }; if (on.start) on.start(); }
    function move(id, x, y) {
      if (!pts[id]) return;
      var n = ids().length, old = pts[id];
      if (n === 1) { pts[id] = { x: x, y: y }; on.drag && on.drag(x - old.x, y - old.y); }
      else if (n === 2) { var a = pair(); pts[id] = { x: x, y: y }; var b = pair(), r = b.r - a.r; if (r > Math.PI) r -= 2 * Math.PI; if (r < -Math.PI) r += 2 * Math.PI; on.pinch && on.pinch(b.d / a.d); on.twist && on.twist(r); }
    }
    function up(id) { delete pts[id]; }
    if (window.PointerEvent) {
      el.style.touchAction = "none";
      el.addEventListener("pointerdown", function (e) { try { el.setPointerCapture(e.pointerId); } catch (_) {} down(e.pointerId, e.clientX, e.clientY); });
      el.addEventListener("pointermove", function (e) { move(e.pointerId, e.clientX, e.clientY); });
      ["pointerup", "pointercancel"].forEach(function (t) { el.addEventListener(t, function (e) { up(e.pointerId); }); });
    } else {
      var each = function (e, f) { for (var i = 0; i < e.changedTouches.length; i++) { var t = e.changedTouches[i]; f(t.identifier, t.clientX, t.clientY); } };
      el.addEventListener("touchstart", function (e) { e.preventDefault(); each(e, down); }, { passive: false });
      el.addEventListener("touchmove", function (e) { e.preventDefault(); each(e, move); }, { passive: false });
      ["touchend", "touchcancel"].forEach(function (t) { el.addEventListener(t, function (e) { each(e, up); }); });
    }
    el.addEventListener("wheel", function (e) { if (on.pinch) { e.preventDefault(); on.pinch(e.deltaY > 0 ? 0.92 : 1.08); } }, { passive: false });
  }
  /** the 3D page without 3D */
  function viewer(stage, slug, calm) {
    var set = frames(slug), img = stage.querySelector(".photo"), turn = 0, zoom = 1, auto = !calm;
    img.hidden = false;
    var due = false;
    function paint() { due = false; var s = set.at(turn); if (s && img.src !== s) img.src = s; img.style.transform = zoom === 1 ? "" : "scale(" + zoom + ")"; }
    function draw() { if (!due) { due = true; requestAnimationFrame(paint); } } // once per picture, however fast the finger is
    fingers(img, { start: function () { auto = false; }, drag: function (dx) { turn -= dx / stage.clientWidth * 0.8; draw(); }, pinch: function (f) { zoom = Math.min(2.5, Math.max(1, zoom * f)); draw(); } });
    var timer = setInterval(function () { if (!auto) return clearInterval(timer); if (!document.hidden && !img.hidden) { turn += 1 / N; draw(); } }, 160);
  }
  return { frames: frames, fingers: fingers, viewer: viewer };
})();
