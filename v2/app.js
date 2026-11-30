{
  const root = document.documentElement;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const img = n => `../assets/work/${n}.webp`;
  const C = window.SITE_AR.contact;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let S, U, V, lang, answers = [null, null, null, null], resTab = 0;

  // نصوص هذه النسخة
  const UI = {
    ar: {
      kicker: "ملف الإنجاز الأكاديمي", ring: "ملف الإنجاز الأكاديمي · جامعة الملك عبدالعزيز · كلية التربية · ماجستير القيادة والسياسات التربوية · ",
      chap: ["المقدمة", "الفصل الأول", "الفصل الثاني", "الفصل الثالث", "الفصل الرابع", "الخاتمة"],
      cht: { about: "عن الباحثة", works: "الأعمال العلمية", career: "المسيرة", library: "المكتبة", contact: "للتواصل" },
      tocT: "فهرس المجلد",
      tocD: { about: "نبذة، ومسار أكاديمي، ومشاريع أعمل عليها.", works: "ورقة مؤتمر دولي، وأوراق، وترجمة، وعروض، وتغطيات.", career: "خبرات، وإنجازات، وكل الدورات بشهاداتها، ومهارات.", library: "مصادر تعلّم: فيديو، ومقالات، وإنفوجرافيك، وكتب، ومنصات.", contact: "البريد والحسابات والجهات." },
      works: { research: "البحث", papers: "أوراق", translation: "ترجمة", talks: "عروض", coverage: "تغطيات" },
      career: { exp: "الخبرات", ach: "الإنجازات", courses: "الدورات", skills: "المهارات", certs: "الشهادات" },
      stats: [["ورقة في مؤتمر دولي", 1], ["أعمال علمية", 6], ["دورة تدريبية", 21], ["مصدر تعلّم", 15]],
      news: "جديد", sound: "الأصوات", readT: "اقرأ الورقة", slides: "شرائح من العرض", projects: "مشاريع على الرف"
    },
    en: {
      kicker: "Academic Portfolio", ring: "Academic Portfolio · King Abdulaziz University · College of Education · Jeddah · ",
      chap: ["Preface", "Chapter I", "Chapter II", "Chapter III", "Chapter IV", "Epilogue"],
      cht: { about: "The Researcher", works: "Scholarly Work", career: "Career", library: "Library", contact: "Correspondence" },
      tocT: "Contents",
      tocD: { about: "Profile, academic path, and current projects.", works: "A conference paper, papers, a translation, talks, and coverage.", career: "Experience, achievements, every course with its certificate, skills.", library: "Learning resources: video, articles, infographics, books, platforms.", contact: "Email, accounts, and affiliations." },
      works: { research: "Research", papers: "Papers", translation: "Translation", talks: "Talks", coverage: "Coverage" },
      career: { exp: "Experience", ach: "Achievements", courses: "Courses", skills: "Skills", certs: "Certificates" },
      stats: [["International conference paper", 1], ["Scholarly works", 6], ["Training courses", 21], ["Learning resources", 15]],
      news: "New", sound: "Sound", readT: "Read the paper", slides: "Selected slides", projects: "Projects on the shelf"
    }
  };
  const CH = ["about", "works", "career", "library", "contact"];

  // ===== الأصوات: تُولَّد بالمتصفح، بلا ملفات =====
  let ac = null, sound = true;
  try { sound = localStorage.getItem("v2snd") !== "0"; } catch (e) {}
  const ctx = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); } if (ac.state === "suspended") ac.resume(); return ac; };
  const tone = (f, t0, dur, vol, type = "sine") => {
    const a = ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, a.currentTime + t0);
    g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
    o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
  };
  const sfx = {
    chime() { if (!sound) return; tone(784, 0, 1.4, 0.05); tone(1175, 0.06, 1.6, 0.03); tone(1568, 0.12, 1.2, 0.015); },
    tick() { if (!sound) return; tone(1320, 0, 0.12, 0.025, "triangle"); },
    page() {
      if (!sound) return; const a = ctx(); if (!a) return;
      const len = a.sampleRate * 0.45, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * i / len), 2);
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = b; f.type = "bandpass"; f.Q.value = 0.8;
      f.frequency.setValueAtTime(900, a.currentTime); f.frequency.exponentialRampToValueAtTime(3800, a.currentTime + 0.4);
      g.gain.value = 0.11; s.connect(f).connect(g).connect(a.destination); s.start();
    },
    open() { if (!sound) return; tone(523, 0, 1.8, 0.04); tone(659, 0.1, 1.8, 0.03); tone(784, 0.2, 2, 0.025); }
  };
  const sndBtn = $("snd");
  const paintSnd = () => { sndBtn.setAttribute("aria-pressed", sound); sndBtn.innerHTML = `<i class="ti ${sound ? "ti-volume" : "ti-volume-off"}" aria-hidden="true"></i>`; };
  sndBtn.addEventListener("click", () => { sound = !sound; try { localStorage.setItem("v2snd", sound ? "1" : "0"); } catch (e) {} paintSnd(); sfx.tick(); });
  paintSnd();

  // ===== الغبار الذهبي =====
  const cv = $("dust"), g2 = cv.getContext("2d");
  let motes = [], dw = 0, dh = 0, run = !reduce;
  const sizeDust = () => {
    const r = devicePixelRatio || 1; dw = innerWidth; dh = innerHeight;
    cv.width = dw * r; cv.height = dh * r; g2.setTransform(r, 0, 0, r, 0, 0);
    const n = Math.round(Math.min(70, dw * dh / 22000));
    motes = Array.from({ length: n }, () => ({ x: Math.random() * dw, y: Math.random() * dh, r: Math.random() * 1.4 + 0.3, v: Math.random() * 0.18 + 0.04, p: Math.random() * 6.28 }));
  };
  const drawDust = t => {
    if (!run) return;
    g2.clearRect(0, 0, dw, dh);
    const col = getComputedStyle(root).getPropertyValue("--gold").trim() || "#c8a35f";
    g2.fillStyle = col;
    for (const m of motes) {
      m.y -= m.v; m.x += Math.sin(t / 3000 + m.p) * 0.15;
      if (m.y < -4) { m.y = dh + 4; m.x = Math.random() * dw; }
      g2.globalAlpha = 0.25 + 0.35 * Math.sin(t / 1400 + m.p) ** 2;
      g2.beginPath(); g2.arc(m.x, m.y, m.r, 0, 6.28); g2.fill();
    }
    requestAnimationFrame(drawDust);
  };
  if (!reduce) {
    sizeDust(); addEventListener("resize", sizeDust); requestAnimationFrame(drawDust);
    document.addEventListener("visibilitychange", () => { run = !document.hidden; if (run) requestAnimationFrame(drawDust); });
  }

  // ===== المؤشر =====
  const cur = $("cursor");
  if (matchMedia("(pointer:fine)").matches && !reduce) {
    let x = 0, y = 0, cx = 0, cy = 0;
    addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; cur.classList.add("on"); cur.classList.toggle("big", !!e.target.closest("a,button,summary,.book")); }, { passive: true });
    document.addEventListener("pointerleave", () => cur.classList.remove("on"));
    const loop = () => { cx += (x - cx) * 0.18; cy += (y - cy) * 0.18; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
    loop();
  }

  // ===== الظهور عند التمرير =====
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
  const watch = () => document.querySelectorAll(".rv:not(.in)").forEach(el => io ? io.observe(el) : el.classList.add("in"));

  // الفصل الحالي في الشريط
  const spy = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) document.querySelectorAll("#navLinks a").forEach(a => a.classList.toggle("cur", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" }) : null;
  CH.forEach(id => spy && spy.observe($(id)));
  addEventListener("scroll", () => $("bar").classList.toggle("scrolled", scrollY > 20), { passive: true });

  // ===== التبويبات =====
  const tabState = { works: "research", career: "exp" };
  const openTab = (grp, key, silent) => {
    tabState[grp] = key;
    document.querySelectorAll(`[data-tabs="${grp}"] button`).forEach(b => b.setAttribute("aria-selected", b.dataset.k === key));
    document.querySelectorAll(`[data-panels="${grp}"] .panel`).forEach(p => p.classList.toggle("on", p.dataset.panel === key));
    if (!silent) sfx.chime();
  };
  const drawTabs = () => ["works", "career"].forEach(grp => {
    const keys = Object.keys(V[grp]);
    document.querySelector(`[data-tabs="${grp}"]`).innerHTML = keys.map((k, i) => `<button role="tab" data-k="${k}" aria-selected="false"><span>${String(i + 1).padStart(2, "0")}</span> ${esc(V[grp][k])}</button>`).join("");
    openTab(grp, tabState[grp], true);
  });
  document.addEventListener("click", e => { const b = e.target.closest("[data-tabs] button"); if (b && b.getAttribute("aria-selected") !== "true") openTab(b.parentElement.dataset.tabs, b.dataset.k); });

  // روابط المحتوى القديمة ← الفصل والتبويب المناسب
  const MAP = { "#pin": ["about"], "#research": ["works", "research"], "#papers": ["works", "papers"], "#translation": ["works", "translation"], "#talks": ["works", "talks"], "#coverage": ["works", "coverage"], "#career": ["career", "exp"], "#certs": ["career", "certs"], "#skills": ["career", "skills"], "#resources": ["library"], "#news": ["top"] };
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href^='#']"); if (!a) return;
    const h = a.getAttribute("href"), m = MAP[h];
    if (m) { e.preventDefault(); if (m[1]) openTab(m[0], m[1], true); $(m[0]).scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }
    sfx.tick();
  });

  // ===== الأجزاء =====
  const learned = t => `<div class="learned"><i class="ti ti-bulb" aria-hidden="true"></i><b>${esc(U.learned)}</b><span>${esc(t)}</span></div>`;
  const zoomBtn = (n, cap, cls = "") => `<button class="zoom ${cls}" data-zoom="${esc(n)}" data-cap="${esc(cap)}" aria-label="${esc(U.zoom)}: ${esc(cap)}"><img src="${img(n)}" alt="${esc(cap)}" loading="lazy"></button>`;
  const certBtn = (c, t) => c ? `<button class="cbtn" data-src="../assets/certs/${esc(c)}.webp" data-cap="${esc(t)}" aria-label="${esc(U.cert)}: ${esc(t)}" title="${esc(U.cert)}"><i class="ti ti-certificate" aria-hidden="true"></i></button>` : "";
  const slider = (slides) => `<div class="stagebox"><div class="frame"><div class="slides" tabindex="0">${slides.map(s => `<figure class="slide">${zoomBtn(s[0], s[1])}<figcaption>${esc(s[1])}</figcaption></figure>`).join("")}</div></div>
    <div class="ctrl"><button data-dir="-1" aria-label="${esc(U.prev)}"><i class="ti ti-arrow-right flip" aria-hidden="true"></i></button><button data-dir="1" aria-label="${esc(U.next)}"><i class="ti ti-arrow-left flip" aria-hidden="true"></i></button><span>1 / ${slides.length}</span></div></div>`;
  const enDir = () => lang === "en" ? "rtl" : "ltr";

  const research = () => {
    const P = S.paper;
    return `<div class="split"><div>
      <span class="kick">${esc(P.venue)}</span>
      <h3 class="big-t">${esc(P.title)}</h3>
      <p class="en" dir="${enDir()}">${esc(P.en)}</p>
      <p class="muted" style="font-size:14.5px">${esc(P.meta)}</p>
      <div class="figs">${P.figures.map(f => `<div><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join("")}</div>
      <p class="quote">${esc(P.thesis)}</p>
      <div class="acts"><button class="btn" data-src="${img("certificate")}" data-cap="${esc(U.certBtn)}"><i class="ti ti-certificate" aria-hidden="true"></i>${esc(U.certBtn)}</button></div>
    </div><div>
      <span class="kick">${esc(U.findings)}</span>
      <div class="axes">${P.axes.map((a, i) => `<details ${i ? "" : "open"}><summary>${esc(a[0])}</summary><p>${esc(a[1])}</p></details>`).join("")}</div>
      <span class="kick" style="margin-top:32px">${esc(U.proposalH)}</span>
      <ol class="route">${P.route.map(r => `<li><b>${esc(r[0])}</b><span>${esc(r[1])}</span></li>`).join("")}</ol>
      <div class="thumbs">${P.slides.map(s => `<div class="frame">${zoomBtn(s[0], s[1])}</div>`).join("")}</div>
    </div></div>${learned(P.learned)}`;
  };
  const papers = () => `<div class="docs">${S.docs.map(d => `<button class="doc" data-reader="${esc(d.key)}"><small>${esc(d.label)}</small><div><b>${esc(d.title)}</b><span>${esc(d.note)}</span></div><i class="ti ti-arrow-left flip" aria-hidden="true"></i></button><p class="doc-learn"><b>${esc(U.learned)}</b>${esc(d.learned)}</p>`).join("")}</div>`;
  const translation = () => {
    const T = S.translation;
    return `<div class="split"><div>
      <span class="kick">${esc(T.kicker)}</span>
      <h3 class="big-t">${esc(T.title)}</h3>
      <p class="en" dir="${enDir()}">${esc(T.en)}</p>
      <p class="muted" style="font-size:14.5px">${esc(T.cite)} · <a href="${esc(T.doi)}" target="_blank" rel="noopener">${esc(T.doiLabel)}</a></p>
      <span class="kick" style="margin-top:28px">${esc(T.whyH)}</span><p>${esc(T.why)}</p>
      <div class="acts"><button class="btn" data-reader="translation"><i class="ti ti-book-2" aria-hidden="true"></i>${esc(T.readBtn)}</button></div>
    </div><div class="thumbs" style="grid-template-columns:1fr;margin:0">${T.figs.map(f => `<figure style="margin:0"><div class="frame">${zoomBtn(f[0], f[1])}</div><figcaption class="muted" style="font-size:14px;margin-top:8px">${esc(f[1])}</figcaption></figure>`).join("")}</div></div>
    <span class="kick" style="margin-top:56px">${esc(T.levelsH)}</span>
    <div class="levels" style="margin-top:0">${T.levels.map(l => `<div class="level ${l.c}"><b>${esc(l.name)}</b><ul>${l.ex.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p>${esc(l.tip)}</p></div>`).join("")}</div>
    <div class="check"><div><h3>${esc(T.checkH)}</h3><p class="muted">${esc(T.checkLead)}</p></div>
      <ul class="qs" id="trChecks">${T.checks.map((c, i) => `<li><div><b>${esc(c[0])}</b><small>${esc(c[1])}</small></div><div class="yn" role="group" aria-label="${esc(c[0])}"><button data-q="${i}" data-v="1" aria-pressed="false">${esc(T.yes)}</button><button data-q="${i}" data-v="0" aria-pressed="false">${esc(T.no)}</button></div></li>`).join("")}</ul>
      <div class="res-box" id="trRes" aria-live="polite"></div></div>
    <span class="kick" style="margin-top:56px">${esc(T.flowH)}</span><p class="muted">${esc(T.flowLead)}</p>
    <ol class="flow">${T.flow.map(f => `<li><b>${esc(f[0])}</b><span>${esc(f[1])}</span><em><i class="ti ti-user-check" aria-hidden="true"></i> ${esc(T.human)}</em></li>`).join("")}</ol>
    <p class="quote" style="margin-top:44px">${esc(T.quote)}</p>
    <span class="kick" style="margin-top:56px">${esc(T.deckH)} · ${esc(T.deckNote)}</span>
    <div class="deck" id="deckBox"><iframe src="${esc(T.deck)}" title="${esc(T.deckH)}" loading="lazy" allowfullscreen></iframe></div>
    <div class="acts"><button class="btn ghost" id="deckFull"><i class="ti ti-maximize" aria-hidden="true"></i>${esc(T.full)}</button><a class="btn ghost" href="${esc(T.deck)}" target="_blank" rel="noopener"><i class="ti ti-external-link" aria-hidden="true"></i>${esc(T.openNew)}</a></div>
    ${learned(T.learned)}`;
  };
  const talks = () => S.talks.map(t => `<article class="talk"><div><h3>${esc(t.title)}</h3><p class="muted" style="font-size:14.5px">${esc(t.note)}</p><p class="quote" style="font-size:22px">${esc(t.line)}</p>${learned(t.learned)}</div>${slider(t.slides)}</article>`).join("");
  const coverage = () => `<p class="lead" style="margin:0 0 36px"><b style="color:var(--ink)">${esc(U.covT)}</b><br>${esc(U.covLead)}</p>
    <div class="covers">${S.covers.map(c => `<button class="cover" data-reader="${esc(c.key)}"><div class="frame"><img src="${img(c.img)}" alt="${esc(c.label)}" loading="lazy"></div><span>${esc(c.label)}</span></button>`).join("")}</div>${learned(S.covLearned)}`;

  const careerPanels = () => {
    const K = S.career;
    $("cExp").innerHTML = `<p class="lead">${esc(K.lead)}</p><ul class="exp">${K.exp.map(e => `<li><span class="yr">${esc(e.y)}</span><div><h4>${esc(e.t)}</h4><small>${esc(e.o)}</small><ul>${e.d.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></li>`).join("")}</ul>`;
    $("cAch").innerHTML = `<ul class="achs">${K.ach.map(a => `<li><span class="yr">${esc(a.y || "·")}</span><div><b>${esc(a.t)}</b><small>${esc(a.o)}</small></div>${certBtn(a.cert, a.t)}</li>`).join("")}</ul>`;
    $("cCourses").innerHTML = `<p class="lead">${esc(K.coursesLead)}</p><div class="courses">${K.courses.map(g => `<div class="cg"><h4>${esc(g.name)}<span>${g.items.length}</span></h4><ul>${g.items.map(x => `<li><div><span>${esc(x.t)}</span>${x.m ? `<small>${esc(x.m)}</small>` : ""}</div>${certBtn(x.cert, x.t)}</li>`).join("")}</ul></div>`).join("")}</div>`;
    $("cSkills").innerHTML = `<p class="lead">${esc(U.skillsLead)}</p><div class="skills">${S.skills.map(k => `<div class="skill"><i class="ti ${esc(k.icon)}" aria-hidden="true"></i><h4>${esc(k.name)}</h4><p>${esc(k.note)}</p><div class="ev">${k.ev.map(e => `<a href="${esc(e[0])}">${esc(e[1])}</a>`).join("")}</div></div>`).join("")}</div>`;
    $("cCerts").innerHTML = `<div class="certs">${S.certificates.map(c => `<div><div class="frame">${zoomBtn(c.img, c.title)}</div><h4>${esc(c.title)}</h4><p>${esc(c.by)}</p><p>${esc(c.note)}</p></div>`).join("")}</div>`;
  };

  const drawRes = (silent) => {
    const g = S.resources[resTab];
    document.querySelectorAll("#resTabs button").forEach((b, i) => b.setAttribute("aria-selected", i === resTab));
    $("resList").innerHTML = g.items.map((r, i) => `<a class="res" style="animation-delay:${i * 70}ms" href="${esc(r.u)}" target="_blank" rel="noopener"><small>${esc(r.s)}</small><b>${esc(r.t)}</b><p>${esc(r.w)}</p></a>`).join("");
    if (!silent) sfx.chime();
  };
  $("resTabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (!b || +b.dataset.tab === resTab) return; resTab = +b.dataset.tab; drawRes(); });

  // قائمة المراجعة
  const drawCheck = () => {
    const T = S.translation, box = $("trRes");
    document.querySelectorAll("#trChecks [data-q]").forEach(b => b.setAttribute("aria-pressed", answers[+b.dataset.q] === +b.dataset.v));
    box.className = "res-box";
    if (answers.includes(null)) { box.textContent = T.resWait; return; }
    const bad = answers.map((a, i) => a === 0 ? T.checks[i][0] : null).filter(Boolean);
    if (!bad.length) { box.classList.add("ok"); box.textContent = T.resOk; }
    else { box.classList.add("no"); box.textContent = T.resNo + bad.join(lang === "en" ? ", " : "، ") + "."; }
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("#trChecks [data-q]"); if (b) { answers[+b.dataset.q] = +b.dataset.v; drawCheck(); sfx.tick(); if (!answers.includes(null)) sfx.chime(); return; }
    if (e.target.closest("#deckFull")) {
      const el = $("deckBox"), req = el.requestFullscreen || el.webkitRequestFullscreen, url = S.translation.deck;
      try { const r = req ? req.call(el) : null; if (!req) open(url, "_blank"); else if (r && r.catch) r.catch(() => open(url, "_blank")); } catch (x) { open(url, "_blank"); }
    }
  });

  const bindSliders = () => document.querySelectorAll(".stagebox").forEach(box => {
    const track = box.querySelector(".slides"), count = box.querySelector(".ctrl span"), n = track.children.length;
    const idx = () => Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
    const go = i => { track.children[Math.max(0, Math.min(n - 1, i))].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" }); sfx.page(); };
    box.querySelectorAll(".ctrl button").forEach(b => b.addEventListener("click", () => go(idx() + +b.dataset.dir)));
    track.addEventListener("scroll", () => { count.textContent = `${idx() + 1} / ${n}`; }, { passive: true });
  });

  // الشريط الإخباري
  let tk = 0, tkTimer;
  const tick = () => {
    const n = S.news[tk % S.news.length], el = $("tkItem");
    el.classList.add("swap");
    setTimeout(() => { el.textContent = `${n.date} — ${n.title}`; el.href = n.link || "#top"; el.classList.remove("swap"); }, 500);
    tk++;
  };

  const fitRing = () => document.querySelectorAll(".ringtxt").forEach(el => {
    el.textContent = V.ring; el.parentNode.style.fontSize = "12px";
    const L = el.getComputedTextLength ? el.getComputedTextLength() : 0;
    if (L) el.parentNode.style.fontSize = (12 * 486 / L).toFixed(2) + "px";
  });
  document.fonts && document.fonts.ready.then(() => fitRing());

  // ===== الرسم =====
  const render = () => {
    S = lang === "en" ? window.SITE_EN : window.SITE_AR; U = S.ui; V = UI[lang];
    root.lang = lang; root.dir = lang === "en" ? "ltr" : "rtl";
    document.title = lang === "en" ? `${S.name} | Academic Portfolio` : `${S.name} | ملف الإنجاز`;
    document.querySelectorAll("[data-t]").forEach(el => { el.textContent = V[el.dataset.t] ?? U[el.dataset.t] ?? ""; });
    document.querySelectorAll("[data-ch]").forEach(el => { el.textContent = V.chap[+el.dataset.ch]; });
    document.querySelectorAll("[data-cht]").forEach(el => { el.textContent = V.cht[el.dataset.cht]; });
    fitRing();

    $("mark").textContent = S.name; $("fName").textContent = S.name; $("yr").textContent = new Date().getFullYear();
    $("navLinks").innerHTML = CH.map(k => `<a href="#${k}">${esc(V.cht[k])}</a>`).join("");
    $("lang").textContent = U.lang; $("lang").setAttribute("aria-label", U.langLabel); $("lang").title = U.langLabel;
    $("mode").setAttribute("aria-label", U.mode); $("mode").title = U.mode;
    sndBtn.setAttribute("aria-label", V.sound); sndBtn.title = V.sound;

    $("name").textContent = S.name; $("role").textContent = S.role;
    $("interests").innerHTML = S.interests.map(t => `<span>${esc(t)}</span>`).join("");
    const soc = [["linkedin", "ti-brand-linkedin", "LinkedIn"], ["x", "ti-brand-x", "X"], ["tiktok", "ti-brand-tiktok", "TikTok"]].filter(k => C[k[0]]);
    const socHTML = soc.map(k => `<a href="${esc(C[k[0]])}" target="_blank" rel="noopener" aria-label="${k[2]}" title="${k[2]}"><i class="ti ${k[1]}" aria-hidden="true"></i></a>`).join("") +
      (C.whatsapp ? `<a href="https://wa.me/${esc(C.whatsapp)}" target="_blank" rel="noopener" aria-label="WhatsApp"><i class="ti ti-brand-whatsapp" aria-hidden="true"></i></a>` : "") +
      (C.orcid ? `<a href="https://orcid.org/${esc(C.orcid)}" target="_blank" rel="noopener" aria-label="ORCID"><i class="ti ti-id" aria-hidden="true"></i></a>` : "");
    $("heroSocial").innerHTML = socHTML; $("social").innerHTML = socHTML;

    $("stats").innerHTML = V.stats.map(s => `<div class="rv"><b data-n="${s[1]}">${s[1]}</b><span>${esc(s[0])}</span></div>`).join("");
    $("tkLabel").textContent = V.news; tk = 0; $("tkItem").textContent = ""; clearInterval(tkTimer); tick(); tkTimer = setInterval(tick, 5200);

    $("tocN").textContent = V.chap[0]; $("tocT").textContent = V.tocT;
    $("toc").innerHTML = CH.map((k, i) => `<li><a href="#${k}"><small>${esc(V.chap[i + 1])}</small><b>${esc(V.cht[k])}</b><span>${esc(V.tocD[k])}</span></a></li>`).join("");

    $("aboutTxt").innerHTML = S.about.map(p => `<p>${esc(p)}</p>`).join("") + `<div class="tags">${S.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>`;
    $("tl").innerHTML = S.timeline.map(t => `<li><b>${esc(t.title)}</b><small>${esc(t.note)}</small></li>`).join("");
    $("shelf").innerHTML = S.works.map(w => `<span class="book" tabindex="0" style="height:${Math.round((+w.h || 250) * 0.72)}px">${esc(w.title)}</span>`).join("");
    $("shelf").setAttribute("aria-label", V.projects);

    $("pResearch").innerHTML = research(); $("pPapers").innerHTML = papers(); $("pTranslation").innerHTML = translation();
    $("pTalks").innerHTML = talks(); $("pCoverage").innerHTML = coverage();
    careerPanels(); drawTabs();
    answers = [null, null, null, null]; drawCheck(); bindSliders();

    $("resTabs").innerHTML = S.resources.map((g, i) => `<button role="tab" data-tab="${i}" aria-selected="false">${esc(g.name)}<span>${g.items.length}</span></button>`).join("");
    drawRes(true);

    $("email").textContent = C.email; $("email").href = "mailto:" + C.email;
    $("logos").innerHTML = S.logos.map(l => `<div><img src="../assets/logos/${esc(l.img)}" alt="${esc(l.name)}" loading="lazy">${l.wide ? "" : `<span>${esc(l.name)}</span>`}</div>`).join("");

    $("rClose").setAttribute("aria-label", U.close); $("lbClose").setAttribute("aria-label", U.close);
    $("rPrev").setAttribute("aria-label", U.prev); $("rNext").setAttribute("aria-label", U.next);
    watch();
  };

  // ===== الوضع واللغة =====
  const mode = $("mode");
  const paint = () => { mode.innerHTML = `<i class="ti ${root.dataset.theme === "dark" ? "ti-sun" : "ti-moon"}" aria-hidden="true"></i>`; document.querySelector("meta[name=theme-color]").content = root.dataset.theme === "dark" ? "#0d0b10" : "#f5efe4"; };
  mode.addEventListener("click", () => {
    const go = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("v2theme", root.dataset.theme); } catch (e) {} paint(); };
    sfx.tick();
    document.startViewTransition && !reduce ? document.startViewTransition(go) : go();
  });
  paint();
  $("lang").addEventListener("click", () => {
    lang = lang === "en" ? "ar" : "en";
    try { localStorage.setItem("lang", lang); } catch (e) {}
    sfx.tick();
    document.startViewTransition && !reduce ? document.startViewTransition(render) : render();
  });

  // ===== القارئ =====
  const reader = $("reader"), pages = $("rPages");
  const pageHTML = pg => {
    let h = `<span class="k">${esc(pg.k)}</span><h4>${esc(pg.h)}</h4>`;
    if (pg.p) h += pg.p.map(x => `<p>${esc(x)}</p>`).join("");
    if (pg.l) h += `<ul>${pg.l.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    if (pg.t) h += `<div class="tbl"><table><thead><tr>${pg.t[0].map(x => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${pg.t.slice(1).map(r => `<tr>${r.map((x, i) => i ? `<td>${esc(x)}</td>` : `<th>${esc(x)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    if (pg.f) h += `<div class="rf">${pg.f.map(f => `<div><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join("")}</div>`;
    return h;
  };
  let lastPage = 0;
  const rIdx = () => Math.round(Math.abs(pages.scrollLeft) / pages.clientWidth);
  const rUpd = () => {
    const i = rIdx(), n = pages.children.length;
    if (i !== lastPage) { lastPage = i; sfx.page(); }
    $("rCount").textContent = `${i + 1} / ${n}`; $("rPrev").disabled = i === 0; $("rNext").disabled = i === n - 1;
  };
  const rGo = i => { const n = pages.children.length; pages.children[Math.max(0, Math.min(n - 1, i))].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" }); };
  const openReader = key => {
    const R = S.readers[key]; if (!R) return;
    $("rLabel").textContent = R.label; $("rTitle").textContent = R.title;
    pages.innerHTML = `<section class="r-page"><span class="k">${esc(R.label)}</span><h4>${esc(R.title)}</h4><p class="muted">${esc(R.sub)}</p><p class="muted" style="font-size:14px">${esc(U.readerHint)}</p></section>` + R.pages.map(pg => `<section class="r-page">${pageHTML(pg)}</section>`).join("");
    pages.scrollLeft = 0; lastPage = 0; reader.showModal(); rUpd(); sfx.open();
  };
  pages.addEventListener("scroll", rUpd, { passive: true });
  $("rPrev").addEventListener("click", () => rGo(rIdx() - 1));
  $("rNext").addEventListener("click", () => rGo(rIdx() + 1));
  reader.addEventListener("keydown", e => {
    const fwd = root.dir === "rtl" ? "ArrowLeft" : "ArrowRight", back = root.dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwd) rGo(rIdx() + 1); if (e.key === back) rGo(rIdx() - 1);
  });
  $("rClose").addEventListener("click", () => reader.close());

  const lb = $("lightbox");
  document.addEventListener("click", e => {
    const r = e.target.closest("[data-reader]"); if (r) { openReader(r.dataset.reader); return; }
    const z = e.target.closest("[data-zoom],[data-src]"); if (!z) return;
    $("lbImg").src = z.dataset.src || img(z.dataset.zoom); $("lbImg").alt = z.dataset.cap || ""; $("lbCap").textContent = z.dataset.cap || "";
    lb.showModal(); sfx.open();
  });
  $("lbClose").addEventListener("click", () => lb.close());
  [reader, lb].forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));

  // ===== البداية =====
  try { lang = localStorage.getItem("lang") === "en" ? "en" : "ar"; } catch (e) { lang = "ar"; }
  render();
  const intro = $("intro");
  let seen = false; try { seen = sessionStorage.getItem("v2intro") === "1"; sessionStorage.setItem("v2intro", "1"); } catch (e) {}
  if (seen || reduce) { intro.remove(); }
  else {
    document.body.style.overflow = "hidden";
    setTimeout(() => { intro.classList.add("out"); document.body.style.overflow = ""; setTimeout(() => intro.remove(), 1300); }, 2300);
    addEventListener("pointerdown", () => sfx.open(), { once: true });
  }
}
