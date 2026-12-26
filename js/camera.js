/* "Voir sur ma table" for phones without Google/Apple AR: the camera picture with the dish on top.
 * Works with or without motion sensors, with 3D or with photos, and even if the camera is refused (plain background). */
window.TableCamera = (function () {
  // Android uses the photos here even if 3D was tried on the page: camera + 3D together is what freezes phones
  function weight() { return Phone.ios || /[?&]q=/.test(location.search) ? Phone.tier : "img"; }
  function ask() { // must run inside the tap
    var D = window.DeviceOrientationEvent;
    if (D && D.requestPermission) D.requestPermission().catch(function () {}); // iPhone asks first
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error("no camera"));
    var lite = weight() !== "mid" && weight() !== "high";
    return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: lite ? 640 : 1280 }, height: { ideal: lite ? 480 : 720 }, frameRate: { ideal: lite ? 24 : 30 } } });
  }
  // the dish as cut-out photos, for phones that cannot draw 3D
  function photoLayer(box, slug) {
    var img = document.createElement("img"), set = Spin.frames(slug, true), x = 0, y = 0, k = 1, turn = 0;
    img.className = "ar-photo"; img.alt = ""; img.src = Phone.photo(slug, 0, true); box.appendChild(img);
    function draw() { var s = set.at(turn); if (s && img.src !== s) img.src = s; img.style.transform = "translate(-50%,-50%) translate(" + x + "px," + y + "px) scale(" + k + ")"; }
    draw();
    return { destroy: function () { img.remove(); }, recenter: function () { x = y = 0; k = 1; draw(); }, tilt: function () {},
      drag: function (dx, dy) { x += dx; y += dy; draw(); }, pinch: function (f) { k = Math.min(2.5, Math.max(0.4, k * f)); draw(); }, twist: function (a) { turn += a / (2 * Math.PI); draw(); } };
  }

  function open(slug, ui, done) {
    var tip = ui.querySelector(".ar-tip"), move = ui.querySelector(".ar-move"), video = document.createElement("video"), box = document.createElement("div");
    var stream = null, dish = null, closed = false, noCamera = false;
    var say = function (t) { tip.textContent = t; tip.hidden = !t; };
    ui.className += " ar-cam"; box.className = "ar-box";
    video.setAttribute("playsinline", ""); video.setAttribute("autoplay", ""); video.muted = true;
    ui.insertBefore(box, ui.firstChild); ui.insertBefore(video, box);
    document.documentElement.classList.add("ar-open");
    history.pushState({ ar: 1 }, ""); // the phone's Back button closes the camera

    function close(fromBack) {
      if (closed) return; closed = true;
      removeEventListener("deviceorientation", tilt); removeEventListener("popstate", back); document.removeEventListener("visibilitychange", wake);
      if (dish) dish.destroy();
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      document.documentElement.classList.remove("ar-open");
      if (fromBack !== true) history.back();
      done();
    }
    var back = function () { close(true); };
    var wake = function () { if (!document.hidden && stream) video.play().catch(function () {}); };
    var tilt = function (e) {
      if (e.beta == null || e.gamma == null || !dish) return; // no motion sensor: the dish stays where it is
      var s = screen.orientation && typeof screen.orientation.angle === "number" ? screen.orientation.angle : window.orientation || 0;
      dish.tilt(e.alpha || 0, e.beta, e.gamma, s);
    };
    addEventListener("popstate", back); addEventListener("deviceorientation", tilt); document.addEventListener("visibilitychange", wake);
    ui.querySelector(".ar-x").onclick = close;
    move.textContent = "Recentrer le plat"; move.onclick = function () { if (dish) dish.recenter(); };
    Spin.fingers(box, { drag: function (x, y) { if (dish) dish.drag(x, y); }, pinch: function (f) { if (dish) dish.pinch(f); }, twist: function (a) { if (dish) dish.twist(a); } });

    ask().then(function (s) {
      if (closed) return s.getTracks().forEach(function (t) { t.stop(); });
      stream = s; video.srcObject = s; return video.play();
    }).catch(function (e) { console.warn("camera:", e && e.message); if (stream) return; noCamera = true; ui.classList.add("no-cam"); if (dish) ready(); });

    function ready() {
      move.hidden = false;
      say(noCamera ? "Caméra non disponible : autorisez-la, ou ouvrez la page dans Chrome ou Safari." : "Glissez le plat sur votre table · Pincez pour ajuster la taille");
      setTimeout(function () { if (!closed) say(""); }, noCamera ? 9000 : 6000);
    }
    function put(tier) {
      if (closed) return;
      if (tier === "img") { dish = photoLayer(box, slug); Phone.ok(); return ready(); }
      Phone.loading(tier);
      var down = false, lower = function () { if (down) return; down = true; dish = null; put(Phone.goLower(tier)); };
      Phone.code().then(function (D) { return D.tableLayer(box, slug, tier, lower); }).then(function (d) {
        if (closed) return d.destroy();
        dish = d; ready(); setTimeout(Phone.ok, 2500);
      }).catch(function (e) { console.warn("3D " + tier + ":", e && e.message); lower(); });
    }
    say("Le plat arrive…");
    put(weight());
  }
  return { open: open };
})();
