/* "Voir sur ma table": opens the camera with the dish on the table, in one tap.
 * iPhone/iPad: Apple Quick Look (.usdz).
 * Android with AR: our own viewer (js/ar-table.js), which locks the dish in place. Browsers without WebXR: Google Scene Viewer.
 * Every other phone: the camera with the dish on top (js/camera.js).
 * The page gets the class "has-ar" when this phone can do it.  AR.open(slug, name) must be called from a tap. */
window.AR = (function () {
  const ua = navigator.userAgent, root = document.documentElement;
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // in "Desktop site" mode an Android phone says it is a Linux computer
  const android = !ios && navigator.maxTouchPoints > 0 && (/android/i.test(ua) || /Linux/.test(ua)) && !/OculusBrowser/i.test(ua);
  const iosBrowser = /CriOS\/|EdgiOS\/|FxiOS\/|GSA\/|DuckDuckGo\//.test(ua);
  // inside an app (Instagram, Facebook...) iPhone only allows AR for real browsers
  const inApp = Boolean(window.webkit && window.webkit.messageHandlers) && !iosBrowser;
  const rel = document.createElement("a").relList;
  const quickLook = ios && !inApp && (iosBrowser || Boolean(rel && rel.supports && rel.supports("ar")));
  // "xr" in the browser means it can tell us if this phone has AR; without it, Google's viewer is tried (not inside apps)
  const sceneViewer = android && !navigator.xr && !/firefox|; wv\)|FBAN|FBAV|Instagram/i.test(ua) && !/[?&]cam=1/.test(location.search);
  const phone = ios || android || Phone.touch;
  const url = (path) => new URL(path, location.href).href;
  const page = (slug) => url("dish-three.html?cam=1&model=" + slug);

  const api = { mode: quickLook ? "quicklook" : sceneViewer ? "sceneviewer" : phone ? "camera" : "none", phone: phone, href, open };
  const show = () => { root.classList.toggle("has-ar", api.mode !== "none"); root.classList.toggle("has-cam", api.mode === "camera"); };
  show();
  // full AR (camera + table tracking + 3D at once) only on strong phones
  if (!ios && navigator.xr && navigator.maxTouchPoints > 0 && Phone.strong) {
    navigator.xr.isSessionSupported("immersive-ar").then((ok) => {
      if (!ok) return;
      api.mode = "webxr"; show();
      const warm = () => setTimeout(() => Phone.code().catch(() => {}), 1200); // so the camera opens faster
      document.readyState === "complete" ? warm() : addEventListener("load", warm, { once: true });
    }).catch(() => {});
  }

  // links for the phones' built-in viewers; resizing is off so the plate keeps its real size
  function href(slug, name) {
    if (quickLook) return url("models/" + slug + ".usdz") + "#allowsContentScaling=0";
    if (!sceneViewer) return page(slug);
    const q = new URLSearchParams({ mode: "ar_preferred", resizable: "false", disable_occlusion: "true", title: name || "Federico", file: url("models/" + slug + "-ar.glb") });
    // URLSearchParams writes spaces as "+", which Scene Viewer would show in the title
    return "intent://arvr.google.com/scene-viewer/1.2?" + q.toString().replace(/\+/g, "%20") +
      "#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=" +
      encodeURIComponent(page(slug)) + ";end;";
  }

  function follow(slug, name) {
    const a = document.createElement("a");
    a.href = href(slug, name);
    if (quickLook) { a.rel = "ar"; a.appendChild(document.createElement("img")); } // Safari needs the image to open the camera
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  let busy = false;
  async function open(slug, name) {
    if (api.mode === "quicklook" || api.mode === "sceneviewer") return follow(slug, name);
    if (busy) return;
    busy = true;
    const ui = document.createElement("div");
    ui.className = "ar-ui";
    ui.innerHTML = '<button class="ar-x" type="button" aria-label="Fermer">×</button><p class="ar-tip" role="status">Ouverture de la caméra…</p><button class="ar-move" type="button" hidden>Déplacer le plat</button>';
    document.body.appendChild(ui);
    const camera = () => TableCamera.open(slug, ui, () => { ui.remove(); busy = false; });
    if (api.mode !== "webxr") return camera();
    let session;
    try {
      // first thing after the tap, or the browser refuses to open the camera
      session = await navigator.xr.requestSession("immersive-ar", { requiredFeatures: ["hit-test", "local"], optionalFeatures: ["anchors", "dom-overlay"], domOverlay: { root: ui } });
      session.addEventListener("end", () => { ui.remove(); busy = false; });
      const D = await Phone.code();
      await D.arTable(session, slug, Phone.tier === "lite" ? "lite" : "ar", ui);
    } catch (e) {
      console.error(e);
      if (e && e.name === "NotAllowedError") { if (session) session.end().catch(() => {}); ui.remove(); busy = false; return alert("Pour voir le plat sur votre table, autorisez la caméra puis réessayez."); }
      // the phone's AR does not start (Google AR missing, too little memory...): use the simple camera from now on
      api.mode = "camera"; show();
      if (session) await session.end().catch(() => {});
      ui.remove(); busy = false; open(slug, name);
    }
  }
  return api;
})();
