const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Меню всех разделов
const menu = $("dialog.menu"), mb = $(".menu-btn");
if (menu?.showModal) {
  mb.setAttribute("role", "button");
  const open = e => { e.preventDefault(); menu.showModal(); };
  mb.addEventListener("click", open); mb.addEventListener("keydown", e => { if (e.key === " ") open(e); });
  $("[data-close]", menu).addEventListener("click", () => menu.close());
  menu.addEventListener("click", e => { if (e.target.closest("a")) menu.close(); });
}

// Светлая и тёмная тема
const md = $(".mode"), mdName = () => { md.title = md.ariaLabel = document.documentElement.dataset.theme === "dark" ? "Светлая тема" : "Тёмная тема"; };
if (md) { md.addEventListener("click", () => { document.documentElement.classList.add("turning"); setTimeout(() => document.documentElement.classList.remove("turning"), 1500); KZ.flip(); mdName(); }); addEventListener("kz:time", mdName); mdName(); }

// Подписи на картине: первый экран чистый, а чуть прокрутили — появились
const spots = [...document.querySelectorAll(".spots a")];
if (spots.length) {
  let q = 0; const walls = [$(".hero h1"), $(".hero-r")], text = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
  const peek = () => {
    q = 0; const on = scrollY > 24; document.body.classList.toggle("peek", on); if (!on || scrollY > innerHeight * 1.2) return;
    const kept = walls.filter(e => +getComputedStyle(e).opacity > .08).map(text);          // подпись не наезжает ни на имя, ни на соседку: лишняя гаснет
    const R = spots.map(a => a.getBoundingClientRect());
    spots.forEach((a, i) => { const r = R[i], hit = kept.some(k => r.left < k.right + 5 && r.right > k.left - 5 && r.top < k.bottom + 4 && r.bottom > k.top - 4); a.classList.toggle("off", hit); if (!hit) kept.push(r); });
  };
  const ask = () => { q ||= requestAnimationFrame(peek); }; addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); peek();
}

// Главная: на картине только имя и кнопка меню, строка разделов выезжает, когда картина пролистана
const hr = $(".home .hero");
if (hr) new IntersectionObserver(([e]) => document.body.classList.toggle("past", !e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: "-70px 0px 0px" }).observe(hr);

// Видео: картинка, по нажатию — плеер на том же месте
document.addEventListener("click", e => {
  const b = e.target.closest(".vid-b"); if (!b || e.metaKey || e.ctrlKey) return; e.preventDefault();
  stop(); const v = b.parentElement, f = document.createElement("iframe");
  f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0&modestbranding=1`; f.title = b.getAttribute("aria-label").replace(/^Смотреть: /, "");
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
  v._b = b; v.classList.add("live"); b.replaceWith(f); f.focus();
});
function stop(keep) {                                             // одновременно играет что-то одно
  $$(".vid.live").forEach(v => { $("iframe", v)?.replaceWith(v._b); v.classList.remove("live"); });
  $$("video,audio").forEach(m => { if (m !== keep && !m.paused) m.pause(); });
}
document.addEventListener("play", e => stop(e.target), true);

// Звук
const mmss = s => isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "";
$$(".tracks li").forEach(li => {
  const a = $("audio", li), t = $("b", li).textContent, b = document.createElement("button"), r = document.createElement("input"), tm = document.createElement("time");
  a.controls = false; const len = li.dataset.n; if (!len) a.preload = "metadata"; tm.textContent = len || ""; li.classList.add("au"); b.type = "button"; b.ariaLabel = "Слушать: " + t;
  Object.assign(r, { type: "range", min: 0, max: 1000, value: 0 }); r.ariaLabel = "Перемотка: " + t; li.prepend(b); li.append(tm, r);
  const show = () => { const p = a.duration ? a.currentTime / a.duration : 0; r.value = p * 1000; r.style.setProperty("--p", p * 100 + "%"); r.setAttribute("aria-valuetext", mmss(a.currentTime)); tm.textContent = a.currentTime ? mmss(a.currentTime) + " / " + mmss(a.duration) : len || mmss(a.duration); };
  b.onclick = () => a.paused ? a.play() : a.pause(); r.oninput = () => { const go = () => { a.currentTime = r.value / 1000 * a.duration; show(); }; if (a.duration) return go(); const v = r.value; a.preload = "metadata"; a.addEventListener("loadedmetadata", () => { r.value = v; go(); }, { once: true }); };
  a.addEventListener("timeupdate", show); a.addEventListener("loadedmetadata", show);
  a.addEventListener("play", () => { li.classList.add("on"); b.ariaLabel = "Пауза: " + t; }); a.addEventListener("pause", () => { li.classList.remove("on"); b.ariaLabel = "Слушать: " + t; });
  a.addEventListener("ended", () => { a.currentTime = 0; li.nextElementSibling?.querySelector("audio")?.play(); });
});

// Лента «СМИ»: что показать
const fb = $$(".filt button");
if (fb.length) {
  const set = (f, push) => {
    let n = 0; fb.forEach(b => b.setAttribute("aria-pressed", b.dataset.f === f));
    $$(".year").forEach(y => { let k = 0; $$("li[data-k]", y).forEach(i => { const on = f === "all" || i.dataset.k.split(" ").includes(f); i.hidden = !on; k += on; }); y.hidden = !k; n += k; const j = $(`.years a[href="#${y.id}"]`); if (j) j.parentElement.hidden = !k; });
    $("#fst").textContent = `Показано: ${n}`; if (push) history.replaceState(null, "", f === "all" ? location.pathname : "?" + new URLSearchParams({ show: f }));
  };
  fb.forEach(b => b.onclick = () => set(b.dataset.f, true));
  const q = new URLSearchParams(location.search).get("show"); if (q && fb.some(b => b.dataset.f === q)) set(q);
}

// Пьесы: выделить роль
$$("[data-role]").forEach(b => b.onclick = () => {
  const on = b.getAttribute("aria-pressed") !== "true"; $$("[data-role]").forEach(x => x.setAttribute("aria-pressed", x === b && on));
  $$(".say").forEach(s => s.classList.toggle("hit", on && s.dataset.w.split(" и ").includes(b.dataset.role)));
});

// Просмотр картинок
const zs = $$(".zoom");
if (zs.length && window.HTMLDialogElement) {
  const d = document.createElement("dialog"); d.className = "box"; d.ariaLabel = "Просмотр";
  d.innerHTML = '<button type="button" class="pv">Назад</button><button type="button" class="nx">Дальше</button><button type="button" class="x">Закрыть</button><img alt=""><p></p>'; document.body.append(d);
  let set = [], i = 0; const im = $("img", d), show = k => { i = (k + set.length) % set.length; const z = set[i], g = $("img", z); im.src = z.href; im.alt = g.alt; im.style.maxWidth = g.getAttribute("width") * 2.2 + "px"; im.style.maxHeight = `min(100% - 148px,${g.getAttribute("height") * 2.2}px)`; $("p", d).textContent = z.parentElement.querySelector("figcaption")?.textContent || g.alt; };
  zs.forEach(z => z.addEventListener("click", e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); set = $$(".zoom", z.closest("ul") || document); show(set.indexOf(z)); const one = set.length < 2; $(".pv", d).hidden = $(".nx", d).hidden = one; d.showModal(); }));
  $(".pv", d).onclick = () => show(i - 1); $(".nx", d).onclick = () => show(i + 1); $(".x", d).onclick = () => d.close();
  d.addEventListener("keydown", e => { if (e.key === "ArrowLeft") show(i - 1); if (e.key === "ArrowRight") show(i + 1); }); d.addEventListener("click", e => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => set[i]?.focus());
}

// Поиск
const qi = $("#q");
if (qi) {
  const st = $("#qs"), ol = $("#qr"), norm = s => s.toLowerCase().replaceAll("ё", "е"), esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); let data;
  const stem = w => w.length > 5 ? w.replace(/(ами|ями|ого|его|ому|ему|ыми|ими|ах|ях|ов|ев|ей|ой|ый|ий|ая|яя|ое|ее|ые|ие|ую|юю|ом|ем|ам|ям|ою|ею|а|я|о|е|у|ю|ы|и|ь)$/, "") : w;
  const load = async () => data ??= (await (await fetch("/kaziev/assets/search.json")).json()).map(([u, t, s, x]) => ({ u, t, s, x, nt: norm(t + " " + s), nx: norm(x) }));
  async function run(q) {
    const ws = norm(q).split(/[^a-zа-я0-9-]+/).filter(w => w.length > 1).map(stem); ol.replaceChildren(); if (!ws.length) { st.textContent = ""; return; }
    st.textContent = "Ищу…"; try { await load(); } catch { st.textContent = "Не удалось загрузить указатель. Обновите страницу."; return; }
    const re = new RegExp("(^|[^а-яa-z0-9])(" + ws.map(w => w.replace(/[-]/g, "\\-")).join("|") + ")", "g"), R = [];
    for (const p of data) { let sc = 0, ok = true; for (const w of ws) { const r = new RegExp("(^|[^а-яa-z0-9])" + w, "g"), a = (p.nt.match(r) || []).length, b = (p.nx.match(r) || []).length; if (!a && !b) { ok = false; break; } sc += a * 30 + Math.min(b, 20); } if (ok) R.push([sc, p]); }
    R.sort((a, b) => b[0] - a[0]);
    st.textContent = R.length ? `Нашлось страниц: ${R.length}` : `По запросу «${q}» ничего нет. Попробуйте одно слово или другую форму.`;
    for (const [, p] of R.slice(0, 40)) {
      re.lastIndex = 0; let m = re.exec(p.nx), best = m ? m.index : 0;
      if (ws.length > 1) { let k, mx = 0; re.lastIndex = 0; while (k = re.exec(p.nx)) { const c = new Set([...p.nx.slice(k.index, k.index + 170).matchAll(re)].map(z => z[2])).size; if (c > mx) { mx = c; best = k.index; } if (mx === ws.length) break; re.lastIndex = k.index + 1; } }
      const a = Math.max(0, p.x.lastIndexOf(" ", Math.max(0, best - 70))), cut = p.x.slice(a, a + 260).replaceAll("¶", " "), nc = norm(cut); let h = "", l = 0; re.lastIndex = 0;
      for (const z of nc.matchAll(re)) { const s = z.index + z[1].length; let e = s + z[2].length; while (/[а-яёa-z0-9]/i.test(cut[e] || "")) e++; h += esc(cut.slice(l, s)) + "<mark>" + esc(cut.slice(s, e)) + "</mark>"; l = e; } h += esc(cut.slice(l));
      const li = document.createElement("li"); li.innerHTML = `<h2><a href="${p.u}">${esc(p.t)}</a></h2>${p.s ? `<p class="meta">${esc(p.s)}</p>` : ""}<p>${a ? "…" : ""}${h}…</p>`; ol.append(li);
    }
  }
  const q0 = new URLSearchParams(location.search).get("q") || ""; qi.value = q0; if (q0) run(q0); let tm;
  qi.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(() => { history.replaceState(null, "", qi.value ? "?q=" + encodeURIComponent(qi.value) : location.pathname); run(qi.value); }, 220); });
  qi.form.addEventListener("submit", e => { e.preventDefault(); run(qi.value); });
}
