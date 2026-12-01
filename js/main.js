{
  const root = document.documentElement;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const img = n => `assets/work/${n}.webp`;
  const C = window.SITE_AR.contact; // بيانات التواصل مشتركة بين اللغتين
  let S, U, lang;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;
  let cur = -1;
  let resTab = 0;
  let answers = [null, null, null, null];

  // ===== قائمة المراجعة التفاعلية =====
  const drawCheck = () => {
    const T = S.translation, box = $("trRes");
    document.querySelectorAll("#trChecks [data-q]").forEach(b => b.setAttribute("aria-pressed", answers[+b.dataset.q] === +b.dataset.v));
    box.className = "check-res";
    if (answers.includes(null)) { box.textContent = T.resWait; return; }
    const bad = answers.map((a, i) => a === 0 ? T.checks[i][0] : null).filter(Boolean);
    if (!bad.length) { box.classList.add("ok"); box.textContent = T.resOk; }
    else { box.classList.add("no"); box.textContent = T.resNo + bad.join(lang === "en" ? ", " : "، ") + (lang === "en" ? "." : "."); }
  };
  $("trChecks").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (!b) return; answers[+b.dataset.q] = +b.dataset.v; drawCheck(); });
  $("deckFull").addEventListener("click", () => {
    const el = $("deckBox");
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) { try { const r = req.call(el); if (r && r.catch) r.catch(() => window.open(S.translation.deck, "_blank")); } catch (e) { window.open(S.translation.deck, "_blank"); } }
    else window.open(S.translation.deck, "_blank");
  });

  const learnedBox = (txt) => `<b>${esc(U.learned)}</b><span>${esc(txt)}</span>`;

  // ===== المصادر: تبويبات =====
  const drawRes = () => {
    const g = S.resources[resTab];
    $("resList").innerHTML = g.items.map(r => `<a class="res" href="${esc(r.u)}" target="_blank" rel="noopener"><span class="res-s">${esc(r.s)}</span><b>${esc(r.t)}</b><p>${esc(r.w)}</p><i class="ti ti-external-link" aria-hidden="true"></i></a>`).join("");
    document.querySelectorAll("#resTabs button").forEach((b, i) => b.setAttribute("aria-selected", i === resTab));
  };
  $("resTabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (!b) return; resTab = +b.dataset.tab; drawRes(); });

  // ===== شرائح العروض =====
  const bindSliders = () => document.querySelectorAll(".stagebox").forEach(box => {
    const track = box.querySelector(".slides"), count = box.querySelector(".ctrl span"), n = track.children.length;
    const idx = () => Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
    const go = i => track.children[Math.max(0, Math.min(n - 1, i))].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
    box.querySelectorAll(".ctrl button").forEach(b => b.addEventListener("click", () => go(idx() + +b.dataset.dir)));
    track.addEventListener("scroll", () => { count.textContent = `${idx() + 1} / ${n}`; }, { passive: true });
    track.addEventListener("keydown", e => {
      const fwd = root.dir === "rtl" ? "ArrowLeft" : "ArrowRight", back = root.dir === "rtl" ? "ArrowRight" : "ArrowLeft";
      if (e.key === fwd) { e.preventDefault(); go(idx() + 1); } if (e.key === back) { e.preventDefault(); go(idx() - 1); }
    });
  });

  // ===== الحركة المميزة: بطاقة ثابتة تتبدل فصولها =====
  const faces = [...document.querySelectorAll(".face")];
  const pin = $("pin");
  const hasG = () => !!window.gsap && !reduce;
  const show = (i) => {
    if (i === cur) return;
    const prev = faces[cur];
    cur = i;
    document.querySelectorAll(".steps button").forEach((b, k) => b.setAttribute("aria-current", k === i));
    const next = faces[i];
    if (hasG()) {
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
    if (r.bottom < 0 || r.top > innerHeight) { document.body.dataset.s = 0; if (cur === -1) show(0); return; }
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
  const bindSteps = () => document.querySelectorAll(".steps button").forEach(b => b.addEventListener("click", () => goTo(+b.dataset.i)));
  const bindAnchors = () => document.querySelectorAll("a[href^='#']").forEach(a => {
    if (a.dataset.bound) return; a.dataset.bound = 1;
    a.addEventListener("click", e => {
      const t = a.getAttribute("href");
      if (t === "#pin") { e.preventDefault(); goTo(0); return; }
      if (lenis && t.length > 1) { e.preventDefault(); lenis.scrollTo(t === "#top" ? 0 : t, { duration: 1.4, offset: -72 }); }
    });
  });

  // ===== رسم كل المحتوى حسب اللغة =====
  const render = () => {
    S = lang === "en" ? window.SITE_EN : window.SITE_AR; U = S.ui;
    root.lang = lang; root.dir = lang === "en" ? "ltr" : "rtl";
    document.title = lang === "en" ? `${S.name} | Academic Portfolio` : `${S.name} | ملف الإنجاز`;
    document.querySelectorAll("[data-t]").forEach(el => { el.textContent = U[el.dataset.t] ?? ""; });
    document.querySelectorAll("[data-step]").forEach(el => { el.textContent = U.steps[+el.dataset.step]; });

    $("logo").textContent = S.name; $("fName").textContent = S.name;
    $("navLinks").innerHTML = U.nav.map(n => `<a href="${n[0]}">${esc(n[1])}</a>`).join("");
    $("lang").textContent = U.lang; $("lang").setAttribute("aria-label", U.langLabel); $("lang").title = U.langLabel;
    $("mode").setAttribute("aria-label", U.mode);

    // التعريف
    $("name").textContent = S.name; $("role").textContent = S.role;
    $("interests").innerHTML = S.interests.map(t => `<span>${esc(t)}</span>`).join("");
    if (C.cv) { $("cvBtn").href = C.cv; $("cvBtn").classList.remove("hide"); }

    // الفهرس
    $("toc").innerHTML = S.contents.map((c, i) => `<a class="toc-item" href="${c[0]}" title="${esc(c[3])}"><span class="toc-n">${String(i + 1).padStart(2, "0")}</span><b>${esc(c[2])}</b><span class="toc-dots" aria-hidden="true"></span><i class="ti ti-arrow-narrow-left flip" aria-hidden="true"></i></a>`).join("");

    // البطاقة المتبدلة
    $("steps").innerHTML = U.steps.map((s, i) => `<li><button data-i="${i}">${esc(s)}</button></li>`).join("");
    $("about").innerHTML = S.about.map(p => `<p class="soft">${esc(p)}</p>`).join("");
    $("tags").innerHTML = S.tags.map(t => `<span>${esc(t)}</span>`).join("");
    $("tl").innerHTML = S.timeline.map(t => `<li><b>${esc(t.title)}</b><small>${esc(t.note)}</small></li>`).join("");
    $("shelf").innerHTML = S.works.map((w, i) => {
      const tag = w.url ? "a" : "div", href = w.url ? ` href="${esc(w.url)}" target="_blank" rel="noopener"` : "";
      return `<${tag} class="book"${href}><span class="num">${String(i + 1).padStart(2, "0")}</span><span class="pt"><b>${esc(w.title)}</b><small>${esc(w.desc)}</small></span><span class="st">${esc(w.status)}${w.url ? ' <i class="ti ti-arrow-up-left" aria-hidden="true"></i>' : ""}</span></${tag}>`;
    }).join("");
    const icons = { video: "ti-player-play", blog: "ti-article", report: "ti-file-analytics" };
    $("plates").innerHTML = S.featured.map(r => `<a class="plate" href="${esc(r.url)}" target="_blank" rel="noopener"><i class="ti ${icons[r.type] || "ti-link"}" aria-hidden="true"></i><b>${esc(r.title)}</b><small>${esc(r.note)}</small></a>`).join("");

    // المستجدات
    $("newsList").innerHTML = S.news.map(n => `<li><time>${esc(n.date)}</time><div><b>${n.link ? `<a href="${esc(n.link)}">${esc(n.title)}</a>` : esc(n.title)}</b><p>${esc(n.note)}</p></div></li>`).join("");

    // المسيرة المهنية
    const K = S.career;
    $("cKicker").textContent = K.kicker; $("cTitle").textContent = K.title; $("cLead").textContent = K.lead;
    $("cExpH").textContent = K.expH; $("cAchH").textContent = K.achH; $("cCoursesH").textContent = K.coursesH; $("cCoursesLead").textContent = K.coursesLead;
    $("cExp").innerHTML = K.exp.map(e => `<li><span class="yr">${esc(e.y)}</span><div><b>${esc(e.t)}</b><small>${esc(e.o)}</small><ul>${e.d.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></li>`).join("");
    const certBtn = (c, t) => c ? `<button class="cert-btn" data-src="assets/certs/${esc(c)}.webp" data-cap="${esc(t)}" aria-label="${esc(U.cert)}: ${esc(t)}" title="${esc(U.cert)}"><i class="ti ti-certificate" aria-hidden="true"></i></button>` : "";
    $("cAch").innerHTML = K.ach.map(a => `<li><i class="ti ti-award" aria-hidden="true"></i><div><b>${esc(a.t)}</b><small>${esc(a.o)}${a.y ? ` · ${esc(a.y)}` : ""}</small></div>${certBtn(a.cert, a.t)}</li>`).join("");
    $("cCourses").innerHTML = K.courses.map(g => `<div class="cgroup" style="--gc:${esc(g.c)}"><div class="cg-head"><i class="ti ${g.icon}" aria-hidden="true"></i><b>${esc(g.name)}</b><span>${g.items.length}</span></div><ul>${g.items.map(x => `<li><div><span class="ct">${esc(x.t)}</span>${x.m ? `<small>${esc(x.m)}</small>` : ""}</div>${certBtn(x.cert, x.t)}</li>`).join("")}</ul></div>`).join("");

    // البحث
    const P = S.paper;
    $("pTitle").textContent = P.title; $("pEn").textContent = P.en;
    $("pEn").dir = lang === "en" ? "rtl" : "ltr";
    $("pVenue").textContent = P.venue; $("pMeta").textContent = P.meta; $("pThesis").textContent = P.thesis;
    $("pFigs").innerHTML = P.figures.map(f => `<div><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join("");
    $("pAxes").innerHTML = P.axes.map(a => `<div class="axis"><b>${esc(a[0])}</b><p>${esc(a[1])}</p></div>`).join("");
    $("pRoute").innerHTML = P.route.map(r => `<li><b>${esc(r[0])}</b><span>${esc(r[1])}</span></li>`).join("");
    $("pSlides").innerHTML = P.slides.map(s => `<button class="thumb" data-zoom="${esc(s[0])}" data-cap="${esc(s[1])}" aria-label="${esc(U.zoom)}: ${esc(s[1])}"><img src="${img(s[0])}" alt="${esc(s[1])}" loading="lazy"></button>`).join("");
    $("pLearned").innerHTML = learnedBox(P.learned);

    // الأوراق
    $("docs").innerHTML = S.docs.map(d => `
      <div class="doc-wrap"><button class="doc" data-reader="${esc(d.key)}">
        <span class="doc-label">${esc(d.label)}</span><b>${esc(d.title)}</b>
        <span class="doc-note">${esc(d.note)}</span>
        <span class="open">${esc(U.read)} <i class="ti ti-arrow-left flip" aria-hidden="true"></i></span>
      </button><div class="learned sm">${learnedBox(d.learned)}</div></div>`).join("");

    // الترجمة العلمية
    const T = S.translation;
    $("trKicker").textContent = T.kicker; $("trTitle").textContent = T.title; $("trEn").textContent = T.en;
    $("trEn").dir = lang === "en" ? "rtl" : "ltr";
    $("trCite").textContent = T.cite; $("trDoi").textContent = T.doiLabel; $("trDoi").href = T.doi;
    $("trWhyH").textContent = T.whyH; $("trWhy").textContent = T.why; $("trRead").textContent = T.readBtn;
    $("trFigs").innerHTML = T.figs.map(f => `<button class="thumb fig" data-zoom="${esc(f[0])}" data-cap="${esc(f[1])}" aria-label="${esc(U.zoom)}: ${esc(f[1])}"><img src="${img(f[0])}" alt="${esc(f[1])}" loading="lazy"></button>`).join("");
    $("trLevelsH").textContent = T.levelsH;
    $("trLevels").innerHTML = T.levels.map((l, i) => `<div class="level ${l.c}"><span class="lv-n">${i + 1}</span><b>${esc(l.name)}</b><ul>${l.ex.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p>${esc(l.tip)}</p></div>`).join("");
    $("trCheckH").textContent = T.checkH; $("trCheckLead").textContent = T.checkLead;
    $("trChecks").innerHTML = T.checks.map((c, i) => `<li><div><b>${esc(c[0])}</b><span>${esc(c[1])}</span></div><div class="yn" role="group" aria-label="${esc(c[0])}"><button data-q="${i}" data-v="1" aria-pressed="false">${esc(T.yes)}</button><button data-q="${i}" data-v="0" aria-pressed="false">${esc(T.no)}</button></div></li>`).join("");
    answers = [null, null, null, null]; drawCheck();
    $("trFlowH").textContent = T.flowH; $("trFlowLead").textContent = T.flowLead;
    $("trFlow").innerHTML = T.flow.map(f => `<li><b>${esc(f[0])}</b><span>${esc(f[1])}</span><em><i class="ti ti-user-check" aria-hidden="true"></i>${esc(T.human)}</em></li>`).join("");
    $("trQuote").textContent = T.quote;
    $("trDeckH").textContent = T.deckH;
    if ($("trDeck").getAttribute("src") !== T.deck) $("trDeck").src = T.deck;
    $("trDeckNote").textContent = T.deckNote; $("trFull").textContent = T.full; $("trOpenT").textContent = T.openNew; $("trOpen").href = T.deck;
    $("trLearned").innerHTML = learnedBox(T.learned);

    // العروض
    $("talkList").innerHTML = S.talks.map(t => `
      <article class="talk">
        <div><h3>${esc(t.title)}</h3><p class="note2">${esc(t.note)}</p><q>${esc(t.line)}</q><div class="learned sm">${learnedBox(t.learned)}</div></div>
        <div class="stagebox">
          <div class="slides" tabindex="0">${t.slides.map((s, i) => `
            <figure class="slide"><button data-zoom="${esc(s[0])}" data-cap="${esc(s[1])}" aria-label="${esc(U.zoom)} ${i + 1}"><img src="${img(s[0])}" alt="${esc(s[1])}" loading="lazy"></button><figcaption>${esc(s[1])}</figcaption></figure>`).join("")}
          </div>
          <div class="ctrl"><button data-dir="-1" aria-label="${esc(U.prev)}"><i class="ti ti-arrow-right flip" aria-hidden="true"></i></button><button data-dir="1" aria-label="${esc(U.next)}"><i class="ti ti-arrow-left flip" aria-hidden="true"></i></button><span>1 / ${t.slides.length}</span></div>
        </div>
      </article>`).join("");

    // التغطيات
    $("covers").innerHTML = S.covers.map(c => `<button class="cover" data-reader="${esc(c.key)}"><img src="${img(c.img)}" alt="${esc(c.label)}" loading="lazy"><span>${esc(c.label)}</span></button>`).join("");
    $("covLearned").innerHTML = learnedBox(S.covLearned);

    // المصادر
    $("resTabs").innerHTML = S.resources.map((g, i) => `<button role="tab" data-tab="${i}" aria-selected="${i === resTab}"><i class="ti ${g.icon}" aria-hidden="true"></i>${esc(g.name)}<span>${g.items.length}</span></button>`).join("");
    drawRes();

    // المهارات
    $("skillList").innerHTML = S.skills.map(k => `<div class="skill"><i class="ti ${k.icon}" aria-hidden="true"></i><b>${esc(k.name)}</b><p>${esc(k.note)}</p><div class="ev">${k.ev.map(e => `<a href="${esc(e[0])}">${esc(e[1])}</a>`).join("")}</div></div>`).join("");

    // الشهادات والشعارات
    $("certList").innerHTML = S.certificates.map(c => `
      <div class="cert"><button class="frame" data-zoom="${esc(c.img)}" data-cap="${esc(c.title)}" aria-label="${esc(U.zoom)}"><img src="${img(c.img)}" alt="${esc(c.title)}" loading="lazy"></button>
      <div><h3>${esc(c.title)}</h3><p>${esc(c.by)}</p><p>${esc(c.note)}</p></div></div>`).join("");
    $("logos").innerHTML = S.logos.map(l => `<div class="logo-tile"><img src="assets/logos/${esc(l.img)}" alt="${esc(l.name)}" loading="lazy">${l.wide ? "" : `<span>${esc(l.name)}</span>`}</div>`).join("");

    // التواصل
    $("email").textContent = C.email; $("email").href = "mailto:" + C.email;
    $("city").textContent = lang === "en" ? S.cityEn : C.city;
    if (C.whatsapp) { $("wa").textContent = "+" + C.whatsapp; $("wa").href = "https://wa.me/" + C.whatsapp; $("waRow").classList.remove("hide"); }
    if (C.orcid) { $("orcid").textContent = C.orcid; $("orcid").href = "https://orcid.org/" + C.orcid; $("orcidRow").classList.remove("hide"); }
    if (C.personalEmail && !C.mail) C.mail = "mailto:" + C.personalEmail;
    const soc = [["mail", "ti-mail", "Email"], ["linkedin", "ti-brand-linkedin", "LinkedIn"], ["x", "ti-brand-x", "X"], ["tiktok", "ti-brand-tiktok", "TikTok"]].filter(k => C[k[0]]);
    if (soc.length) { $("heroSocial").innerHTML = soc.map(k => `<a href="${esc(C[k[0]])}" target="_blank" rel="noopener" aria-label="${k[2]}" title="${k[2]}"><i class="ti ${k[1]}" aria-hidden="true"></i></a>`).join(""); $("social").innerHTML = soc.map(k => `<a href="${esc(C[k[0]])}" target="_blank" rel="noopener" aria-label="${k[2]}"><i class="ti ${k[1]}" aria-hidden="true"></i></a>`).join(""); $("socRow").classList.remove("hide"); }
    $("yr").textContent = new Date().getFullYear();

    $("rClose").setAttribute("aria-label", U.close); $("lbClose").setAttribute("aria-label", U.close);
    $("rPrev").setAttribute("aria-label", U.prev); $("rNext").setAttribute("aria-label", U.next);

    bindSliders(); bindAnchors(); bindSteps();
    cur = -1; onScroll();
  };

  // ===== الوضع الليلي واللغة =====
  const mode = $("mode");
  const paint = () => { mode.innerHTML = `<i class="ti ${root.dataset.theme === "dark" ? "ti-sun" : "ti-moon"}" aria-hidden="true"></i>`; };
  mode.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    paint();
  });
  paint();
  $("lang").addEventListener("click", () => {
    lang = lang === "en" ? "ar" : "en";
    try { localStorage.setItem("lang", lang); } catch (e) {}
    render();
  });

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
    pages.innerHTML = `<section class="r-page"><div class="cov"><span class="k">${esc(R.label)}</span><h4>${esc(R.title)}</h4><p class="soft">${esc(R.sub)}</p><p class="soft sm">${esc(U.readerHint)}</p></div></section>` +
      R.pages.map(pg => `<section class="r-page">${pageHTML(pg)}</section>`).join("");
    pages.scrollLeft = 0;
    reader.showModal(); lenis && lenis.stop(); rUpd();
  };
  pages.addEventListener("scroll", rUpd, { passive: true });
  $("rPrev").addEventListener("click", () => rGo(rIdx() - 1));
  $("rNext").addEventListener("click", () => rGo(rIdx() + 1));
  reader.addEventListener("keydown", e => {
    const fwd = root.dir === "rtl" ? "ArrowLeft" : "ArrowRight", back = root.dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwd) rGo(rIdx() + 1); if (e.key === back) rGo(rIdx() - 1);
  });
  $("rClose").addEventListener("click", () => reader.close());

  // ===== نقرات عامة: القارئ وتكبير الصور =====
  const lb = $("lightbox");
  document.addEventListener("click", e => {
    const r = e.target.closest("[data-reader]"); if (r) { openReader(r.dataset.reader); return; }
    const z = e.target.closest("[data-zoom],[data-src]"); if (!z) return;
    $("lbImg").src = z.dataset.src || img(z.dataset.zoom); $("lbImg").alt = z.dataset.cap; $("lbCap").textContent = z.dataset.cap;
    lb.showModal(); lenis && lenis.stop();
  });
  $("lbClose").addEventListener("click", () => lb.close());
  [reader, lb].forEach(d => {
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    d.addEventListener("close", () => { lenis && lenis.start(); });
  });

  // ===== تمرير ناعم =====
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.09 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  // ===== البداية =====
  try { lang = localStorage.getItem("lang") === "en" ? "en" : "ar"; } catch (e) { lang = "ar"; }
  render();
}
