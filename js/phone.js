/* What this phone can handle. Every dish exists in four weights, best first:
 *   high = full model · mid = lighter model · lite = small model for weak or low-resolution phones · img = 36 photos of the dish, no 3D needed
 * If one is too heavy, the pages go down to the next one by themselves. To force one for testing: add ?q=lite (or high, mid, img) to the address. */
window.Phone = (function () {
  var TIERS = ["high", "mid", "lite", "img"];
  // cloth = tablecloth colour, pol = camera angle, baked = its light is already painted in the model
  var DISHES = {
    "pavlova-three": { title: "Pavlova aux fruits rouges", back: "dolci", cloth: [26, 52, 92], pol: 0.88, mid: "-mid" },
    "penne-burrata": { title: "Burrata Pomodoro", back: "pasta", cloth: [58, 57, 58], pol: 0.62, baked: true, mid: "-ar" },
    "penne-pomodoro-burrata": { title: "Penne pomodoro & burrata", back: "pasta", cloth: [186, 170, 146], pol: 0.88, baked: true, mid: "-ar" }
  };
  var ua = navigator.userAgent, touch = navigator.maxTouchPoints > 0 || "ontouchstart" in window;
  var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var asked = (/[?&]q=(high|mid|lite|img)\b/.exec(location.search) || [])[1];

  function probe() { // can it draw 3D at all, and how big can a picture be?
    try {
      var gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: !asked });
      if (!gl) return 0;
      var size = gl.getParameter(gl.MAX_TEXTURE_SIZE), lose = gl.getExtension("WEBGL_lose_context");
      if (lose) lose.loseContext(); // give the memory back
      return size;
    } catch (e) { return 0; }
  }
  var mem = navigator.deviceMemory || 0, cores = navigator.hardwareConcurrency || 0, net = navigator.connection || {};
  var pixels = Math.min(screen.width, screen.height) * (window.devicePixelRatio || 1); // real width of the screen
  var strong = mem >= 8 && cores >= 8 && pixels >= 1000;
  function choose() {
    // Android phones always start with the photos: 3D froze weak ones for seconds, and a page cannot know in advance how fast a phone really is
    if (!asked && touch && !ios) return "img";
    var size = probe();
    if (asked) return size ? asked : "img";
    if (!size) return "img";
    if (size < 4096 || net.saveData || /2g|3g/.test(net.effectiveType || "")) return "lite";
    if (ios) return pixels < 700 ? "img" : pixels < 1000 ? "lite" : "mid";
    return mem && mem <= 4 ? "mid" : "high";
  }
  var lower = function (t) { return TIERS[Math.min(TIERS.indexOf(t) + 1, 3)]; };

  // A model that is too heavy makes the browser close or reload the page. We leave a note before loading and
  // remove it when all is well: a note still there means the last try failed, so start one step lower.
  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch (e) {} } };
  var tier = null;
  function getTier() {
    if (tier) return tier;
    tier = choose();
    if (!asked) {
      var cap = store.get("dish-max"), died = store.get("dish-loading");
      if (died && TIERS.indexOf(died) >= 0) { cap = lower(died); store.set("dish-max", cap); store.set("dish-loading", null); }
      if (cap && TIERS.indexOf(cap) > TIERS.indexOf(tier)) tier = cap;
    }
    return tier;
  }

  var code = null;
  return {
    dishes: DISHES, ios: ios, touch: touch, strong: strong, lower: lower,
    /** can the visitor ask for real 3D when we show photos? */
    can3D: "WebGL2RenderingContext" in window,
    get tier() { return getTier(); },
    goLower: function (from) { tier = lower(from); store.set("dish-max", tier); return tier; },
    loading: function (t) { store.set("dish-loading", t); },
    ok: function () { store.set("dish-loading", null); },
    /** file of a dish for a weight; ar = for the camera */
    model: function (slug, t, ar) { return "models/" + slug + (t === "lite" ? "-lite" : ar ? "-ar" : t === "mid" ? DISHES[slug].mid : "") + ".glb"; },
    photo: function (slug, n, cut) { return "images/360/" + slug + "/" + (n < 10 ? "0" : "") + n + (cut ? ".webp" : ".jpg"); },
    /** loads the 3D code once (js/dist/dish3d.js) */
    code: function () {
      return code || (code = new Promise(function (ok, no) {
        var s = document.createElement("script");
        s.src = "js/dist/dish3d.js"; s.onload = function () { window.Dish3D ? ok(window.Dish3D) : no(new Error("3D code did not start")); };
        s.onerror = function () { code = null; no(new Error("3D code not loaded")); };
        document.head.appendChild(s);
      }));
    }
  };
})();
