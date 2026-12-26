/* Federico — renders the menu from window.MENU (js/menu.js) */
(function () {
  const M = window.MENU;
  const R = M.restaurant;
  const $ = (id) => document.getElementById(id);

  // ---- header / footer text
  $("brand-sub").textContent = R.subtitle;
  $("tagline").textContent = R.tagline;
  $("intro").textContent = R.intro;
  $("footnote").textContent = R.footnote;
  $("address").textContent = R.address;
  $("hours").textContent = R.hours;
  $("phone").textContent = R.phone;
  $("phone").href = "tel:+216" + R.phone.replace(/\s/g, "");

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const cornerSVG =
    '<svg viewBox="0 0 46 46"><path d="M6 40V14c0-4 4-8 8-8h26"/><path d="M12 40V20c0-4 4-8 8-8h20"/>' +
    '<path d="M6 14c6 0 8-4 8-8M18 6c0 5 3 8 8 8"/><circle cx="10" cy="10" r="1.6"/></svg>';

  const arIcon =
    '<svg viewBox="0 0 24 24"><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/></svg>';

  function dishHTML(d) {
    const price = d.price == null ? "<small>Prix sur demande</small>" : esc(d.price) + (d.unit ? ' <small>' + esc(R.currency) + " " + esc(d.unit) + "</small>" : "");
    const tag = d.tag ? '<span class="tag">' + esc(d.tag) + "</span>" : "";
    const desc = d.desc ? '<p class="dish-desc">' + esc(d.desc) + "</p>" : "";
    const ar = d.model
      ? '<div class="ar-row">' +
        '<button class="ar-btn' + (d.page ? " only-ar" : "") + '" data-model="' + esc(d.model) + '" data-name="' + esc(d.name) + '">' + arIcon + "Voir sur ma table</button>" +
        (d.page ? '<a class="ar-btn see-3d" href="' + esc(d.page) + '">' + arIcon + "Voir en 3D</a>" : "") +
        "</div>"
      : "";
    const searchText = (d.name + " " + (d.desc || "")).toLowerCase();
    return (
      '<article class="dish" data-search="' + esc(searchText) + '">' +
      '<div class="dish-row"><h3 class="dish-name">' + esc(d.name) + tag + '</h3>' +
      '<span class="dish-dots" aria-hidden="true"></span>' +
      '<span class="dish-price">' + price + "</span></div>" +
      desc + ar +
      "</article>"
    );
  }

  function sectionHTML(s) {
    const head =
      '<div class="section-head"><h2 class="section-title">' + esc(s.it) + "</h2>" +
      '<p class="section-sub">' + esc(s.fr) + "</p>" +
      (s.note ? '<p class="section-note">' + esc(s.note) + "</p>" : "") +
      "</div>";

    let body = "";
    if (s.groups) {
      body = s.groups
        .map((g) => '<div class="group"><h3 class="group-title">' + esc(g.title) + "</h3>" + g.items.map(dishHTML).join("") + "</div>")
        .join("");
    } else {
      body = s.items.map(dishHTML).join("");
    }

    if (s.featured) {
      const corners = ["tl", "tr", "bl", "br"].map((c) => '<span class="corner ' + c + '" aria-hidden="true">' + cornerSVG + "</span>").join("");
      return '<section class="section featured" id="' + s.id + '"><div class="card">' + corners + head + body + "</div></section>";
    }
    return '<section class="section" id="' + s.id + '">' + head + body + "</section>";
  }

  // ---- render
  $("menu").innerHTML = M.sections.map(sectionHTML).join("");
  // rough height of each section, for the scroll bar while it is not drawn yet
  document.querySelectorAll(".section").forEach((el) => el.style.setProperty("--tall", 170 + el.querySelectorAll(".dish").length * 88 + "px"));
  $("tabs").innerHTML = M.sections
    .map((s) => '<a class="tab" href="#' + s.id + '" data-id="' + s.id + '">' + esc(s.featured ? "Specialità" : s.it) + "</a>")
    .join("");

  // ---- highlight the tab of the section in view, and keep it visible in the strip
  const tabs = [...document.querySelectorAll(".tab")];
  const track = $("tabs");
  const setActive = (id) => {
    tabs.forEach((t) => {
      const on = t.dataset.id === id;
      t.classList.toggle("active", on);
      // scroll only the tab strip (scrollIntoView would also move the page
      // and interrupt the smooth scroll started by tapping a tab)
      if (on) track.scrollTo({ left: t.offsetLeft - (track.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
    });
  };
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  document.querySelectorAll(".section").forEach((s) => io.observe(s));
  setActive(M.sections[0].id);

  // ---- search: hide non-matching dishes, groups and sections
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  $("search").addEventListener("input", (e) => {
    const q = norm(e.target.value.trim());
    let any = false;
    document.querySelectorAll(".section").forEach((sec) => {
      let secHit = false;
      sec.querySelectorAll(".dish").forEach((d) => {
        const hit = !q || norm(d.dataset.search).includes(q);
        d.hidden = !hit;
        if (hit) secHit = true;
      });
      sec.querySelectorAll(".group").forEach((g) => {
        g.hidden = !!q && !g.querySelector(".dish:not([hidden])");
      });
      sec.hidden = !secHit;
      if (secHit) any = true;
    });
    $("empty").hidden = any;
  });

  // ---- "Voir sur ma table": opens the phone's camera straight away
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button.ar-btn");
    if (b) AR.open(b.dataset.model, b.dataset.name);
  });
})();
