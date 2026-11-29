{
  const S = window.SITE;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const img = n => `assets/work/${n}.webp`;

  // ===== التعريف =====
  $("name").textContent = S.name;
  $("role").textContent = S.role;
  $("intro").textContent = S.intro;
  $("interests").innerHTML = S.interests.map(t => `<span>${esc(t)}</span>`).join("");
  $("about").innerHTML = S.about.map(p => `<p style="margin:0 0 12px;color:var(--soft)">${esc(p)}</p>`).join("");
  $("tags").innerHTML = S.tags.map(t => `<span>${esc(t)}</span>`).join("");
  $("tl").innerHTML = S.timeline.map(t => `<li><b>${esc(t.title)}</b><small>${esc(t.note)}</small></li>`).join("");
  $("shelf").innerHTML = S.works.map(w => `<span class="book" tabindex="0" style="background:${esc(w.color)};height:${+w.h || 250}px">${esc(w.title)}</span>`).join("");
  const icons = { video: "ti-player-play", blog: "ti-article", report: "ti-file-analytics", info: "ti-chart-infographic", book: "ti-book", site: "ti-world" };
  $("plates").innerHTML = S.resources.map(r => `<a class="plate" href="${esc(r.url)}" target="_blank" rel="noopener"><i class="ti ${icons[r.type] || "ti-link"}" aria-hidden="true"></i><b>${esc(r.title)}</b><small>${esc(r.note)}</small></a>`).join("");

  // ===== البحث =====
  const P = S.paper;
  $("pTitle").textContent = P.title;
  $("pEn").textContent = P.en;
  $("pVenue").textContent = P.venue;
  $("pMeta").textContent = P.meta;
  $("pThesis").textContent = P.thesis;
  $("pFigs").innerHTML = P.figures.map(f => `<div><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join("");
  $("pAxes").innerHTML = P.axes.map(a => `<div class="axis"><b>${esc(a[0])}</b><p>${esc(a[1])}</p></div>`).join("");
  $("pRoute").innerHTML = P.route.map(r => `<li><b>${esc(r[0])}</b><span>${esc(r[1])}</span></li>`).join("");
  $("pSlides").innerHTML = P.slides.map(s => `<button class="thumb" data-zoom="${esc(s[0])}" data-cap="${esc(s[1])}" aria-label="تكبير: ${esc(s[1])}"><img src="${img(s[0])}" alt="${esc(s[1])}" loading="lazy"></button>`).join("");

  // ===== العروض =====
  $("talkList").innerHTML = S.talks.map(t => `
    <article class="talk">
      <div><h3>${esc(t.title)}</h3><p class="note2">${esc(t.note)}</p><q>${esc(t.line)}</q></div>
      <div class="stagebox">
        <div class="slides" data-talk="${esc(t.id)}">${t.slides.map((s, i) => `
          <figure class="slide"><button data-zoom="${esc(s[0])}" data-cap="${esc(s[1])}" aria-label="تكبير الشريحة ${i + 1}"><img src="${img(s[0])}" alt="${esc(s[1])}" loading="lazy"></button><figcaption>${esc(s[1])}</figcaption></figure>`).join("")}
        </div>
        <div class="ctrl"><button data-dir="-1" aria-label="الشريحة السابقة"><i class="ti ti-arrow-right" aria-hidden="true"></i></button><button data-dir="1" aria-label="الشريحة التالية"><i class="ti ti-arrow-left" aria-hidden="true"></i></button><span>1 / ${t.slides.length}</span></div>
      </div>
    </article>`).join("");
  document.querySelectorAll(".stagebox").forEach(box => {
    const track = box.querySelector(".slides"), count = box.querySelector(".ctrl span"), n = track.children.length;
    const idx = () => Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
    const go = i => track.children[Math.max(0, Math.min(n - 1, i))].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
    box.querySelectorAll(".ctrl button").forEach(b => b.addEventListener("click", () => go(idx() + +b.dataset.dir)));
    track.addEventListener("scroll", () => { count.textContent = `${idx() + 1} / ${n}`; }, { passive: true });
    track.tabIndex = 0;
    track.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { e.preventDefault(); go(idx() + 1); } if (e.key === "ArrowRight") { e.preventDefault(); go(idx() - 1); } });
  });

  // ===== الشهادات والشعارات =====
  $("certList").innerHTML = S.certificates.map(c => `
    <div class="cert"><button class="frame" data-zoom="${esc(c.img)}" data-cap="${esc(c.title)}" aria-label="تكبير الشهادة"><img src="${img(c.img)}" alt="${esc(c.title)}" loading="lazy"></button>
    <div><h3>${esc(c.title)}</h3><p>${esc(c.by)}</p><p>${esc(c.note)}</p></div></div>`).join("");
  $("logos").innerHTML = S.logos.map(l => `<div class="logo-tile"><img src="assets/logos/${esc(l.img)}" alt="${esc(l.name)}" loading="lazy">${l.wide ? "" : `<span>${esc(l.name)}</span>`}</div>`).join("");

  // ===== التواصل =====
  const C = S.contact;
  $("email").textContent = C.email;
  $("email").href = "mailto:" + C.email;
  $("city").textContent = C.city;
  if (C.whatsapp) { $("wa").textContent = "+" + C.whatsapp; $("wa").href = "https://wa.me/" + C.whatsapp; $("waRow").classList.remove("hide"); }
  const soc = [["linkedin", "ti-brand-linkedin", "لينكدإن"], ["x", "ti-brand-x", "إكس"], ["tiktok", "ti-brand-tiktok", "تيك توك"]].filter(k => C[k[0]]);
  if (soc.length) {
    $("social").innerHTML = soc.map(k => `<a href="${esc(C[k[0]])}" target="_blank" rel="noopener" aria-label="${k[2]}"><i class="ti ${k[1]}" aria-hidden="true"></i></a>`).join("");
    $("socRow").classList.remove("hide");
  }
  $("yr").textContent = new Date().getFullYear();

  // ===== الوضع الليلي =====
  const root = document.documentElement, mode = $("mode");
  const paint = () => { mode.innerHTML = `<i class="ti ${root.dataset.theme === "dark" ? "ti-sun" : "ti-moon"}" aria-hidden="true"></i>`; };
  mode.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    paint();
  });
  paint();

  // ===== القارئ =====
  const reader = $("reader"), pages = $("rPages");
  const pageHTML = (pg) => {
    let h = `<span class="k">${esc(pg.k)}</span><h4>${esc(pg.h)}</h4>`;
    if (pg.p) h += pg.p.map(x => `<p>${esc(x)}</p>`).join("");
    if (pg.l) h += `<ul>${pg.l.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    if (pg.t) h += `<div class="tbl"><table><thead><tr>${pg.t[0].map(x => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${pg.t.slice(1).map(r => `<tr>${r.map((x, i) => i === 0 ? `<th>${esc(x)}</th>` : `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    if (pg.f) h += `<div class="rf">${pg.f.map(f => `<div><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join("")}</div>`;
    return h;
  };
  const rIdx = () => Math.round(Math.abs(pages.scrollLeft) / pages.clientWidth);
  const rUpd = () => {
    const i = rIdx(), n = pages.children.length;
    $("rCount").textContent = `${i + 1} / ${n}`;
    $("rPrev").disabled = i === 0; $("rNext").disabled = i === n - 1;
  };
  const rGo = i => { const n = pages.children.length; pages.children[Math.max(0, Math.min(n - 1, i))].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" }); };
  const openReader = key => {
    const R = S.readers[key]; if (!R) return;
    $("rLabel").textContent = R.label; $("rTitle").textContent = R.title;
    pages.innerHTML = `<section class="r-page"><div class="cov"><span class="k">${esc(R.label)}</span><h4>${esc(R.title)}</h4><p style="color:var(--soft)">${esc(R.sub)}</p><p style="color:var(--soft);font-size:15px">اسحبي أو استخدمي الأسهم للتنقل بين الصفحات.</p></div></section>` +
      R.pages.map(pg => `<section class="r-page">${pageHTML(pg)}</section>`).join("");
    pages.scrollLeft = 0;
    reader.showModal(); lenis && lenis.stop(); rUpd();
  };
  pages.addEventListener("scroll", rUpd, { passive: true });
  $("rPrev").addEventListener("click", () => rGo(rIdx() - 1));
  $("rNext").addEventListener("click", () => rGo(rIdx() + 1));
  reader.addEventListener("keydown", e => { if (e.key === "ArrowLeft") rGo(rIdx() + 1); if (e.key === "ArrowRight") rGo(rIdx() - 1); });
  $("rClose").addEventListener("click", () => reader.close());
  document.querySelectorAll("[data-reader]").forEach(b => b.addEventListener("click", () => openReader(b.dataset.reader)));

  // ===== تكبير الصور =====
  const lb = $("lightbox");
  document.addEventListener("click", e => {
    const z = e.target.closest("[data-zoom]"); if (!z) return;
    $("lbImg").src = img(z.dataset.zoom); $("lbImg").alt = z.dataset.cap; $("lbCap").textContent = z.dataset.cap;
    lb.showModal(); lenis && lenis.stop();
  });
  $("lbClose").addEventListener("click", () => lb.close());
  [reader, lb].forEach(d => {
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    d.addEventListener("close", () => { lenis && lenis.start(); });
  });

  // ===== تمرير ناعم =====
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.09 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  // ===== الحركة المميزة: بطاقة ثابتة تتبدل فصولها =====
  const faces = [...document.querySelectorAll(".face")];
  const btns = [...document.querySelectorAll(".steps button")];
  const pin = $("pin");
  const hasG = !!window.gsap && !reduce;
  let cur = -1;
  const show = (i) => {
    if (i === cur) return;
    const prev = faces[cur];
    cur = i;
    document.body.dataset.s = i;
    btns.forEach((b, k) => b.setAttribute("aria-current", k === i));
    const next = faces[i];
    if (hasG) {
      // أوقف أي حركة سابقة وأخفِ كل الفصول ما عدا الحالي، حتى لا تتراكب مع التمرير السريع
      faces.forEach(f => { gsap.killTweensOf(f); gsap.killTweensOf(f.querySelectorAll("*")); if (f !== next && f !== prev) gsap.set(f, { autoAlpha: 0, y: 0 }); });
      if (prev) gsap.to(prev, { autoAlpha: 0, y: -16, duration: 0.25, ease: "power2.in" });
      gsap.fromTo(next, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.5, delay: prev ? 0.15 : 0, ease: "power3.out" });
      gsap.fromTo(next.querySelectorAll(".book, .plate, .tl li, .tags span"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, delay: 0.3, ease: "power2.out" });
    } else {
      faces.forEach(f => { f.style.visibility = f === next ? "visible" : "hidden"; f.style.opacity = f === next ? 1 : 0; });
    }
  };
  const onScroll = () => {
    const r = pin.getBoundingClientRect();
    if (r.bottom < 0) { document.body.dataset.s = 0; return; }
    const total = pin.offsetHeight - innerHeight;
    const p = Math.min(Math.max(-r.top / total, 0), 0.999);
    const i = Math.floor(p * faces.length);
    show(i);
    document.body.dataset.s = i;
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);

  const goTo = (i) => {
    const total = pin.offsetHeight - innerHeight;
    const y = pin.offsetTop + total * (i + 0.5) / faces.length;
    lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };
  btns.forEach(b => b.addEventListener("click", () => goTo(+b.dataset.i)));
  document.querySelectorAll("a[href^='#']").forEach(a => a.addEventListener("click", e => {
    const t = a.getAttribute("href");
    if (t === "#pin") { e.preventDefault(); goTo(0); return; }
    if (lenis && t.length > 1) { e.preventDefault(); lenis.scrollTo(t === "#top" ? 0 : t, { duration: 1.4, offset: -72 }); }
  }));

  show(0);
  onScroll();
}
