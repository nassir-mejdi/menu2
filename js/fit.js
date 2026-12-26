/* Phones in "Desktop site" mode draw every page 980 px wide, so the text becomes tiny.
 * This enlarges the page back to the phone's real width. Loaded in <head>, before the page is drawn. */
window.fitPhone = function (force) {
  const root = document.documentElement, short = Math.min(screen.width, screen.height), vv = window.visualViewport;
  let z = 1;
  root.style.zoom = "";
  // page width without anything that sticks out, and the screen's width in the direction it is held (iPhone always gives the upright one)
  const page = root.clientWidth || innerWidth, held = innerWidth > innerHeight ? Math.max(screen.width, screen.height) : short;
  if (navigator.maxTouchPoints > 0) {
    const wide = page / held;                       // 980 / 392 = 2.5 in desktop mode, 1 normally
    if (short < 600 && wide > 1.3) z = wide;
    else if (vv && vv.scale < 0.75 && page * vv.scale < 1000 && page > 900) z = 1 / vv.scale; // same thing on phones that hide their real size
  }
  z = force || Math.min(z, 3.2);
  root.style.setProperty("--z", z);
  root.style.zoom = z === 1 ? "" : z;
  root.classList.toggle("fit", z !== 1);
};
fitPhone();
addEventListener("load", () => fitPhone(), { once: true });
addEventListener("orientationchange", () => setTimeout(fitPhone, 300));
