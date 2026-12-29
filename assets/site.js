// Comum a todas as páginas: ícones da biblioteca do OwnPad (com o movimento ao toque, como no app),
// idioma escolhido e dados da última versão.
(() => {
  const I = window.OWNPAD_ICONES;
  const NS = "http://www.w3.org/2000/svg";
  const lang = document.documentElement.lang.startsWith("pt") ? "pt" : "en";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Ícones (mesma lógica de Icone.svelte e biblioteca.js do editor) ----
  function render(el) {
    const ic = I && I.icons[el.dataset.ic];
    if (!ic) return;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    const cor = el.dataset.cor ?? ic.cor;
    if (cor) svg.style.color = cor;
    const first = ic.p.findIndex((p) => !p.h);
    const g = document.createElementNS(NS, "g");
    const under = [], over = [];
    ic.p.forEach((p, i) => {
      const path = document.createElementNS(NS, "path");
      const line = p.l ?? ic.l;
      path.setAttribute("d", p.d);
      path.dataset.i = i;
      path.setAttribute("fill", line ? "none" : (p.c ?? "currentColor"));
      path.setAttribute("stroke", line ? (p.c ?? "currentColor") : "none");
      if (p.a === "draw") path.setAttribute("pathLength", "1");
      if (p.o) path.style.transformOrigin = `${p.o[0]}px ${p.o[1]}px`;
      if (p.h) { path.classList.add("extra"); (i < first ? under : over).push(path); }
      else g.append(path);
    });
    svg.append(...under, g, ...over);
    el.replaceChildren(svg);
    el._ic = ic;
  }

  const frames = (name) => I.anims[name].k.map(([t, x, y, r, sx, sy, o, d]) => ({
    offset: t,
    transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${sx}, ${sy})`,
    opacity: d === 0 ? 0 : o,
    ...(name === "draw" && { strokeDasharray: "1 1", strokeDashoffset: 1 - d }),
    easing: "ease-in-out",
  }));

  function play(el) {
    const ic = el && el._ic;
    const svg = el && el.querySelector("svg");
    if (!ic || !svg || reduced || !svg.animate) return;
    const run = (node, p) => {
      if (!node || !I.anims[p.a]) return;
      node.getAnimations().forEach((a) => a.cancel());
      node.animate(frames(p.a), { duration: I.anims[p.a].ms, delay: p.t ?? 0, fill: "backwards" });
    };
    if (ic.w) run(svg.querySelector("g"), ic.w);
    ic.p.forEach((p, i) => { if (p.a) run(svg.querySelector(`[data-i="${i}"]`), p); });
  }

  document.querySelectorAll(".ic[data-ic]").forEach(render);

  document.querySelectorAll(".card, .steps li, .can li, .btn").forEach((c) =>
    c.addEventListener("mouseenter", () => play(c.querySelector(".ic"))));

  // ---- Deck de exemplo: cada botão mostra o que faria no PC ----
  const fx = document.getElementById("fx");
  if (fx) {
    const caps = fx.querySelector(".caps"), name = fx.querySelector("strong"), text = fx.querySelector("p");
    const show = (title, desc, ...nodes) => { name.textContent = title; text.textContent = desc; caps.replaceChildren(...nodes); };
    const label = (k) => k.querySelector(":scope > span:last-child").textContent;

    function press(k) {
      play(k.querySelector(".ic"));
      if ("toggle" in k.dataset) k.setAttribute("aria-pressed", k.getAttribute("aria-pressed") !== "true");
      if ("one" in k.dataset) k.parentNode.querySelectorAll("[data-one]").forEach((o) => o.setAttribute("aria-pressed", o === k));
      show(label(k), k.dataset.fx, ...(k.dataset.k ? k.dataset.k.split("+") : []).map((t) =>
        Object.assign(document.createElement("kbd"), { textContent: t })));
    }
    document.querySelectorAll("button.key").forEach((k) => {
      k.addEventListener("pointerdown", () => k.classList.add("down"));
      for (const e of ["pointerup", "pointerleave", "pointercancel"]) k.addEventListener(e, () => k.classList.remove("down"));
      k.addEventListener("click", () => press(k));
    });

    document.querySelectorAll(".key.slide").forEach((s) => {
      const set = (v) => {
        v = Math.round(Math.max(0, Math.min(100, v)));
        s.style.setProperty("--v", v + "%");
        s.setAttribute("aria-valuenow", v);
        s.querySelector("b").textContent = v + "%";
        const vol = document.createElement("div"), fill = document.createElement("i");
        vol.className = "vol"; fill.style.width = v + "%"; vol.append(fill);
        show(v + "%", s.dataset.fx, vol);
      };
      const at = (e) => { const r = s.getBoundingClientRect(); set(100 - ((e.clientY - r.top) / r.height) * 100); };
      s.addEventListener("pointerdown", (e) => { s.setPointerCapture(e.pointerId); at(e); });
      s.addEventListener("pointermove", (e) => { if (s.hasPointerCapture(e.pointerId)) at(e); });
      s.addEventListener("keydown", (e) => {
        const d = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 }[e.key];
        if (d) { e.preventDefault(); set(+s.getAttribute("aria-valuenow") + d); }
      });
    });

    const tabs = [...document.querySelectorAll('[role="tab"]')];
    const pick = (t) => tabs.forEach((o) => {
      const on = o === t;
      o.setAttribute("aria-selected", on);
      o.tabIndex = on ? 0 : -1;
      document.getElementById(o.getAttribute("aria-controls")).hidden = !on;
    });
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => pick(t));
      t.addEventListener("keydown", (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus(); }
      });
    });
    // Já abre com um exemplo na tela, em vez de um painel vazio.
    const first = document.querySelector('button.key[data-k*="+"]');
    if (first) press(first);
  }

  // ---- Idioma: lembra a escolha feita nas bandeirinhas ----
  document.querySelectorAll(".lang a[hreflang]").forEach((a) =>
    a.addEventListener("click", () => { try { localStorage.setItem("ownpad-lang", a.hreflang.slice(0, 2)); } catch {} }));

  // ---- Última versão publicada (os links já baixam a última mesmo sem isto) ----
  const metaPc = document.getElementById("meta-pc");
  const metaApk = document.getElementById("meta-apk");
  if (metaPc || metaApk) {
    const T = lang === "pt"
      ? { v: "Versão", pc: "Windows 10 ou 11 (64 bits)", apk: "Android 6.0 ou mais novo", loc: "pt-BR", dec: "," }
      : { v: "Version", pc: "Windows 10 or 11 (64-bit)", apk: "Android 6.0 or newer", loc: "en-US", dec: "." };
    fetch("https://api.github.com/repos/CastanCarvalho/OwnPadApp/releases/latest")
      .then((r) => (r.ok ? r.json() : null))
      .then((rel) => {
        if (!rel) return;
        const date = new Date(rel.published_at).toLocaleDateString(T.loc, { day: "numeric", month: "short", year: "numeric" });
        const mb = (b) => (b / 1048576).toFixed(1).replace(".", T.dec) + " MB";
        const ver = (name) => ((rel.body || "").match(new RegExp(name + "\\s*:?\\s*v?([0-9][0-9.]*)", "i")) || [])[1] || rel.tag_name;
        for (const a of rel.assets || []) {
          if (a.name === "OwnPad-Setup-x64.exe" && metaPc) metaPc.textContent = `${T.v} ${ver("PC")} · ${mb(a.size)} · ${date} · ${T.pc}`;
          if (a.name === "OwnPad.apk" && metaApk) metaApk.textContent = `${T.v} ${ver("Android")} · ${mb(a.size)} · ${date} · ${T.apk}`;
        }
      })
      .catch(() => {});
  }
})();
