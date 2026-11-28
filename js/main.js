{
  const S = window.SITE;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // المحتوى
  $("name").textContent = S.name;
  $("role").textContent = S.role;
  $("intro").textContent = S.intro;
  $("about").innerHTML = S.about.map(p => `<p style="margin:0 0 12px;color:var(--soft)">${esc(p)}</p>`).join("");
  $("tags").innerHTML = S.tags.map(t => `<span>${esc(t)}</span>`).join("");
  $("tl").innerHTML = S.timeline.map(t => `<li><b>${esc(t.title)}</b><small>${esc(t.note)}</small></li>`).join("");
  $("shelf").innerHTML = S.works.map(w => `<a class="book" href="#pin" style="background:${esc(w.color)};height:${+w.h || 250}px">${esc(w.title)}</a>`).join("");
  const icons = { video: "ti-player-play", blog: "ti-article", info: "ti-chart-infographic", book: "ti-book", site: "ti-world" };
  $("plates").innerHTML = S.resources.map(r => `<div class="plate"><i class="ti ${icons[r.type] || "ti-link"}" aria-hidden="true"></i><b>${esc(r.title)}</b><small>${esc(r.note)}</small></div>`).join("");
  $("email").textContent = S.contact.email;
  $("email").href = "mailto:" + S.contact.email;
  $("city").textContent = S.contact.city;
  const C = S.contact;
  if (C.whatsapp) { $("wa").textContent = "+" + C.whatsapp; $("wa").href = "https://wa.me/" + C.whatsapp; $("waRow").classList.remove("hide"); }
  const soc = [["linkedin", "ti-brand-linkedin", "لينكدإن"], ["x", "ti-brand-x", "إكس"], ["tiktok", "ti-brand-tiktok", "تيك توك"]].filter(k => C[k[0]]);
  if (soc.length) {
    $("social").innerHTML = soc.map(k => `<a href="${esc(C[k[0]])}" target="_blank" rel="noopener" aria-label="${k[2]}"><i class="ti ${k[1]}" aria-hidden="true"></i></a>`).join("");
    $("socRow").classList.remove("hide");
  }

  // الوضع الليلي
  const root = document.documentElement, mode = $("mode");
  const paint = () => { mode.innerHTML = `<i class="ti ${root.dataset.theme === "dark" ? "ti-sun" : "ti-moon"}" aria-hidden="true"></i>`; };
  mode.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    paint();
  });
  paint();
  $("yr").textContent = new Date().getFullYear();

  // تمرير ناعم
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.09 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  // الحركة المميزة: بطاقة ثابتة تتبدل فصولها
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
      if (prev) gsap.to(prev, { autoAlpha: 0, y: -16, duration: 0.35, ease: "power2.in" });
      gsap.fromTo(next, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.6, delay: prev ? 0.2 : 0, ease: "power3.out" });
      gsap.fromTo(next.querySelectorAll(".book, .plate, .tl li, .tags span"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, delay: 0.3, ease: "power2.out" });
    } else {
      faces.forEach(f => { f.style.visibility = f === next ? "visible" : "hidden"; f.style.opacity = f === next ? 1 : 0; });
    }
  };
  const onScroll = () => {
    const r = pin.getBoundingClientRect();
    const total = pin.offsetHeight - innerHeight;
    const p = Math.min(Math.max(-r.top / total, 0), 0.999);
    show(Math.floor(p * faces.length));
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
    if (a.dataset.go) { e.preventDefault(); goTo(+a.dataset.go); return; }
    if (t === "#pin" && !a.classList.contains("book")) { e.preventDefault(); goTo(0); return; }
    if (a.classList.contains("book")) { e.preventDefault(); return; }
    if (lenis && t.length > 1) { e.preventDefault(); lenis.scrollTo(t === "#top" ? 0 : t, { duration: 1.4 }); }
  }));

  show(0);
  onScroll();
}
