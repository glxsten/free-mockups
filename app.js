(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const view = $("#view");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const nf = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const size = b => b >= 1e9 ? nf.format(b / 1e9) + " GB" : b >= 1e6 ? nf.format(b / 1e6) + " MB" : nf.format(b / 1e3) + " KB";
  const href = p => p.split("/").map(encodeURIComponent).join("/");
  const pad = n => String(n).padStart(2, "0");
  const ARROW_L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ARROW_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-5-5m5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const RESOURCES = [
    ["Fonts", "400+ typefaces for streetwear", "19IlqYx19lMQB0WyTZzmCVmErpfwOMb_h"],
    ["Photoshop Assets", "Textures, overlays, actions", "1hJHjNHUiiqmoXiY5bnIR-shnin9eHn7j"],
    ["Illustrator Assets", "Vectors & shapes", "1ImTZLfqWkmWBryw3XmA4XoPKXo4bdXeA"],
  ];

  let DATA = null, CATS = {}, TOTAL = 0, io = null, current = "";

  // ── helpers ──
  const imgTag = (src, alt, eager) =>
    `<img src="${esc(src)}" alt="${esc(alt)}" width="800" height="800" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;

  function product(cat, item, i, d) {
    const big = item.ext_link;
    return `<a class="prod rv" style="--d:${d}ms" href="#/c/${cat.slug}/${i}" aria-label="${esc(item.t)}, ${item.x.toUpperCase()}, ${esc(size(item.s))}">
      <div class="prod-img">${item.img ? imgTag(item.img, item.t) : ""}
        ${item.x === "psd" ? '<span class="prod-tag">PSD Template</span>' : ""}
        <span class="prod-quick pill pill-cream" aria-hidden="true">Quick View</span>
      </div>
      <div class="prod-fmt" aria-hidden="true"><span class="chip">${item.x}</span><span class="chip tnum">${esc(size(item.s))}</span>${big ? '<span class="chip">Drive</span>' : ""}</div>
      <span class="prod-name">“${esc(item.t)}” ${esc(singular(cat))}</span>
      <span class="prod-price tnum"><b>Free</b>${esc(item.f)}</span>
    </a>`;
  }
  const singular = c => ({ hoodies: "Hoodie", "zip-ups": "Zip-Up", "washed-hoodies": "Hoodie", tees: "Tee", pants: "", shorts: "Shorts", accessories: "", vectors: "Flat" }[c.slug] || "");

  function cover(cat) {
    const pngs = cat.items.filter(i => i.img && i.x === "png");
    const pref = [/^(ash )?gr[ae]y( front)?$/i, /heather|cream|light|white/i, /gr[ae]y/i, /blue|red|green|brown/i];
    for (const re of pref) { const hit = pngs.find(i => re.test(i.t) && !/back/i.test(i.t)); if (hit) return hit; }
    return pngs[0] || cat.items[0];
  }

  // ── views ──
  function home() {
    const covers = DATA.cats.slice(0, 6).map(cover);
    const floats = [
      ["6%", "14%", "-9deg", 200], ["78%", "8%", "8deg", 320], ["2%", "62%", "6deg", 440],
      ["82%", "58%", "-7deg", 560], ["42%", "-6%", "3deg", 680],
    ];
    const stats = [[TOTAL, "Files"], [DATA.cats.length, "Categories"], ["$0", "Forever"]];
    view.innerHTML = `
      <section class="hero" aria-labelledby="heroTitle">
        ${floats.map(([l, t, r, d], k) => covers[k] && covers[k].img ? `<div class="float" style="left:${l};top:${t};--r:${r};--d:${d}ms" aria-hidden="true">${imgTag(covers[k].img, "", true)}</div>` : "").join("")}
        <div>
          <h1 id="heroTitle" class="rv">The Mockup<br><em>Archive</em></h1>
          <p class="rv" style="--d:120ms">Blank hoodies, tees, sweats, shorts, denim & vector flats. Every file is free, no sign-up, no email.</p>
          <div class="hero-cta rv" style="--d:220ms">
            <a class="pill pill-cream" href="#shop">[ Shop All ]</a>
            <a class="pill" href="#/c/hoodies">Hoodies</a>
            <a class="pill" href="#/c/tees">Tees</a>
          </div>
          <div class="hero-stats rv" style="--d:320ms">${stats.map(([n, l]) => `<div><b>${esc(n)}</b>${esc(l)}</div>`).join("")}</div>
        </div>
      </section>
      ${catnav()}
      <div class="wrap">
        <section class="sec" id="shop" aria-labelledby="catsTitle">
          <div class="sec-head"><h2 class="sec-title rv" id="catsTitle"><span class="num">00</span>Shop by Category</h2></div>
          <div class="cats">${DATA.cats.map((c, k) => {
            const cv = cover(c);
            return `<a class="cat rv" style="--d:${k * 50}ms" href="#/c/${c.slug}">${cv && cv.img ? imgTag(cv.img, "") : ""}<span class="cat-label"><b>${esc(c.title)}</b><span class="tnum">${c.items.length}</span></span></a>`;
          }).join("")}</div>
        </section>
        ${DATA.cats.map((c, k) => `
          <section class="sec" id="sec-${c.slug}" aria-labelledby="t-${c.slug}">
            <div class="sec-head">
              <h2 class="sec-title rv" id="t-${c.slug}"><span class="num">${pad(k + 1)}</span>${esc(c.title)}</h2>
              <div class="sec-tools">
                <a class="viewall" href="#/c/${c.slug}">View All <span class="tnum">(${c.items.length})</span></a>
                <button class="arrow" type="button" data-dir="-1" aria-label="Scroll ${esc(c.title)} left">${ARROW_L}</button>
                <button class="arrow" type="button" data-dir="1" aria-label="Scroll ${esc(c.title)} right">${ARROW_R}</button>
              </div>
            </div>
            <div class="row" role="list">${c.items.slice(0, 12).map((it, i) => `<div role="listitem">${product(c, it, i, Math.min(i, 5) * 60)}</div>`).join("")}</div>
          </section>`).join("")}
        <section class="sec" id="resources" aria-labelledby="resTitle">
          <div class="sec-head"><h2 class="sec-title rv" id="resTitle"><span class="num">${pad(DATA.cats.length + 1)}</span>Design Resources</h2></div>
          <div class="res">${RESOURCES.map(([n, s, id], k) => `<a class="rv" style="--d:${k * 60}ms" href="https://drive.google.com/drive/folders/${id}" target="_blank" rel="noopener noreferrer"><span>${esc(n)}<small>${esc(s)} · Google Drive</small></span>${ARROW_R}</a>`).join("")}</div>
        </section>
      </div>`;
    document.title = "Mockup Archive — Free Clothing Mockups";
    bindRows();
  }

  function catnav(active) {
    return `<nav class="catnav" aria-label="Categories"><div class="catnav-in">
      <a class="pill" href="#/" ${!active ? 'aria-current="page"' : ""}>All</a>
      ${DATA.cats.map(c => `<a class="pill" href="#/c/${c.slug}" ${active === c.slug ? 'aria-current="page"' : ""}>${esc(c.title)}</a>`).join("")}
    </div></nav>`;
  }

  function category(slug, params) {
    const c = CATS[slug];
    if (!c) return home();
    const fmts = [...new Set(c.items.map(i => i.x))];
    const folders = [...new Set(c.items.map(i => i.f))];
    const fmt = fmts.includes(params.get("fmt")) ? params.get("fmt") : "";
    const fol = folders.includes(params.get("f")) ? params.get("f") : "";
    const list = c.items.map((it, i) => [it, i]).filter(([it]) => (!fmt || it.x === fmt) && (!fol || it.f === fol));
    const q = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); const s = p.toString(); return `#/c/${slug}${s ? "?" + s : ""}`; };
    view.innerHTML = `
      ${catnav(slug)}
      <div class="wrap">
        <div class="page-head">
          <div><a class="crumb" href="#/">← All Mockups</a>
          <h1 class="rv">${esc(c.title)}<small class="tnum">(${c.items.length})</small></h1></div>
        </div>
        <div class="filters" role="group" aria-label="Filter ${esc(c.title)}">
          ${fmts.length > 1 ? `<a class="pill" href="${q("fmt", "")}" ${!fmt ? 'aria-current="page"' : ""}>All Formats</a>${fmts.map(x => `<a class="pill" href="${q("fmt", x)}" ${fmt === x ? 'aria-current="page"' : ""}>${x.toUpperCase()}</a>`).join("")}` : ""}
          ${folders.length > 1 ? `<a class="pill" href="${q("f", "")}" ${!fol ? 'aria-current="page"' : ""}>All Styles</a>${folders.map(f => `<a class="pill" href="${q("f", f)}" ${fol === f ? 'aria-current="page"' : ""}>${esc(f)}</a>`).join("")}` : ""}
        </div>
        ${list.length ? `<div class="grid">${list.map(([it, i], k) => product(c, it, i, Math.min(k % 4, 3) * 50)).join("")}</div>`
          : `<p class="empty">No files match these filters. <a href="#/c/${slug}">Clear Filters</a></p>`}
      </div>`;
    document.title = `${c.title} — Mockup Archive`;
  }

  // ── quick view ──
  const dlg = $("#quick");
  let closeTo = "#/";
  function quick(slug, i) {
    const c = CATS[slug], it = c && c.items[i];
    if (!it) return;
    $("#qImg").src = it.img || "";
    $("#qImg").alt = `${it.t} ${c.title} mockup preview`;
    $("#qCat").textContent = `${c.title} · ${it.f}`;
    $("#qTitle").textContent = `“${it.t}”`;
    $("#qMeta").innerHTML = `<span class="chip">${esc(it.x)}</span><span class="chip tnum">${esc(size(it.s))}</span>${it.x === "psd" ? '<span class="chip">Smart Object</span>' : '<span class="chip">Hi-Res</span>'}`;
    const a = $("#qDl");
    if (it.ext_link) {
      a.href = it.dl; a.target = "_blank"; a.rel = "noopener noreferrer"; a.removeAttribute("download");
      a.innerHTML = `Download on Drive ${ARROW_R}`;
      $("#qNote").textContent = `Large file (${size(it.s)}), hosted on Google Drive.`;
    } else {
      a.href = href(it.dl); a.removeAttribute("target"); a.setAttribute("download", it.dl.split("/").pop());
      a.innerHTML = `${DL} Download ${it.x.toUpperCase()}`;
      $("#qNote").textContent = it.x === "psd" ? "Open in Photoshop, double-click the smart object, drop your design in." : "Transparent PNG, ready for Photoshop, Canva or Figma.";
    }
    if (!dlg.open) dlg.showModal();
    document.title = `${it.t} — ${c.title} — Mockup Archive`;
  }
  dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
  dlg.addEventListener("close", () => {
    if (/\/\d+$/.test(location.hash)) { history.replaceState(null, "", closeTo); current = closeTo; }
  });

  // ── rows / reveal / images ──
  function bindRows() {
    view.querySelectorAll(".sec").forEach(sec => {
      const row = sec.querySelector(".row"); if (!row) return;
      const [l, r] = sec.querySelectorAll(".arrow");
      let raf = 0;
      const upd = () => { raf = 0; l.disabled = row.scrollLeft < 4; r.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4; };
      row.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
      [l, r].forEach(b => b.addEventListener("click", () => row.scrollBy({ left: +b.dataset.dir * row.clientWidth * 0.85, behavior: reduce.matches ? "auto" : "smooth" })));
      upd();
    });
  }
  function reveal() {
    const els = view.querySelectorAll(".rv:not(.in)");
    if (reduce.matches || !("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
    io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    els.forEach(e => io.observe(e));
  }
  document.addEventListener("load", e => { if (e.target.tagName === "IMG") e.target.classList.add("ld"); }, true);
  const markLoaded = () => view.querySelectorAll("img").forEach(i => { if (i.complete && i.naturalWidth) i.classList.add("ld"); });

  // ── router ──
  function route() {
    const h = location.hash;
    if (h && !h.startsWith("#/")) {               // plain anchors (#shop, #resources, #main)
      if (!view.firstChild || current !== "#/") { render("#/"); }
      requestAnimationFrame(() => { const t = document.getElementById(h.slice(1)); if (t) t.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth" }); });
      return;
    }
    const [path, qs] = (h || "#/").split("?");
    const m = path.match(/^#\/c\/([\w-]+)(?:\/(\d+))?$/);
    const base = m ? `#/c/${m[1]}${qs ? "?" + qs : ""}` : "#/";
    const isItem = m && m[2] != null;
    if (isItem && current) { closeTo = current; quick(m[1], +m[2]); return; }   // keep current page underneath
    if (base !== current) render(base, m, qs);
    if (isItem) { closeTo = base; quick(m[1], +m[2]); } else if (dlg.open) dlg.close();
  }
  function render(base, m, qs) {
    const go = () => {
      if (m) category(m[1], new URLSearchParams(qs || "")); else home();
      current = base; markLoaded(); reveal();
    };
    const first = !current;
    const samePage = current.split("?")[0] === base.split("?")[0];
    if (document.startViewTransition && !reduce.matches && !first) document.startViewTransition(go); else go();
    if (!first && !samePage) window.scrollTo({ top: 0, behavior: "auto" });
  }

  fetch("data.json").then(r => r.json()).then(d => {
    DATA = d; d.cats.forEach(c => CATS[c.slug] = c);
    TOTAL = d.cats.reduce((n, c) => n + c.items.length, 0);
    $("#totalCount").textContent = `( ${TOTAL} )`;
    route();
    addEventListener("hashchange", route);
  }).catch(() => { view.innerHTML = '<p class="empty">Couldn’t load the catalog. Refresh to try again.</p>'; });
})();
