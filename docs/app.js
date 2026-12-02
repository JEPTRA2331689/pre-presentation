// Animations et interactions du site de foire PRE (JavaScript sans dépendance).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (n) => Math.round(n).toLocaleString("fr-CA");
  const fmtH = (v) => String(Math.round(v * 2) / 2).replace(".", ",");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Données fictives (aucun vrai élève).
  const STUDENTS = [
    ["Roy", "Alexandre", "Sc. nature"], ["Pelletier", "Audrey", "Génie méca."], ["Morin", "Béatrice", "Arts visuels"],
    ["Côté", "Camille", "Sc. info. math."], ["Bouchard", "Émile", "TCM - Cinéma"], ["Lavoie", "Félix", "Génie élec."],
    ["Tremblay", "Léa", "Soins infirm."], ["Gagnon", "Noah", "Sc. humaines"], ["Bergeron", "Rosalie", "Tech. labo."],
    ["Gauthier", "Thomas", "Génie ind."], ["Ouellet", "Maude", "Éduc. spéc."], ["Fortin", "Zachary", "Tech. info."],
    ["Lévesque", "Juliette", "Aménagement"], ["Simard", "Olivier", "Prod. 3D"], ["Girard", "Clara", "Tremplin DEC"],
  ];
  const ACTIVITIES = [
    ["La recherche et création", 2], ["Ma thèse en 180 secondes", 2.5], ["La persévérance en recherche", 2],
    ["Conférence interordre", 4], ["Visite des laboratoires", 3.5], ["Coup de cœur du parcours", 2.5],
    ["Colloque — Bloc 1", 1.25], ["Colloque — Bloc 2", 1.75], ["Explorer le givre, innover contre le froid", 3],
    ["Science et créativité brassicole", 2],
  ];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------------- Titres mot à mot ---------------- */
  $$(".split").forEach((el) => {
    let i = 0;
    const wrapText = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(" ");
            const w = document.createElement("span");
            w.className = "w";
            w.innerHTML = `<span style="--i:${i++}">${part}</span>`;
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrapText(n);
      });
    };
    wrapText(el);
  });
  setTimeout(() => $$(".hero .split .w > span").forEach((s) => s.classList.add("go")), 500);

  /* ---------------- Compteurs ---------------- */
  // Repart toujours de la valeur affichée : on peut le relancer en continu (curseurs).
  function countTo(el, to, dur = 1600) {
    cancelAnimationFrame(el._raf);
    const from = el._val || 0;
    if (reduced) { el._val = to; el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el._val = from + (to - from) * (1 - Math.pow(1 - k, 4));
      el.textContent = fmt(el._val);
      if (k < 1) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
  }

  // Frappe « humaine » : vitesse irrégulière, petites pauses après les espaces et la ponctuation.
  function typeInto(el, text, speed = 45) {
    clearTimeout(el._typing);
    el.textContent = "";
    let i = 0;
    const next = () => {
      el.textContent = text.slice(0, ++i);
      if (i >= text.length) return;
      const c = text[i - 1];
      let d = speed * (0.55 + Math.random() * 0.9);
      if (c === " ") d += speed * 0.8;
      if (/[;:,(.]/.test(c)) d += speed * 2.2;
      el._typing = setTimeout(next, d);
    };
    el._typing = setTimeout(next, speed);
  }

  /* ---------------- Apparitions au défilement ---------------- */
  const onEnter = new Map();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      const fn = onEnter.get(e.target);
      if (fn) fn();
      io.unobserve(e.target);
    });
  }, { threshold: 0.25 });
  const watch = (el, fn) => { if (!el) return; if (fn) onEnter.set(el, fn); io.observe(el); };
  $$(".reveal, .split").forEach((el) => watch(el));
  $$("[data-count]").forEach((el) => watch(el, () => countTo(el, Number(el.dataset.count), 2200)));

  // Rejoue une animation à chaque fois que l'élément revient à l'écran.
  function whileVisible(el, onShow, onHide, threshold = 0.35) {
    new IntersectionObserver(([e]) => { if (e.isIntersecting) onShow(); else if (onHide) onHide(); }, { threshold }).observe(el);
  }

  // Calque pour les effets (pastilles, confettis), en coordonnées de page.
  const fxLayer = document.createElement("div");
  fxLayer.className = "fx-layer";
  document.body.append(fxLayer);

  /* ---------------- Progression : le « p » du logo (et la barre du haut) ---------------- */
  const bar = $(".scroll-progress span"), pBox = $(".p-progress"), pTip = $("#p-tip"), finale = $("#finale");
  const labelled = $$("section[data-label]");
  let ticking = false, lastLabel = "";
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const k = max > 0 ? Math.min(1, scrollY / max) : 0;
      bar.style.transform = `scaleX(${k})`;
      pBox.style.setProperty("--p", k.toFixed(4));
      pBox.classList.toggle("show", scrollY > innerHeight * 0.5);
      pBox.classList.toggle("dark", finale.getBoundingClientRect().top < innerHeight * 0.5);
      let label = labelled[0].dataset.label;
      for (const s of labelled) if (s.getBoundingClientRect().top <= innerHeight * 0.45) label = s.dataset.label;
      if (label !== lastLabel) {
        lastLabel = label;
        pTip.textContent = label;
        if (!reduced) pTip.animate([{ opacity: 0, transform: "translate(-8px, -50%)" }, { opacity: 1, transform: "translate(0, -50%)" }], { duration: 420, easing: "cubic-bezier(.23, 1, .32, 1)" });
      }
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  const glow = $(".cursor-glow");
  addEventListener("pointermove", (e) => { glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; }, { passive: true });

  /* ---------------- HERO : la feuille Excel ---------------- */
  const sheet = $("#sheet");
  const cols = ["", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "AF", "AG", "AH", "AI"];
  const headers = ["", "Nom", "Prénom", "Programme", "Cohorte", "Contrat signé", "Horaire remis", "Droit à l'image", "Heures accumulées", "Heures 2026-S1", "Nombre d'heures V1", "Activités 2026-S1",
    ...Array.from({ length: 13 }, (_, k) => `2026-S1-A${String(k + 1).padStart(2, "0")}`), "A01", "A02", "A03", "A04"];
  const state = STUDENTS.map(() => Array.from({ length: 13 }, () => Math.random() < 0.25));
  const hoursOf = (r) => state[r].reduce((s, on, k) => s + (on ? ACTIVITIES[k % ACTIVITIES.length][1] : 0), 0);
  function renderSheet() {
    let h = `<tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr>`;
    h += `<tr class="hdr"><th>5</th>${headers.slice(1).map((t) => `<td>${t}</td>`).join("")}</tr>`;
    STUDENTS.forEach(([n, p, prog], r) => {
      const prev = (r * 1.75) % 9;
      const cur = hoursOf(r);
      h += `<tr><th>${r + 6}</th><td>${n}</td><td>${p}</td><td>${prog}</td><td>${["2025-S1", "2025-S2", "2026-S1"][r % 3]}</td>` +
        `<td class="yes">oui</td><td>${r % 4 ? "oui" : "non"}</td><td>${r % 5 ? "oui" : "non"}</td><td>${prev}</td>` +
        `<td>${cur}</td><td>${prev + cur}</td><td>${state[r].filter(Boolean).length}</td>` +
        state[r].map((on, k) => `<td class="${on ? "yes" : ""}" data-r="${r}" data-k="${k}">${on ? "oui" : ""}</td>`).join("") +
        state[r].slice(0, 4).map((on) => `<td class="hidden-col">${on ? 1 : 0}</td>`).join("") + `</tr>`;
    });
    sheet.innerHTML = h;
  }
  renderSheet();

  const fxText = $("#fx-text"), fxCell = $("#fx-cell");
  let sheetStep = 0;
  // Rythme légèrement irrégulier (1,1 à 1,7 s) : quelqu'un qui travaille, pas un métronome.
  const jitterLoop = (fn, min, max) => { const run = () => { fn(); setTimeout(run, min + Math.random() * (max - min)); }; setTimeout(run, min); };
  jitterLoop(() => {
    const r = Math.floor(Math.random() * STUDENTS.length);
    const k = Math.floor(Math.random() * 13);
    state[r][k] = !state[r][k];
    renderSheet();
    const cell = sheet.querySelector(`td[data-r="${r}"][data-k="${k}"]`);
    if (cell) cell.classList.add("flash");
    if (sheetStep % 3 === 2) {
      fxCell.textContent = `I${r + 6}`;
      typeInto(fxText, `=MMULT(AF${r + 6}:AY${r + 6};TRANSPOSE($L$2:$AE$2))`, 30);
    } else {
      fxCell.textContent = `${cols[12 + k] || "L"}${r + 6}`;
      typeInto(fxText, state[r][k] ? "oui" : "", 120);
    }
    sheet.style.transform = sheetStep % 6 >= 3 ? "translateX(-560px)" : "translateX(0)";
    sheetStep++;
  }, 1100, 1700);

  // Messages Teams et courriels qui s'accumulent
  const toasts = $("#toasts"), inbox = $("#inbox-count");
  let unread = 0;
  jitterLoop(() => {
    const [n, p] = pick(STUDENTS);
    const [a] = pick(ACTIVITIES);
    const teams = Math.random() < 0.55;
    const text = teams
      ? pick([`Salut ! Est-ce qu'il reste de la place pour « ${a} » ?`, "Il me reste combien d'heures pour mon volet ?", `Oui je veux m'inscrire à « ${a} » 🙂`, "Tu as vu mon message de lundi ?"])
      : pick([`Re: Inscription — ${a}`, `Re: Re: Confirmation — ${a}`, "Re: Mes heures du parcours", `Re: Rappel — ${a}`]);
    const t = document.createElement("div");
    t.className = `toast${teams ? " teams" : ""}`;
    t.innerHTML = `<b>${teams ? "💬 Teams" : "✉ Courriel"} · ${p} ${n}</b>${text}`;
    toasts.prepend(t);
    while (toasts.children.length > 4) toasts.lastChild.remove();
    inbox.textContent = ++unread;
  }, 1100, 2600);

  /* ---------------- Passer en 2026 ---------------- */
  const year = $("#year"), rollA = $("#roll-a"), rollB = $("#roll-b"), wipe = $(".wipe"), veil = $(".veil");
  let rolling = false;
  function setYear(y, last = false) {
    const s = String(y);
    const tick = (el) => { el.classList.remove("tick", "last"); void el.offsetWidth; el.classList.add("tick"); el.classList.toggle("last", last); };
    if (rollA.textContent !== s[2]) { rollA.textContent = s[2]; tick(rollA); }
    rollB.textContent = s[3]; tick(rollB);
  }
  function resetYear() { year.classList.remove("now"); rollA.textContent = "0"; rollB.textContent = "6"; }
  // Rideau bleu qui s'ouvre depuis (x, y) ; « then » s'exécute quand l'écran est couvert.
  function runWipe(x, y, then) {
    wipe.style.setProperty("--x", x + "px");
    wipe.style.setProperty("--y", y + "px");
    wipe.classList.remove("run"); void wipe.offsetWidth; wipe.classList.add("run");
    setTimeout(then, reduced ? 0 : 650);
  }
  // Fondu crème pour sauter loin dans la page sans défilement visible.
  async function veilJump(y) {
    if (!reduced) { veil.classList.add("on"); await sleep(520); }
    scrollTo({ top: y, behavior: "instant" });
    await sleep(60);
    veil.classList.remove("on");
  }
  function go2026(e) {
    if (rolling) return;
    rolling = true;
    const btn = $("#go-2026").getBoundingClientRect();
    const x = e && e.clientX ? e.clientX : btn.left + btn.width / 2;
    const y = e && e.clientY ? e.clientY : btn.top + btn.height / 2;
    // Compteur comme un odomètre : démarre doucement, file au milieu, ralentit sur les dernières années.
    // Délai entre deux années : ~120 ms aux extrémités, ~35 ms au milieu (profil en cloche inversée).
    const N = 20;
    const delayAt = (i) => 35 + 90 * Math.pow(1 - Math.sin(Math.PI * i / (N - 1)), 2);
    let yv = 2006;
    const step = () => {
      yv++;
      const last = yv >= 2026;
      setYear(yv, last);
      if (last) {
        year.classList.add("now");
        setTimeout(() => runWipe(x, y, () => scrollTo({ top: $("#now").offsetTop, behavior: "instant" })), reduced ? 0 : 280);
        setTimeout(() => { rolling = false; }, 1900);
        return;
      }
      setTimeout(step, reduced ? 0 : delayAt(yv - 2006));
    };
    step();
  }
  $("#go-2026").addEventListener("click", go2026);
  $("#restart").addEventListener("click", () => { resetYear(); veilJump(0); });

  /* ---------------- Bandeau défilant ---------------- */
  const names = ACTIVITIES.map(([a]) => `<span>${a}</span>`).join("");
  $("#marquee").innerHTML = names + names;

  /* ---------------- 01 Fiabilité : les heures volent dans l'anneau ---------------- */
  const formula = $("#formula");
  const list = $("#activity-list"), ringFg = $("#ring-fg"), ringHours = $("#ring-hours"), ring = $("#ring"), doneMsg = $("#done-msg");
  // 6 h déjà accumulées aux sessions précédentes + 15 h d'activités = volet 1 (20 h) complété.
  const DEMO = [ACTIVITIES[3], ACTIVITIES[4], ACTIVITIES[8], ACTIVITIES[1], ACTIVITIES[2]];
  const BASE = 6, CIRC = 326.7, GOAL = 20;
  list.innerHTML = `<li class="base"><span class="box">✓</span><span class="name">Heures des sessions précédentes</span><span class="h">${BASE} h</span></li>` +
    DEMO.map(([a, h]) => `<li data-h="${h}"><span class="box">✓</span><span class="name">${a}</span><span class="h">${fmtH(h)} h</span></li>`).join("");

  let shownTotal = BASE, lastTotal = BASE, hoursRaf;
  function tweenHours(from, to) {
    cancelAnimationFrame(hoursRaf);
    if (reduced || from === to) { ringHours.textContent = fmtH(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 500);
      ringHours.textContent = fmtH(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) hoursRaf = requestAnimationFrame(step);
    };
    hoursRaf = requestAnimationFrame(step);
  }
  function updateRing() {
    const total = BASE + $$("li.on[data-h]", list).reduce((s, li) => s + Number(li.dataset.h), 0);
    tweenHours(shownTotal, total);
    shownTotal = total;
    ringFg.style.strokeDashoffset = CIRC * (1 - Math.min(total, GOAL) / GOAL);
    ring.classList.toggle("full", total >= GOAL);
    doneMsg.classList.toggle("show", total >= GOAL);
    if (total >= GOAL && lastTotal < GOAL) celebrate();
    lastTotal = total;
  }
  function bump() { ring.classList.remove("bump"); void ring.offsetWidth; ring.classList.add("bump"); }

  // Une pastille « +3,5 h » part de la ligne cochée et vole en arc jusqu'au centre de l'anneau.
  function flyHours(li) {
    const from = $(".h", li).getBoundingClientRect(), to = ring.getBoundingClientRect();
    // Deux couches pour une vraie trajectoire de lancer :
    // la couche externe avance en X (ease-in-out), la pastille monte en Y (ease-out) puis retombe (ease-in, la gravité).
    const mover = document.createElement("span");
    mover.className = "fly-mover";
    const chip = document.createElement("span");
    chip.className = "fly-chip";
    chip.textContent = `+${fmtH(Number(li.dataset.h))} h`;
    mover.append(chip);
    fxLayer.append(mover);
    const w = chip.offsetWidth, h = chip.offsetHeight;
    const x0 = from.left + from.width / 2 + scrollX - w / 2, y0 = from.top + from.height / 2 + scrollY - h / 2;
    const dx = to.left + to.width / 2 + scrollX - w / 2 - x0, dy = to.top + to.height / 2 + scrollY - h / 2 - y0;
    mover.style.left = x0 + "px";
    mover.style.top = y0 + "px";
    const DUR = 950, apex = Math.min(0, dy) - 80;
    mover.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }],
      { duration: DUR, easing: "cubic-bezier(.45, .05, .55, .95)", fill: "forwards" });
    const anim = chip.animate([
      { transform: "translateY(0) scale(.7)", opacity: 0, easing: "cubic-bezier(.33, 1, .68, 1)" },
      { transform: "translateY(-10px) scale(1.08)", opacity: 1, offset: 0.12, easing: "cubic-bezier(.33, 1, .68, 1)" },
      { transform: `translateY(${apex}px) scale(1)`, opacity: 1, offset: 0.45, easing: "cubic-bezier(.32, 0, .67, 0)" },
      { transform: `translateY(${dy}px) scale(.4)`, opacity: 0.2 },
    ], { duration: DUR, fill: "forwards" });
    return new Promise((res) => {
      let done = false;
      const end = () => { if (done) return; done = true; mover.remove(); res(); };
      anim.onfinish = end;
      setTimeout(end, DUR + 200); // filet de sécurité si l'onglet est en arrière-plan
    });
  }
  function setActivity(li, on) {
    li.classList.toggle("on", on);
    if (on && !reduced) flyHours(li).then(() => { updateRing(); bump(); });
    else updateRing();
  }

  // Confettis aux couleurs PRE quand le volet atteint 20 h.
  function celebrate() {
    if (reduced) return;
    const r = ring.getBoundingClientRect();
    const cx = r.left + r.width / 2 + scrollX, cy = r.top + r.height / 2 + scrollY;
    const colors = ["#1a6eb6", "#f7a813", "#b9d4ee", "#0d4875", "#ffd36b"];
    const parts = Array.from({ length: 70 }, (_, i) => {
      const el = document.createElement("i");
      el.className = "confetti";
      el.style.background = colors[i % colors.length];
      el.style.width = 6 + Math.random() * 6 + "px";
      el.style.height = 8 + Math.random() * 10 + "px";
      if (i % 4 === 0) el.style.borderRadius = "50%";
      fxLayer.append(el);
      const a = Math.random() * Math.PI * 2, v = 5 + Math.random() * 10;
      return { el, x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 7, rot: Math.random() * 360, vr: (Math.random() - 0.5) * 24 };
    });
    const t0 = performance.now();
    const step = (t) => {
      const k = (t - t0) / 1000;
      parts.forEach((p) => {
        p.vy += 0.35; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rot}deg)`;
        p.el.style.opacity = Math.max(0, 1 - k / 1.8);
      });
      if (k < 1.8) requestAnimationFrame(step);
      else parts.forEach((p) => p.el.remove());
    };
    requestAnimationFrame(step);
  }

  // Démo automatique tant que personne ne touche, seulement quand la section est à l'écran.
  let userTouched = false, demoIdx = 0, fiabVisible = false;
  list.addEventListener("click", (e) => {
    const li = e.target.closest("li[data-h]");
    if (!li) return;
    userTouched = true;
    setActivity(li, !li.classList.contains("on"));
  });
  function clearDemo() {
    $$("li[data-h]", list).forEach((li) => li.classList.remove("on"));
    demoIdx = 0;
    updateRing();
  }
  function autoDemo() {
    if (userTouched || !fiabVisible) return;
    const items = $$("li[data-h]", list);
    if (demoIdx < items.length) setActivity(items[demoIdx], true);
    if (++demoIdx >= items.length + 3) clearDemo(); // pause sur « volet complété », puis on recommence
  }
  updateRing();
  setInterval(autoDemo, 1600);
  whileVisible($("#fiabilite .pillar-grid"), () => {
    fiabVisible = true;
    typeInto(formula, formula.dataset.text, 55);
    if (!userTouched) clearDemo();
  }, () => { fiabVisible = false; });

  /* ---------------- 02 Autonomie : « 3 jours plus tard… » face à la fiche élève toujours à jour ---------------- */
  // Côté 2026, on montre seulement ce que PRE affiche vraiment à l'élève : son volet et ses heures
  // (pas d'avis « volet complété » : ils n'existent pas encore pour les élèves).
  const chat = $("#chat"), secPill = $("#sec-pill"), secHours = $("#sec-hours"), secBar = $("#sec-bar"), newAct = $("#new-act");
  let autoTimers = [];
  const later = (ms, fn) => autoTimers.push(setTimeout(fn, ms));
  function addBubble(cls, html, stamp) {
    const p = document.createElement("p");
    p.className = `bubble ${cls}`;
    p.innerHTML = html + (stamp ? `<small>${stamp}</small>` : "");
    chat.append(p);
    return p;
  }
  const addTyping = () => addBubble("them typing", "<i></i><i></i><i></i>");
  function addCalendar() {
    const row = document.createElement("div");
    row.className = "cal-row";
    row.innerHTML = `<div class="cal"><span class="cal-day">LUN</span><b class="cal-num">9</b></div><span class="cal-label">3 jours plus tard…</span>`;
    chat.append(row);
    const cal = $(".cal", row), day = $(".cal-day", row), num = $(".cal-num", row);
    [["MAR", 10], ["MER", 11], ["JEU", 12]].forEach(([d, n], i) => later(450 * (i + 1), () => {
      day.textContent = d;
      num.textContent = n;
      if (!reduced) cal.animate([{ transform: "rotateX(-90deg)" }, { transform: "rotateX(0)" }], { duration: 380, easing: "cubic-bezier(.34, 1.4, .64, 1)" }); // léger dépassement, comme une page de calendrier qui claque
    }));
    later(1500, () => row.classList.add("done"));
  }
  // Heures du volet 1 : 17,5 h, puis 20 h quand la présence à « Ma thèse en 180 secondes » est confirmée.
  const SEC_MAX = 20;
  let secRaf;
  function setSection(hours, animate) {
    secBar.style.width = `${(hours / SEC_MAX) * 100}%`;
    cancelAnimationFrame(secRaf);
    const from = Number(secHours.dataset.h || 0);
    secHours.dataset.h = hours;
    if (!animate || reduced) { secHours.textContent = `${fmtH(hours)}h/${SEC_MAX}h`; return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 900);
      secHours.textContent = `${fmtH(from + (hours - from) * (1 - Math.pow(1 - k, 3)))}h/${SEC_MAX}h`;
      if (k < 1) secRaf = requestAnimationFrame(step);
    };
    secRaf = requestAnimationFrame(step);
  }
  function playAutonomie() {
    autoTimers.forEach(clearTimeout);
    autoTimers = [];
    chat.innerHTML = "";
    newAct.classList.remove("show");
    secBar.style.width = "0";
    secHours.dataset.h = 17.5;
    secHours.textContent = `17,5h/${SEC_MAX}h`;
    let typing;
    later(250, () => setSection(17.5, false));
    later(300, () => addBubble("me", "Salut ! Il me reste combien d'heures pour finir mon volet ?", "Lun. 9 h 02"));
    later(1500, () => addBubble("them", "Je regarde dans le fichier et je te reviens…"));
    // 2026 : la présence est confirmée, la fiche de l'élève est déjà à jour.
    later(2300, () => {
      newAct.classList.add("show");
      setSection(20, true);
      secPill.classList.remove("flash"); void secPill.offsetWidth; secPill.classList.add("flash");
    });
    later(2700, () => { typing = addTyping(); });
    later(4700, () => { if (typing) typing.remove(); addCalendar(); });
    later(7000, () => addBubble("me", "Allô ? Toujours pas de nouvelles… 😅", "Jeu. 16 h 47"));
    later(8200, () => addTyping());
  }
  whileVisible($("#autonomie .pillar-grid"), playAutonomie, null, 0.4);

  /* ---------------- 03 Temps ---------------- */
  watch($("#equation"), () => $("#equation").classList.add("go"));
  watch($("#days"), () => $("#days").classList.add("go"));
  const inS = $("#in-students"), inA = $("#in-acts");
  function calc() {
    const s = Number(inS.value), a = Number(inA.value);
    $("#out-students").textContent = s;
    $("#out-acts").textContent = a;
    const msgs = s * a;                 // un message (Teams ou courriel) par élève et par activité
    const cells = s * a;                // une présence à saisir par élève et par activité
    const questions = s * 3;            // « il me reste combien d'heures ? »
    const minutes = msgs * 1 + cells / 3 + questions * 1;
    countTo($("#r-msg"), msgs, 900);
    countTo($("#r-cells"), cells, 900);
    countTo($("#r-hours"), minutes / 60, 900);
  }
  inS.addEventListener("input", calc);
  inA.addEventListener("input", calc);
  watch($(".calc"), calc);

  /* ---------------- Galerie ---------------- */
  const slides = $$(".slide"), caps = $$(".cap"), url = $("#car-url");
  let cur = 0, carTimer;
  function show(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("on", k === cur));
    caps.forEach((c, k) => { c.classList.remove("on"); if (k === cur) { void c.offsetWidth; c.classList.add("on"); } });
    url.textContent = slides[cur].dataset.url;
  }
  function startCarousel() { clearInterval(carTimer); carTimer = setInterval(() => show(cur + 1), 6000); }
  caps.forEach((c) => c.addEventListener("click", () => { show(Number(c.dataset.i)); startCarousel(); }));
  watch($("#carousel"), () => { show(0); startCarousel(); });

  /* ---------------- Visite guidée automatique (mode kiosque) ---------------- */
  // Après un moment sans interaction, le site se présente tout seul, section par section, puis recommence.
  const badge = $("#tour-badge");
  // Le curseur glisse comme une main qui le pousse : accélère, puis freine en approchant de 160.
  function sweepSliders() {
    const FROM = 40, TO = 160, DUR = 3200, t0 = performance.now();
    inS.value = FROM; calc();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / DUR);
      const e = k < 0.5 ? 8 * k ** 4 : 1 - Math.pow(-2 * k + 2, 4) / 2;
      inS.value = Math.round(FROM + (TO - FROM) * e); calc();
      if (k < 1 && touring) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const TOUR = [
    { sel: "#top", dwell: 9000 },
    { sel: "#before", dwell: 8000, top: true },
    { sel: "#now .wrap", dwell: 5000, wipe: true },
    { sel: "#fiabilite .pillar-grid", dwell: 13000 },
    { sel: "#autonomie .pillar-grid", dwell: 11000 },
    { sel: "#temps .center", dwell: 5000 },
    { sel: "#temps .calc", dwell: 8000, enter: sweepSliders },
    { sel: "#days", dwell: 5000 },
    { sel: "#gallery .wrap", dwell: 15000 },
    { sel: "#finale .wrap", dwell: 7000 },
  ];
  let touring = false, tourId = 0, scrollRaf;
  function targetY(el, alignTop) {
    const r = el.getBoundingClientRect();
    const top = r.top + scrollY;
    if (alignTop) return top;
    return r.height < innerHeight * 0.92 ? top - (innerHeight - r.height) / 2 : top - 40;
  }
  function glideTo(y, alive, dur) {
    cancelAnimationFrame(scrollRaf);
    const y0 = scrollY;
    const d = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)) - y0;
    // Durée proportionnelle à la distance : un petit pas est vif, un grand trajet prend son temps.
    if (dur == null) dur = Math.min(2200, Math.max(900, 700 + Math.abs(d) * 0.9));
    if (reduced || Math.abs(d) < 2) { scrollTo({ top: y0 + d, behavior: "instant" }); return Promise.resolve(); }
    const t0 = performance.now();
    return new Promise((res) => {
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        scrollTo({ top: y0 + d * e, behavior: "instant" });
        if (k < 1 && alive()) scrollRaf = requestAnimationFrame(step);
        else res();
      };
      scrollRaf = requestAnimationFrame(step);
    });
  }
  async function runTour(id) {
    const alive = () => touring && id === tourId;
    while (alive()) {
      for (const step of TOUR) {
        if (!alive()) return;
        const el = $(step.sel);
        if (step.sel === "#top") {
          resetYear();
          if (scrollY > 10) await veilJump(0);
        } else if (step.wipe) {
          await new Promise((r) => runWipe(innerWidth / 2, innerHeight / 2, () => { scrollTo({ top: targetY(el), behavior: "instant" }); r(); }));
        } else {
          await glideTo(targetY(el, step.top), alive);
        }
        if (!alive()) return;
        if (step.enter) step.enter();
        await sleep(step.dwell);
      }
    }
  }
  function startTour() {
    if (touring) return;
    clearTimeout(idle);
    touring = true;
    userTouched = false; // la démo Fiabilité se rejoue
    badge.classList.add("show");
    runTour(++tourId);
  }
  function stopTour() {
    if (!touring) return;
    touring = false;
    cancelAnimationFrame(scrollRaf);
    badge.classList.remove("show");
  }

  const IDLE_MS = 40000;       // sans interaction pendant 40 s : la visite démarre
  const FIRST_IDLE_MS = 20000; // au lancement du site : après 20 s
  let idle;
  function resetIdle(ms = IDLE_MS) { clearTimeout(idle); idle = setTimeout(startTour, ms); }
  function onUser() { stopTour(); resetIdle(); }
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach((ev) => addEventListener(ev, onUser, { passive: true }));
  addEventListener("pointermove", (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) onUser(); }, { passive: true });
  resetIdle(FIRST_IDLE_MS);

  // Raccourcis pour tester sur le stand : T lance la visite tout de suite.
  addEventListener("keydown", (e) => { if (e.key === "t" || e.key === "T") setTimeout(startTour, 0); });
})();
