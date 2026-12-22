// Scroll-driven animation engine. One update() reads scroll position and writes
// transforms, opacities and theme colours. No dependencies.
//
// Desktop: pinned sections are laid out on a 1208x720 frame that is scaled to fit
// the viewport. Phones (<900px) and prefers-reduced-motion get a static layout
// (html.static): only the theme flip, rail and clock run.

const FRAME_W = 1208;
const FRAME_H = 720;
const RAIL_W = 72;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`; };
const mixA = (a: string, b: string, t: number, al: number) => { const A = hex(a), B = hex(b); return `rgba(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")},${al})`; };

const L = { bg: "#F3F0E8", ink: "#141414", acc: "#D9480F", card: "#FAF8F3" };
const D = { bg: "#0E0E0E", ink: "#EDEAE2", acc: "#FF5A1F", card: "#151515" };
const O = { bg: "#FF5A1F", ink: "#0E0E0E" };
const GLY = "!<>-_\\/[]{}=+*^?#01ABCDEFX";
const PIVOT_TEXT = "in how things break.";
const CTF_TEXT = "$ ctf --log   OverTheWire Bandit ▸ Hack The Box ▸ PortSwigger Academy   // ongoing";

function scramble(str: string, amt: number, seed: number) {
  return str.split("").map((c, i) => {
    if (c === " " || c === ".") return c;
    const h = Math.abs(Math.sin((i + 1) * 91.7 + seed * 13.1)) * 1e4;
    return h % 1 < amt ? GLY[Math.floor(h) % GLY.length] : c;
  }).join("");
}
function absTop(el: HTMLElement | null) { let t = 0; while (el) { t += el.offsetTop; el = el.offsetParent as HTMLElement | null; } return t; }
function istClock() {
  return new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour12: false });
}

export function startScrollEngine() {
  const doc = document.documentElement;
  const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T;
  const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(document.querySelectorAll(s)) as T[];

  const mqMobile = window.matchMedia("(max-width: 900px)");
  const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isStatic = () => mqMobile.matches || mqReduce.matches;

  const ids = ["#s-hero", "#s-about", "#s-ai", "#s-pivot", "#s-sec", "#s-conv", "#s-pap", "#s-contact"];
  const secs = ids.map((s) => $(s));
  const el = {
    railLinks: $$("#idx a"), clock: $("#clock"), cClock: $("#cClock"), prog: $("#prog"),
    heroSpans: $$("#heroText .ln span"), heroRule: $("#heroRule"), intro: $("#intro"), heroBottom: $("#heroBottom"),
    heroTop: $("#hero .top"), cue: $("#cue"),
    abTop: $("#abTop"), abPara: $("#abPara"), cols: $$(".col"), toolChips: $$("#tools span"), now: $("#now"),
    aiHead: $("#aiHead"), track: $("#track"), panels: $$(".panel"), aiFill: $("#aiFill"), aiCount: $("#aiCount"),
    pvt: $("#pvt"), pv1: $("#pv1"), pv2: $("#pv2"), scan: $("#scan"), slices: $("#slices"),
    rv: $$(".rv"), terms: $$(".term").map((box) => ({ box, lines: Array.from(box.querySelectorAll<HTMLElement>(".l")) })), jsStack: $("#jsStack"), ctf: $("#ctf"),
    lightHalf: $("#lightHalf"), cvHead: $("#cvHead"), cvTitle: $("#cvTitle"), cvSub: $("#cvSub"),
    agent: $<SVGGElement>("#agent"), tools2: $<SVGGElement>("#tools2"), xmark: $<SVGGElement>("#xmark"),
    edges: ["#e0", "#e1", "#e2", "#e3", "#e4"].map((s) => $<SVGPathElement>(s)),
    warden: $("#warden"), evalline: $("#evalline"), praetor: $("#praetor"),
    cHead: $("#cHead"), email: $("#email"), emailU: $("#emailU"), cline: $("#cline"), links: $("#links"), cBottom: $("#cBottom"),
  };
  const edgeLen = el.edges.map((p) => p.getTotalLength());
  const edgeDashed = el.edges.map((p) => !!p.getAttribute("stroke-dasharray"));

  let mode: "anim" | "static" = "anim";
  let rvTops: number[] = [];
  let termTops: number[] = [];
  let stackTop = 0, ctfTop = 0;
  const t0 = performance.now();
  let raf = 0;

  function layout() {
    mode = isStatic() ? "static" : "anim";
    doc.classList.toggle("static", mode === "static");
    doc.classList.toggle("anim", mode === "anim");
    secs.forEach((s) => { s.style.height = mode === "anim" && s.dataset.h ? `${s.dataset.h}vh` : ""; });
    if (mode === "static") clearInline();
    const w = window.innerWidth - (mqMobile.matches ? 0 : RAIL_W), h = window.innerHeight;
    const s = Math.min(w / FRAME_W, h / FRAME_H);
    doc.style.setProperty("--s", String(s));
    doc.style.setProperty("--ox", `${(w - FRAME_W * s) / 2}px`);
    doc.style.setProperty("--oy", `${(h - FRAME_H * s) / 2}px`);
    measure();
  }
  function measure() {
    // read positions without transforms applied
    el.rv.forEach((e) => { e.style.transform = ""; });
    rvTops = el.rv.map((e) => absTop(e));
    termTops = el.terms.map((t) => absTop(t.box)); stackTop = absTop(el.jsStack); ctfTop = absTop(el.ctf);
  }
  function clearInline() {
    const touched: (HTMLElement | SVGElement)[] = [
      ...el.heroSpans, el.intro, el.heroBottom, el.heroTop, el.cue, el.abTop, el.abPara, ...el.cols, ...el.toolChips, el.now,
      el.aiHead, el.track, el.pvt, el.pv1, el.scan, ...el.rv, ...el.terms.flatMap((t) => t.lines), ...(Array.from(el.jsStack.children) as HTMLElement[]),
      el.cvHead, el.cvTitle, el.cvSub, el.agent, el.tools2, el.xmark, el.warden, el.evalline, el.praetor,
      el.cHead, el.email, el.cline, el.links, el.cBottom,
    ];
    touched.forEach((n) => { n.style.opacity = ""; n.style.transform = ""; });
    [el.heroRule, el.aiFill, el.lightHalf, el.emailU].forEach((n) => { n.style.width = ""; });
    el.edges.forEach((p) => { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; p.style.clipPath = ""; });
    el.pv2.textContent = PIVOT_TEXT; el.pv2.style.textShadow = ""; el.pv2.style.color = "";
    el.slices.innerHTML = "";
    el.ctf.textContent = CTF_TEXT;
  }
  const prog = (s: HTMLElement) => clamp((window.scrollY - s.offsetTop) / Math.max(1, s.offsetHeight - window.innerHeight));

  function update() {
    const T = (performance.now() - t0) / 1000;
    const vh = window.innerHeight, sy = window.scrollY;
    const [pH, pB, pA, pP, pS, pC, , pK] = secs.map(prog);
    void pS;

    // theme: light → dark at the pivot, dark → orange at contact (anim mode only)
    const td = mode === "anim" ? ss(0.44, 0.53, pP) : (sy >= secs[3].offsetTop - vh * 0.4 ? 1 : 0);
    const to = mode === "anim" ? ss(0.08, 0.45, pK) : 0;
    let bg = mix(L.bg, D.bg, td), ink = mix(L.ink, D.ink, td), acc = mix(L.acc, D.acc, td);
    if (to > 0) { bg = mix(D.bg, O.bg, to); ink = mix(D.ink, O.ink, to); acc = mix(D.acc, O.ink, to); }
    const r = doc.style;
    r.setProperty("--bg", bg); r.setProperty("--ink", ink); r.setProperty("--accent", acc);
    r.setProperty("--card", mix(L.card, D.card, td));
    r.setProperty("--muted", to > 0 ? mixA(D.ink, O.ink, to, 0.62) : mixA(L.ink, D.ink, td, 0.58));
    r.setProperty("--line", to > 0 ? mixA(D.ink, O.ink, to, 0.22) : mixA(L.ink, D.ink, td, 0.16));

    // rail + clock
    let si = 0; secs.forEach((s, i) => { if (s.offsetTop - vh * 0.5 <= sy) si = i; });
    const idx = [0, 1, 2, 3, 3, 4, 5, 6][si];
    el.railLinks.forEach((a, i) => a.classList.toggle("on", i === idx));
    const clock = istClock();
    el.clock.textContent = `${clock} IST`;
    el.cClock.textContent = `${clock} in Chennai`;
    el.prog.style.height = `${(sy / Math.max(1, document.body.scrollHeight - vh)) * 100}%`;
    if (mode === "static") return;

    // hero
    el.heroSpans.forEach((s, i) => {
      const a = easeOut(clamp((T - 0.2 - i * 0.18) / 0.8));
      const out = ss(0.15 + i * 0.08, 0.7 + i * 0.08, pH);
      s.style.transform = `translateY(${(1 - a) * 110 - out * 110}%)`;
    });
    el.heroRule.style.width = `${easeOut(clamp((T - 0.7) / 0.9)) * (1 - ss(0.2, 0.7, pH)) * 1112}px`;
    const bo = easeOut(clamp((T - 1) / 0.6)) * (1 - ss(0.1, 0.5, pH));
    el.intro.style.opacity = String(bo); el.intro.style.transform = `translateY(${(1 - bo) * 12}px)`;
    el.heroBottom.style.opacity = String(bo);
    el.heroTop.style.opacity = String(easeOut(clamp(T / 0.6)) * (1 - ss(0.3, 0.7, pH)));
    el.cue.style.transform = `translateY(${Math.sin(T * 4) * 3}px)`;

    // about
    el.abTop.style.opacity = String(ss(0, 0.12, pB));
    const ap = ss(0.02, 0.16, pB);
    el.abPara.style.opacity = String(ap); el.abPara.style.transform = `translateY(${(1 - ap) * 40}px)`;
    el.cols.forEach((c, i) => { const k = easeOut(clamp((pB - 0.14 - i * 0.07) / 0.14)); c.style.opacity = String(k); c.style.transform = `translateY(${(1 - k) * 40}px)`; });
    el.toolChips.forEach((t, i) => { t.style.opacity = String(clamp((pB - 0.36 - i * 0.018) / 0.04)); });
    const nw = ss(0.62, 0.72, pB);
    el.now.style.opacity = String(nw); el.now.style.transform = `translateY(${(1 - nw) * 20}px)`;

    // build track
    const hIn = ss(0, 0.1, pA);
    el.aiHead.style.opacity = String(hIn);
    const tp = ss(0.08, 0.95, pA), np = el.panels.length, tw = np * 500 + (np - 1) * 28, vis = FRAME_W - 96;
    el.track.style.transform = `translateX(${(1 - ss(0, 0.12, pA)) * 300 - tp * (tw - vis)}px)`;
    el.track.style.opacity = String(hIn);
    el.aiFill.style.width = `${tp * 100}%`;
    el.aiCount.textContent = `0${Math.min(np, 1 + Math.floor(tp * (np - 0.001)))} / 0${np}`;

    // pivot
    const pvIn = ss(0, 0.18, pP);
    el.pvt.style.opacity = String(pvIn); el.pv1.style.transform = `translateY(${(1 - pvIn) * 40}px)`;
    const g = clamp(1 - Math.abs(pP - 0.48) / 0.14);
    el.pv2.textContent = scramble(PIVOT_TEXT, g * 0.55, Math.floor(pP * 60));
    const dx = g * 10 * Math.sin(pP * 90);
    el.pv2.style.textShadow = g > 0 ? `${dx}px 0 ${acc}, ${-dx}px 0 #2EC4B6` : "none";
    el.pv2.style.color = td > 0.5 ? acc : ink;
    el.scan.style.top = `${ss(0.34, 0.62, pP) * 110 - 5}%`; el.scan.style.opacity = g > 0 ? "1" : "0";
    let sl = "";
    if (g > 0.05) for (let i = 0; i < 6; i++) {
      const h = Math.abs(Math.sin(i * 7.3 + Math.floor(pP * 40) * 3.1));
      if (h < g * 0.8) sl += `<div style="top:${(h * 97) % 100}%;height:${2 + h * 10}px;opacity:${0.25 + g * 0.5};transform:translateX(${(h - 0.5) * 80}px)"></div>`;
    }
    el.slices.innerHTML = sl;

    // normal-flow reveals
    el.rv.forEach((e, i) => {
      const k = easeOut(clamp((vh * 0.95 - (rvTops[i] - sy)) / (vh * 0.35)));
      e.style.opacity = String(k); e.style.transform = `translateY(${(1 - k) * 50}px)`;
    });
    el.terms.forEach((t, n) => {
      const vt = termTops[n] - sy;
      t.lines.forEach((l, i) => { l.style.opacity = String(clamp((vh * 0.75 - vt) / 40 - i * 1.2)); });
    });
    const sp = clamp((vh - (stackTop - sy)) / (vh + 470));
    (el.jsStack.children[0] as HTMLElement).style.transform = `translateY(${(0.5 - sp) * 40}px)`;
    (el.jsStack.children[1] as HTMLElement).style.transform = `translateY(${(0.5 - sp) * -70}px) rotate(1.5deg)`;
    const ct = ctfTop - sy;
    el.ctf.innerHTML = CTF_TEXT.slice(0, Math.floor(clamp((vh * 0.9 - ct) / 250) * CTF_TEXT.length))
      + (ct < vh * 0.9 ? `<span class="cur" style="opacity:${Math.floor(T * 2) % 2 ? 1 : 0.2}"></span>` : "");

    // WARDEN
    // light half grows from the viewport's left edge to its centre (frame x = 604)
    const scale = parseFloat(doc.style.getPropertyValue("--s")) || 1;
    const ox = parseFloat(doc.style.getPropertyValue("--ox")) || 0;
    const leftEdge = -ox / scale;
    el.lightHalf.style.width = `${3000 + leftEdge + (FRAME_W / 2 - leftEdge) * ss(0, 0.18, pC)}px`;
    el.cvHead.style.opacity = String(ss(0.05, 0.15, pC));
    const tt = ss(0.08, 0.24, pC);
    el.cvTitle.style.opacity = String(tt); el.cvTitle.style.transform = `translateY(${(1 - tt) * 50}px)`;
    el.cvSub.style.opacity = String(ss(0.18, 0.28, pC));
    el.agent.style.opacity = String(ss(0.26, 0.34, pC));
    const ranges: [number, number][] = [[0.3, 0.42], [0.52, 0.6], [0.54, 0.62], [0.58, 0.66], [0.56, 0.64]];
    el.edges.forEach((p, i) => {
      const k = ss(ranges[i][0], ranges[i][1], pC);
      if (edgeDashed[i]) p.style.clipPath = `inset(0 ${(1 - k) * 100}% 0 0)`;
      else { p.style.strokeDasharray = String(edgeLen[i]); p.style.strokeDashoffset = String(edgeLen[i] * (1 - k)); }
    });
    const w = easeOut(ss(0.4, 0.48, pC));
    el.warden.style.opacity = String(w); el.warden.style.transform = `scale(${0.85 + 0.15 * w})`;
    el.tools2.style.opacity = String(ss(0.46, 0.54, pC));
    el.xmark.style.opacity = String(ss(0.64, 0.68, pC));
    el.evalline.style.opacity = String(ss(0.7, 0.78, pC));
    el.praetor.style.opacity = String(ss(0.78, 0.86, pC));

    // contact
    const cIn = ss(0, 0.2, pK);
    el.cHead.style.opacity = String(cIn);
    el.email.style.opacity = String(cIn); el.email.style.transform = `translateY(${(1 - cIn) * 60}px)`;
    el.emailU.style.width = `${ss(0.2, 0.5, pK) * 100}%`;
    el.cline.style.opacity = String(ss(0.3, 0.45, pK));
    el.links.style.opacity = String(ss(0.38, 0.5, pK));
    el.cBottom.style.opacity = String(ss(0.42, 0.55, pK));
  }

  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
  const onResize = () => { layout(); update(); };

  layout(); update();
  // run every frame for the intro, then tick for the clock and cursor blink
  const introEnd = t0 + 2500;
  const introLoop = () => { update(); if (performance.now() < introEnd) requestAnimationFrame(introLoop); };
  requestAnimationFrame(introLoop);
  const tick = window.setInterval(update, 500);

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", onResize);
  mqMobile.addEventListener("change", onResize);
  mqReduce.addEventListener("change", onResize);
  window.addEventListener("load", onResize);
  document.fonts?.ready.then(onResize);
  document.querySelectorAll("img").forEach((img) => { if (!img.complete) img.addEventListener("load", onResize, { once: true }); });

  return () => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", onResize);
    mqMobile.removeEventListener("change", onResize);
    mqReduce.removeEventListener("change", onResize);
    window.removeEventListener("load", onResize);
    window.clearInterval(tick);
    if (raf) cancelAnimationFrame(raf);
  };
}
