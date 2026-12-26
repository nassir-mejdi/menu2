/* The "Voir en 3D" page: dish-three.html?model=<slug>. Shows a photo at once, then the best 3D this phone can handle. */
(function () {
  var asked = (/[?&]model=([a-z0-9-]+)/.exec(location.search) || [])[1];
  var slug = Object.prototype.hasOwnProperty.call(Phone.dishes, asked) ? asked : "pavlova-three", info = Phone.dishes[slug];
  document.title = "Federico — " + info.title + " en 3D";
  document.querySelector(".dish-title").textContent = info.title;
  document.querySelector(".back").href = "index.html#" + info.back;
  var stage = document.getElementById("stage"), status = document.getElementById("status"), photo = stage.querySelector(".photo");
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelector(".ar-cta").addEventListener("click", function () { AR.open(slug, info.title); });
  photo.src = Phone.photo(slug, 0);

  var tried = false, spin = false, more = document.getElementById("more-3d"), slowTip = document.getElementById("slow-3d");
  function photos() { status.hidden = true; photo.hidden = false; if (!spin) { spin = true; Spin.viewer(stage, slug, calm); } }
  more.addEventListener("click", function () { more.hidden = true; status.hidden = false; show(Phone.strong ? "mid" : "lite"); });

  function show(tier) {
    stage.setAttribute("data-tier", tier);
    if (tier === "img") { Phone.ok(); more.hidden = tried || !Phone.can3D; slowTip.hidden = !tried; return photos(); }
    tried = true;
    Phone.loading(tier);
    var down = false, lower = function (why) { if (down) return; down = true; console.warn("3D " + tier + ": " + why); photo.hidden = false; show(why === "slow" ? (Phone.goLower("lite")) : Phone.goLower(tier)); };
    Phone.code().then(function (D) {
      return D.viewer(stage, slug, tier, calm, function (why) { lower(why); });
    }).then(function () { if (down) return; status.hidden = true; photo.hidden = true; setTimeout(Phone.ok, 2500); })
      .catch(function (e) { lower(e && e.message); });
  }
  addEventListener("pagehide", Phone.ok); // leaving normally is not a crash
  show(Phone.tier);
})();
