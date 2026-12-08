/* Build-your-bowl engine: imperative DOM + pointer logic, scoped to one root element. */
import { egp } from "@/lib/format";

/* ---------- assets ---------- */
const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
const H = (file: string, w: number) =>
  "https://images.higgs.ai/?default=1&output=webp&url=" + encodeURIComponent(CDN + file) + "&w=" + w + "&q=86";
export const SHEET = {
  bg: H("hf_20261114_042539_bee90308-05ef-4b87-a91f-6b86c7e02f94.png", 2400),
  tr: H("hf_20261114_042539_ad6880ac-f262-4716-90ed-24c287232feb.png", 1500),
  pl: H("hf_20261114_042538_7987a8aa-885b-4db2-a664-50e7ee9fb13f.png", 1500),
  bw: H("hf_20261114_042538_efc215bc-128e-481e-a1e2-3d026dd6ab81.png", 1500),
  bt: H("hf_20261114_042538_a703fa03-9bb4-49d9-be23-1bde093c65c4.png", 1500),
  sd: H("hf_20261114_042538_c8c2be5c-8263-42df-b8b8-08a5f89d3532.png", 1500),
  bxo: H("hf_20261114_042538_bdab28e0-83c2-48fc-8f65-12d376fddcaf.png", 1500),
  bxc: H("hf_20261114_042539_7e258e75-50d8-422c-8395-8506fa6fa210.png", 1500),
};
type SheetKey = keyof typeof SHEET;
type Box = readonly [number, number, number, number];

type IngKey = "rice" | "salmon" | "tuna" | "avocado" | "edamame" | "cucumber" | "mango" | "seaweed";
type SauceKey = "shoyu" | "mayo" | "ponzu";
type SideKey = "miso" | "gyoza" | "prawn";

export type BowlPrices = Record<IngKey, number> & { sides: Record<SideKey, number> };
export type BowlOrder = { name: string; price: number; details: string };

const ING_DEF: Record<IngKey, { name: string; icon: string; tr: Box; pl: Box }> = {
  rice: { name: "Sushi rice", icon: "🍚", tr: [1539, 687, 2020, 1204], pl: [1569, 742, 2000, 1207] },
  salmon: { name: "Salmon", icon: "🐟", tr: [51, 149, 511, 638], pl: [48, 185, 490, 647] },
  tuna: { name: "Tuna", icon: "🍣", tr: [542, 146, 1009, 632], pl: [564, 187, 1006, 641] },
  avocado: { name: "Avocado", icon: "🥑", tr: [1043, 150, 1535, 629], pl: [1075, 197, 1501, 656] },
  edamame: { name: "Edamame", icon: "🫛", tr: [1536, 149, 1998, 631], pl: [1548, 193, 1982, 646] },
  cucumber: { name: "Cucumber", icon: "🥒", tr: [33, 687, 508, 1203], pl: [45, 740, 497, 1214] },
  mango: { name: "Mango", icon: "🥭", tr: [535, 689, 1009, 1201], pl: [557, 744, 992, 1214] },
  seaweed: { name: "Seaweed salad", icon: "🌿", tr: [1044, 687, 1519, 1198], pl: [1057, 740, 1501, 1217] },
};
const PAN_ORDER: IngKey[] = ["rice", "salmon", "tuna", "avocado", "edamame", "cucumber", "mango", "seaweed"];
const PROTEIN: IngKey[] = ["salmon", "tuna"];
const SAUCE: Record<SauceKey, { name: string; color: string; box: Box }> = {
  shoyu: { name: "Shoyu", color: "#3a1c0e", box: [302, 104, 691, 1222] },
  mayo: { name: "Spicy mayo", color: "#ee8a3a", box: [826, 102, 1222, 1221] },
  ponzu: { name: "Ponzu", color: "#e9dcae", box: [1354, 107, 1746, 1218] },
};
const SIDE_DEF: Record<SideKey, { name: string; box: Box }> = {
  miso: { name: "Miso soup", box: [26, 323, 619, 1033] },
  gyoza: { name: "Gyoza", box: [628, 447, 1458, 1037] },
  prawn: { name: "Prawn crackers", box: [1457, 304, 2036, 1048] },
};
const BOWL_E: Box = [168, 245, 930, 1140];
const BOWL_R: Box = [1110, 247, 1866, 1143];
const BOX_O: Box = [259, 141, 1879, 1216];
const BOX_C: Box = [247, 136, 1901, 1261];

/* ---------- helpers ---------- */
type Fit = { k: number; w: number; h: number; ml: number; mt: number };
const U = (n: number) => `calc(var(--u)*${n.toFixed(4)})`;
const mk = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
};
function place(e: HTMLElement, x: number, y: number, w?: number, h?: number) {
  e.style.left = U(x);
  e.style.top = U(y);
  if (w != null) e.style.width = U(w);
  if (h != null) e.style.height = U(h);
}
function fit(box: Box, aw: number, ah: number): Fit {
  const bw = box[2] - box[0], bh = box[3] - box[1], k = Math.min(aw / bw, ah / bh);
  return { k, w: bw * k, h: bh * k, ml: (aw - bw * k) / 2, mt: (ah - bh * k) / 2 };
}
/** Sprite resized to exactly its box, contain-fitted and centred via margins (never clip-path). */
function sprU(sheet: SheetKey, box: Box, aw: number, ah: number, cls = ""): HTMLDivElement & { _f: Fit } {
  const f = fit(box, aw, ah);
  const e = mk("div", "spr" + (cls ? " " + cls : "")) as HTMLDivElement & { _f: Fit };
  Object.assign(e.style, {
    width: U(f.w), height: U(f.h), marginLeft: U(f.ml), marginTop: U(f.mt),
    backgroundImage: `url("${SHEET[sheet]}")`,
    backgroundSize: `${U(2048 * f.k)} ${U(1360 * f.k)}`,
    backgroundPosition: `${U(-box[0] * f.k)} ${U(-box[1] * f.k)}`,
  });
  e._f = f;
  return e;
}
function sprPx(e: HTMLElement, sheet: SheetKey, box: Box, aw: number, ah: number): Fit {
  const f = fit(box, aw, ah);
  Object.assign(e.style, {
    width: f.w + "px", height: f.h + "px",
    backgroundImage: `url("${SHEET[sheet]}")`,
    backgroundSize: `${2048 * f.k}px ${1360 * f.k}px`,
    backgroundPosition: `${-box[0] * f.k}px ${-box[1] * f.k}px`,
  });
  return f;
}
const rot = (x: number, y: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [x * c - y * s, x * s + y * c];
};
type Pt = { x: number; y: number };
const inRect = (p: Pt, r: DOMRect, pad = 0) =>
  p.x >= r.left - r.width * pad && p.x <= r.right + r.width * pad && p.y >= r.top - r.height * pad && p.y <= r.bottom + r.height * pad;
const center = (r: DOMRect): Pt => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
const fmt = (n: number) => egp(Math.round(n));

/* ---------- state ---------- */
type Pile = { id: number; k: IngKey; x: number; y: number };
type Stroke = { t: SauceKey; pts: [number, number][] };
type Garnish = { id: number; pcs: { t: "s" | "n" | "c"; x: number; y: number; r: number; d: number }[] };
type State = { rice: boolean; piles: Pile[]; sauces: Stroke[]; side: SideKey | null; topped: boolean; garnish: Garnish | null; receipt: boolean };
const fresh = (): State => ({ rice: false, piles: [], sauces: [], side: null, topped: false, garnish: null, receipt: false });

type Held = { kind: "ing" | "bottle" | "side"; key: string; el: HTMLDivElement; w: number; h: number; angle: number };

/* ---------- layouts (all values in scene units "u") ---------- */
export type LayoutName = "landscape" | "portrait";
type Slot = { w: number; h: number; pos: [number, number][] };
type Layout = { pans: Slot; bottles: Slot; sides: Slot; box: [number, number] };
const LAYOUTS: Record<LayoutName, Layout> = {
  // 100 x 56.25 scene (desktop, tablet landscape, phone landscape)
  landscape: {
    pans: { w: 9.2, h: 9.4, pos: PAN_ORDER.map((_, i) => [[2.4, 12.4][i % 2], [11.8, 21.4, 31, 40.6][i >> 1]]) },
    bottles: { w: 5.6, h: 16, pos: [[31, 4.4], [38, 4.4], [45, 4.4]] },
    sides: { w: 11, h: 12.4, pos: [[83.5, 8.2], [83.5, 21.8], [83.5, 35.4]] },
    box: [29.5, 22.4],
  },
  // 46 x 92 scene (phones and tablets held upright)
  portrait: {
    pans: { w: 10, h: 10.2, pos: PAN_ORDER.map((_, i) => [[1.2, 12.4, 23.6, 34.8][i % 4], [50.5, 63.6][i >> 2]]) },
    bottles: { w: 4.8, h: 13.6, pos: [[1.4, 5.6], [6.8, 5.6], [12.2, 5.6]] },
    sides: { w: 9, h: 10, pos: [[18.2, 6.2], [27.4, 6.2], [36.6, 6.2]] },
    box: [2, 20.6],
  },
};

export type Snapshot = { state: State; hist: State[]; uid: number; open: boolean };
export type BuilderApi = { destroy: () => void; snapshot: () => Snapshot };

const GLOVE_SVG = `
<g class="g-open">
  <rect x="15" y="47" width="27" height="13" rx="3"/>
  <rect x="2" y="27" width="8" height="19" rx="4" transform="rotate(-42 6 36)"/>
  <rect x="12" y="7" width="8" height="26" rx="4" transform="rotate(-9 16 20)"/>
  <rect x="21" y="2" width="8" height="29" rx="4"/>
  <rect x="30" y="4" width="8" height="28" rx="4" transform="rotate(6 34 18)"/>
  <rect x="39" y="11" width="7.5" height="23" rx="3.75" transform="rotate(15 43 22)"/>
  <rect x="11" y="22" width="35" height="29" rx="13"/>
  <path class="ln" d="M20 47 q9 3 18 0"/>
</g>
<g class="g-point">
  <rect x="17" y="47" width="26" height="13" rx="3"/>
  <rect x="20" y="1" width="9" height="31" rx="4.5"/>
  <rect x="5" y="26" width="8" height="18" rx="4" transform="rotate(-40 9 35)"/>
  <rect x="13" y="21" width="33" height="29" rx="12"/>
  <rect x="28.5" y="20" width="8" height="13" rx="4"/>
  <rect x="36.5" y="22" width="8" height="12" rx="4"/>
  <rect x="15" y="31" width="17" height="8" rx="4"/>
  <path class="ln" d="M22 47 q8 3 16 0"/>
</g>
<g class="g-grab">
  <rect x="16" y="46" width="27" height="13" rx="3"/>
  <rect x="11" y="18" width="36" height="31" rx="13"/>
  <rect x="12.5" y="15" width="9" height="13" rx="4.5"/>
  <rect x="21" y="13" width="9" height="13" rx="4.5"/>
  <rect x="29.5" y="13.5" width="9" height="13" rx="4.5"/>
  <rect x="37.5" y="16" width="8.5" height="12" rx="4.25"/>
  <rect x="13" y="29" width="20" height="8.5" rx="4.25"/>
  <path class="ln" d="M21 45 q8 3 16 0"/>
</g>`;

export function initBuilder(
  root: HTMLElement,
  opts: {
    prices: BowlPrices;
    layout: LayoutName;
    initial?: Snapshot;
    onAdd: (o: BowlOrder) => void;
    isBlocked: () => boolean;
  },
): BuilderApi {
  const P = opts.prices;
  const L = LAYOUTS[opts.layout];
  const scene = root.querySelector<HTMLElement>(".nb-scene")!;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const later = (fn: () => void, ms: number) => {
    const t = setTimeout(() => { timers.delete(t); fn(); }, ms);
    timers.add(t);
    return t;
  };
  const q = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const ac = new AbortController();
  const signal = ac.signal;
  const created: Element[] = [];
  const keep = <T extends Element>(e: T) => { created.push(e); return e; };

  /* ---------- build scene ---------- */
  root.querySelector<HTMLElement>(".nb-counter")!.style.backgroundImage = `url("${SHEET.bg}")`;
  const cbox = q(".nb-cbox");
  cbox.prepend(keep(sprU("bxc", BOX_C, 38, 30)));

  let bi = 0;
  const anchor = q(".nb-receipt");
  const add = (e: HTMLElement) => scene.insertBefore(keep(e), anchor);
  const panEls = {} as Record<IngKey, { p: HTMLElement; s: HTMLElement; tag: HTMLElement }>;
  const bottleEls = {} as Record<SauceKey, { p: HTMLElement; s: HTMLElement; tag: HTMLElement }>;
  const sideEls = {} as Record<SideKey, { p: HTMLElement; s: HTMLElement; tag: HTMLElement }>;

  PAN_ORDER.forEach((key, i) => {
    const d = ING_DEF[key], p = mk("div", "pan bi");
    p.style.setProperty("--i", String(bi++));
    place(p, L.pans.pos[i][0], L.pans.pos[i][1], L.pans.w, L.pans.h);
    Object.assign(p.dataset, { pick: "1", kind: "ing", key });
    const inn = mk("div", "pan-in"), s = sprU("tr", d.tr, L.pans.w, L.pans.h), tag = mk("div", "tag");
    tag.innerHTML = `<span class="ic">${d.icon}</span><span class="nm">${d.name}</span><b>${key === "rice" ? fmt(P.rice) : "+" + fmt(P[key])}</b>`;
    inn.append(s, tag);
    p.appendChild(inn);
    add(p);
    panEls[key] = { p, s, tag };
  });
  (Object.keys(SAUCE) as SauceKey[]).forEach((key, i) => {
    const d = SAUCE[key], p = mk("div", "bottle bi");
    p.style.setProperty("--i", String(bi++));
    place(p, L.bottles.pos[i][0], L.bottles.pos[i][1], L.bottles.w, L.bottles.h);
    Object.assign(p.dataset, { pick: "1", kind: "bottle", key });
    const inn = mk("div", "b-in"), s = sprU("bt", d.box, L.bottles.w, L.bottles.h), tag = mk("div", "tag plain");
    tag.innerHTML = `<span class="nm">${d.name}</span><b>Free</b>`;
    inn.appendChild(s);
    p.append(inn, tag);
    add(p);
    bottleEls[key] = { p, s, tag };
  });

  /* open box + bowl */
  const obox = q(".nb-obox");
  obox.classList.add("bi");
  obox.style.setProperty("--i", String(bi++));
  place(obox, L.box[0], L.box[1], 42, 28);
  const boxSpr = keep(sprU("bxo", BOX_O, 42, 28));
  obox.appendChild(boxSpr);
  const fb = boxSpr._f, K = fb.k;
  const layer = keep(mk("div", "nb-layer"));
  Object.assign(layer.style, { width: U(fb.w), height: U(fb.h), marginLeft: U(fb.ml), marginTop: U(fb.mt) });
  obox.appendChild(layer);
  const compH = (968 - 223) * K, ccx = ((330 + 1249) / 2 - 259) * K, ccy = ((223 + 968) / 2 - 141) * K;
  const BH = 0.98 * compH, BW = BH * ((BOWL_E[2] - BOWL_E[0]) / (BOWL_E[3] - BOWL_E[1]));
  const bowlEl = mk("div", "nb-bowl");
  place(bowlEl, ccx - BW / 2, ccy - BH / 2, BW, BH);
  const pilesEl = mk("div", "nb-piles");
  const cv = mk("canvas", "nb-sauce");
  const ctx = cv.getContext("2d")!;
  const garnEl = mk("div", "nb-garn");
  const bowlMark = mk("img", "nb-bowl-mark");
  bowlMark.src = "/logo-512.webp";
  bowlMark.alt = "";
  bowlEl.append(sprU("bw", BOWL_E, BW, BH, "b-empty"), bowlMark, sprU("bw", BOWL_R, BW, BH, "b-rice"), pilesEl, cv, garnEl);
  const rcomp = mk("div", "nb-rcomp");
  const RW = (1757 - 1274) * K, RH = (866 - 337) * K;
  place(rcomp, (1274 - 259) * K, (337 - 141) * K, RW, RH);
  const card = mk("div", "nb-card");
  card.innerHTML = "<b>Nova Bowl</b><span>Fresh ingredients · Big vibes</span>";
  const sideIn = mk("div", "nb-side-in");
  rcomp.append(card, sideIn);
  layer.append(bowlEl, rcomp);
  const S = 0.42 * BW;

  (Object.keys(SIDE_DEF) as SideKey[]).forEach((key, i) => {
    const d = SIDE_DEF[key], p = mk("div", "side bi");
    p.style.setProperty("--i", String(bi++));
    place(p, L.sides.pos[i][0], L.sides.pos[i][1], L.sides.w, L.sides.h);
    Object.assign(p.dataset, { pick: "1", kind: "side", key });
    const inn = mk("div", "s-in"), s = sprU("sd", d.box, L.sides.w, L.sides.h), tag = mk("div", "tag plain");
    tag.innerHTML = `<span class="nm">${d.name}</span><b>${fmt(P.sides[key])}</b>`;
    inn.appendChild(s);
    p.append(inn, tag);
    add(p);
    sideEls[key] = { p, s, tag };
  });

  root.querySelectorAll<HTMLElement>(".st-wrap, .nb-bar-wrap").forEach((e) => {
    e.classList.add("bi");
    e.style.setProperty("--i", String(bi++));
  });

  /* ---------- body-level layers (glove, held item) ---------- */
  const glove = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  glove.setAttribute("viewBox", "0 0 58 62");
  glove.setAttribute("class", "nb-glove");
  glove.setAttribute("aria-hidden", "true");
  glove.dataset.s = "open";
  glove.innerHTML = GLOVE_SVG;
  const heldBox = mk("div", "nb-held");
  document.body.append(heldBox, glove);

  /* ---------- state ---------- */
  let state = fresh(), hist: State[] = [], uid = 0;
  const commit = () => { hist.push(structuredClone(state)); if (hist.length > 100) hist.shift(); };
  const subtotal = () =>
    (state.rice ? P.rice : 0) + state.piles.reduce((a, p) => a + P[p.k], 0) + (state.side ? P.sides[state.side] : 0);

  /* ---------- toast + counters ---------- */
  const toastEl = q(".nb-toast");
  let toastT: ReturnType<typeof setTimeout> | undefined;
  function toast(msg: string) {
    toastEl.textContent = msg;
    toastEl.classList.remove("show");
    void toastEl.offsetWidth;
    toastEl.classList.add("show");
    if (toastT) clearTimeout(toastT);
    toastT = later(() => toastEl.classList.remove("show"), 1600);
  }
  type Counter = HTMLElement & { _v?: number; _raf?: number };
  function countTo(e: Counter, to: number, dur = 450) {
    const from = e._v || 0;
    if (e._raf) cancelAnimationFrame(e._raf);
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / dur), v = from + (to - from) * (1 - Math.pow(1 - k, 3));
      e.textContent = fmt(v);
      if (k < 1) e._raf = requestAnimationFrame(step);
      else { e.textContent = fmt(to); e._v = to; }
    };
    e._raf = requestAnimationFrame(step);
  }
  const setCount = (e: Counter, v: number) => { if (e._raf) cancelAnimationFrame(e._raf); e._v = v; e.textContent = fmt(v); };

  /* ---------- rendering ---------- */
  const pileDom = new Map<number, HTMLElement>();
  function renderPiles(anim: boolean) {
    const ids = new Set(state.piles.map((p) => p.id));
    for (const [id, e] of pileDom) if (!ids.has(id)) { e.remove(); pileDom.delete(id); }
    for (const p of state.piles) {
      if (pileDom.has(p.id)) continue;
      const d = mk("div", "pile");
      d.dataset.id = String(p.id);
      d.style.width = d.style.height = U(S);
      d.style.left = `calc(${((0.5 + p.x * 0.43) * 100).toFixed(3)}% - ${U(S / 2)})`;
      d.style.top = `calc(${((0.375 + p.y * 0.31) * 100).toFixed(3)}% - ${U(S / 2)})`;
      d.style.zIndex = String(Math.round((p.y + 2) * 100));
      d.appendChild(sprU("pl", ING_DEF[p.k].pl, S, S, anim ? "dropping" : ""));
      pilesEl.appendChild(d);
      pileDom.set(p.id, d);
    }
  }
  function sizeCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(bowlEl.offsetWidth * dpr));
    cv.height = Math.max(1, Math.round(bowlEl.offsetHeight * dpr));
    drawSauces();
  }
  function trace(pts: [number, number][], dx: number, dy: number) {
    const W = cv.width, Hh = cv.height, Q = pts.map((p) => [p[0] * W + dx, p[1] * Hh + dy]);
    ctx.beginPath();
    ctx.moveTo(Q[0][0], Q[0][1]);
    if (Q.length < 3) Q.forEach((p) => ctx.lineTo(p[0], p[1]));
    else {
      for (let i = 1; i < Q.length - 1; i++) {
        const mx = (Q[i][0] + Q[i + 1][0]) / 2, my = (Q[i][1] + Q[i + 1][1]) / 2;
        ctx.quadraticCurveTo(Q[i][0], Q[i][1], mx, my);
      }
      const l = Q[Q.length - 1];
      ctx.lineTo(l[0], l[1]);
    }
  }
  function drawStroke(s: Stroke) {
    const lw = 0.042 * cv.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    trace(s.pts, 0, lw * 0.22); ctx.strokeStyle = "rgba(25,10,0,.38)"; ctx.lineWidth = lw * 1.28; ctx.stroke();
    trace(s.pts, 0, 0); ctx.strokeStyle = SAUCE[s.t].color; ctx.lineWidth = lw; ctx.stroke();
    trace(s.pts, -lw * 0.18, -lw * 0.2); ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = lw * 0.28; ctx.stroke();
  }
  let stroke: Stroke | null = null;
  function drawSauces() {
    const W = cv.width, Hh = cv.height;
    ctx.clearRect(0, 0, W, Hh);
    const all = stroke ? [...state.sauces, stroke] : state.sauces;
    if (!all.length) return;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0.5 * W, 0.375 * Hh, 0.43 * W, 0.31 * Hh, 0, 0, Math.PI * 2);
    ctx.clip();
    all.forEach((s) => s.pts.length && drawStroke(s));
    ctx.restore();
  }
  let sideShown: SideKey | null = null;
  function renderSide(anim: boolean) {
    if (sideShown !== state.side) {
      sideIn.innerHTML = "";
      sideShown = state.side;
      if (state.side) {
        const s = sprU("sd", SIDE_DEF[state.side].box, RW * 0.92, RH * 0.92, anim ? "in" : "");
        s.style.left = U(RW * 0.04);
        s.style.top = U(RH * 0.04);
        sideIn.appendChild(s);
      }
    }
    card.classList.toggle("gone", !!state.side);
    (Object.keys(sideEls) as SideKey[]).forEach((k) => sideEls[k].p.classList.toggle("placed", state.side === k));
  }
  let garnShown: number | null = null;
  function renderGarnish(anim: boolean) {
    const id = state.garnish ? state.garnish.id : null;
    if (id === garnShown) return;
    garnEl.innerHTML = "";
    garnShown = id;
    if (!state.garnish) return;
    const frag = document.createDocumentFragment();
    state.garnish.pcs.forEach((p) => {
      const e = mk("div", "gp " + p.t + (anim ? " fall" : ""));
      e.style.left = (0.5 + p.x * 0.43) * 100 + "%";
      e.style.top = (0.375 + p.y * 0.31) * 100 + "%";
      e.style.setProperty("--r", p.r + "deg");
      e.style.setProperty("--d", p.d + "ms");
      frag.appendChild(e);
    });
    garnEl.appendChild(frag);
  }

  const receipt = q(".nb-receipt"), rcLines = q(".nb-rc-lines"), rcTot = q<Counter>(".nb-rc-tot");
  let rcShown = false, rcTimers: ReturnType<typeof setTimeout>[] = [], rcSig = "";
  function receiptLines(): [string, string][] {
    const L: [string, string][] = [];
    if (state.rice) L.push(["Sushi rice", fmt(P.rice)]);
    state.piles.forEach((p) => L.push([ING_DEF[p.k].name, fmt(P[p.k])]));
    [...new Set(state.sauces.map((s) => s.t))].forEach((t) => L.push([SAUCE[t].name, "FREE"]));
    if (state.side) L.push([SIDE_DEF[state.side].name, fmt(P.sides[state.side])]);
    return L;
  }
  function printLines(L: [string, string][], anim: boolean) {
    rcTimers.forEach(clearTimeout);
    rcTimers = [];
    rcLines.innerHTML = "";
    setCount(rcTot, 0);
    L.forEach((l, i) => {
      const f = () => {
        const d = mk("div", "rl");
        d.innerHTML = `<span>${l[0]}</span><span>${l[1]}</span>`;
        rcLines.appendChild(d);
      };
      if (anim) rcTimers.push(later(f, 350 + i * 110)); else f();
    });
    const done = () => countTo(rcTot, subtotal());
    if (anim) rcTimers.push(later(done, 350 + L.length * 110)); else done();
  }
  function renderReceipt(anim: boolean) {
    if (state.receipt) {
      const L = receiptLines(), sig = JSON.stringify(L);
      if (!rcShown) { rcShown = true; rcSig = sig; receipt.classList.add("show"); printLines(L, anim); }
      else if (sig !== rcSig) { rcSig = sig; printLines(L, false); }
    } else if (rcShown) {
      rcShown = false;
      receipt.classList.remove("show");
      rcTimers.forEach(clearTimeout);
      rcTimers = [];
    }
  }
  const stepsLi = [...root.querySelectorAll<HTMLElement>(".nb-steps li")];
  const totEl = q<Counter>(".nb-tot"), topBtn = q<HTMLButtonElement>(".nb-top");
  function renderUI() {
    panEls.rice.tag.classList.toggle("used", state.rice);
    PAN_ORDER.slice(1).forEach((k) => panEls[k].tag.classList.toggle("used", state.piles.some((p) => p.k === k)));
    (Object.keys(bottleEls) as SauceKey[]).forEach((k) => bottleEls[k].tag.classList.toggle("used", state.sauces.some((s) => s.t === k)));
    const done = [
      state.rice,
      state.piles.some((p) => PROTEIN.includes(p.k)),
      state.piles.some((p) => !PROTEIN.includes(p.k)),
      state.sauces.length > 0,
    ];
    const cur = done.indexOf(false);
    stepsLi.forEach((li, i) => {
      li.classList.toggle("done", done[i]);
      li.classList.toggle("cur", i === cur);
      li.querySelector(".n")!.textContent = done[i] ? "✓" : String(i + 1);
    });
    if ((totEl._v || 0) !== subtotal()) countTo(totEl, subtotal());
    topBtn.disabled = !(state.rice && state.piles.length && !state.topped);
  }
  function renderAll(anim: boolean) {
    bowlEl.classList.toggle("rice", state.rice);
    renderPiles(anim);
    drawSauces();
    renderSide(anim);
    renderGarnish(anim);
    renderReceipt(anim);
    renderUI();
  }
  function squash() {
    bowlEl.classList.remove("squash");
    void bowlEl.offsetWidth;
    bowlEl.classList.add("squash");
  }

  /* ---------- glove + held ---------- */
  let lastX = -200, lastY = -200, held: Held | null = null, touch = false;
  let down = false, downX = 0, downY = 0, moved = false, pickedThisPress = false;
  const POINT_SEL = "button,a,input,select,label,textarea,[data-pick],.pile,.nb-obox,.nb-cbox";
  const isOpen = () => root.classList.contains("open");
  const setGlove = (s: string) => { if (glove.dataset.s !== s) glove.dataset.s = s; };
  function gloveFor(t: EventTarget | null) {
    const el = t instanceof Element ? t : null;
    const inside = !!el && root.contains(el);
    glove.style.opacity = !touch && (inside || held) ? "1" : "0";
    setGlove(held ? "grab" : el && el.closest(POINT_SEL) ? "point" : "open");
  }
  /** Where the held item's grip point sits relative to the pointer. */
  function holdOffset(): [number, number] {
    if (!touch) return [4, 22]; // under the glove's fingers
    if (held && held.kind === "bottle") {
      // touch: put the nozzle (at pour angle) just above the fingertip so the sauce stays visible
      const v = rot(0, -0.53 * held.h, -158);
      return [-v[0], -v[1] - 26];
    }
    return [0, -(held ? held.h * 0.55 : 40)]; // touch: item floats above the finger
  }
  const hc = (): Pt => { const [ox, oy] = holdOffset(); return { x: lastX + ox, y: lastY + oy }; };
  const positionHeld = () => { const c = hc(); heldBox.style.transform = `translate(${c.x}px,${c.y}px)`; };
  function nozzle(angle = held!.angle): Pt {
    const c = hc(), v = rot(0, -0.53 * held!.h, angle);
    return { x: c.x + v[0], y: c.y + v[1] };
  }
  function setAngle(a: number) {
    if (held && held.angle !== a) { held.angle = a; held.el.style.transform = `rotate(${a}deg)`; }
  }

  function pick(kind: Held["kind"], key: string): boolean {
    if (kind === "bottle" && !state.rice) { toast("Start with sushi rice!"); return false; }
    const e = mk("div", "nb-hspr");
    let f: Fit;
    if (kind === "ing") {
      const r = bowlEl.getBoundingClientRect();
      f = sprPx(e, "pl", ING_DEF[key as IngKey].pl, r.width * 0.38, r.width * 0.38);
      e.style.left = -f.w / 2 + "px"; e.style.top = -f.h / 2 + "px"; e.style.transform = "rotate(-8deg)";
    } else if (kind === "side") {
      const r = sideEls[key as SideKey].s.getBoundingClientRect();
      f = sprPx(e, "sd", SIDE_DEF[key as SideKey].box, r.width * 0.8, r.height * 0.8);
      e.style.left = -f.w / 2 + "px"; e.style.top = -f.h / 2 + "px";
    } else {
      const r = bottleEls[key as SauceKey].s.getBoundingClientRect();
      f = sprPx(e, "bt", SAUCE[key as SauceKey].box, r.width, r.height);
      e.style.left = -f.w / 2 + "px"; e.style.top = -f.h * 0.55 + "px";
      e.style.transformOrigin = "50% 55%"; e.style.transform = "rotate(0deg)";
      bottleEls[key as SauceKey].p.classList.add("out");
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (held && held.el === e) e.style.transform = `rotate(${held.angle}deg)`;
      }));
    }
    heldBox.innerHTML = "";
    heldBox.appendChild(e);
    held = { kind, key, el: e, w: f.w, h: f.h, angle: kind === "bottle" ? -130 : kind === "ing" ? -8 : 0 };
    positionHeld();
    setGlove("grab");
    return true;
  }
  function clearHeld() {
    heldBox.innerHTML = "";
    held = null;
    stroke = null;
    bowlEl.classList.remove("glow");
    gloveFor(document.elementFromPoint(lastX, lastY));
  }

  type FlyPt = Pt & { w: number; h?: number; rot?: number };
  function fly(sheet: SheetKey, box: Box, from: FlyPt, to: FlyPt, dur: number, easing: string, fade: boolean, done?: () => void) {
    const e = mk("div", "nb-fly"), f = sprPx(e, sheet, box, to.w, to.h || to.w);
    document.body.appendChild(e);
    const s0 = from.w / f.w;
    const t = (p: Pt, r: number, s: number) => `translate(${p.x - f.w / 2}px,${p.y - f.h / 2}px) rotate(${r}deg) scale(${s})`;
    const kf: Keyframe[] = fade
      ? [{ transform: t(from, from.rot || 0, s0), opacity: 1 }, { opacity: 1, offset: 0.65 }, { transform: t(to, to.rot || 0, 1), opacity: 0 }]
      : [{ transform: t(from, from.rot || 0, s0) }, { transform: t(to, to.rot || 0, 1) }];
    const a = e.animate(kf, { duration: dur, easing, fill: "forwards" });
    a.onfinish = () => { e.remove(); if (done) done(); };
  }
  function flyIngHome(fromOverride?: FlyPt & { key: IngKey }) {
    const key = fromOverride ? fromOverride.key : (held!.key as IngKey);
    const from = fromOverride || { ...hc(), w: held!.w, rot: -8 };
    if (!fromOverride) clearHeld();
    const r = panEls[key].s.getBoundingClientRect();
    fly("pl", ING_DEF[key].pl, from, { ...center(r), w: r.width * 0.55, rot: 0 }, 560, "cubic-bezier(.3,.7,.35,1)", true);
  }
  function flySideHome() {
    const key = held!.key as SideKey, from = { ...hc(), w: held!.w, rot: 0 };
    clearHeld();
    const r = sideEls[key].s.getBoundingClientRect();
    fly("sd", SIDE_DEF[key].box, from, { ...center(r), w: r.width, h: r.height, rot: 0 }, 600, "cubic-bezier(.34,1.4,.64,1)", false);
  }
  function returnBottle() {
    const key = held!.key as SauceKey, { w, h, angle } = held!, c = hc(), v = rot(0, -0.05 * h, angle);
    const from = { x: c.x + v[0], y: c.y + v[1], w, rot: angle };
    clearHeld();
    const r = bottleEls[key].s.getBoundingClientRect();
    fly("bt", SAUCE[key].box, from, { ...center(r), w: r.width, h: r.height, rot: 0 }, 700, "cubic-bezier(.34,1.56,.64,1)", false,
      () => bottleEls[key].p.classList.remove("out"));
  }
  function dropBack() {
    if (!held) return;
    if (held.kind === "bottle") returnBottle();
    else if (held.kind === "side") flySideHome();
    else flyIngHome();
  }

  function snapPile(nx: number, ny: number) {
    const p = { x: nx, y: ny };
    const clamp = () => { const r = Math.hypot(p.x, p.y); if (r > 0.62) { p.x *= 0.62 / r; p.y *= 0.62 / r; } };
    clamp();
    for (let it = 0; it < 60; it++) {
      let any = false;
      for (const o of state.piles) {
        let dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy);
        if (d < 0.38) {
          const push = (0.38 - d) * 1.02;
          if (d < 1e-4) { const a = Math.random() * Math.PI * 2; dx = Math.cos(a); dy = Math.sin(a); d = 1; }
          p.x += (dx / d) * push;
          p.y += (dy / d) * push;
          any = true;
        }
      }
      clamp();
      if (!any) break;
    }
    return { x: +p.x.toFixed(4), y: +p.y.toFixed(4) };
  }
  function dropHeld() {
    const h = held!, c = hc();
    if (h.kind === "ing") {
      const key = h.key as IngKey, r = bowlEl.getBoundingClientRect();
      if (!inRect(c, r, 0.06)) { flyIngHome(); return; }
      if (key === "rice") {
        if (state.rice) { flyIngHome(); return; }
        clearHeld(); commit(); state.rice = true; renderAll(true); squash(); toast("Sushi rice added.");
        return;
      }
      if (!state.rice) { flyIngHome(); toast("Start with sushi rice!"); return; }
      if (state.piles.length >= 8) { flyIngHome(); return; }
      const nx = ((c.x - r.left) / r.width - 0.5) / 0.43, ny = ((c.y - r.top) / r.height - 0.375) / 0.31, p = snapPile(nx, ny);
      clearHeld(); commit();
      state.piles.push({ id: ++uid, k: key, x: p.x, y: p.y });
      renderAll(true);
      toast(ING_DEF[key].name + " added.");
    } else if (h.kind === "side") {
      const key = h.key as SideKey, r = rcomp.getBoundingClientRect();
      if (inRect(c, r, 0.12)) { clearHeld(); commit(); state.side = key; renderAll(true); toast(SIDE_DEF[key].name + " on the side."); }
      else { flySideHome(); toast("Drop it in the side spot!"); }
    }
  }
  function removePile(id: number) {
    const p = state.piles.find((o) => o.id === id);
    if (!p) return;
    const sr = pileDom.get(id)!.querySelector(".spr")!.getBoundingClientRect();
    commit();
    state.piles = state.piles.filter((o) => o.id !== id);
    renderAll(false);
    flyIngHome({ key: p.k, ...center(sr), w: sr.width, rot: 0 });
    toast(ING_DEF[p.k].name + " removed.");
  }
  function bowlNorm(pt: Pt): Pt {
    const r = bowlEl.getBoundingClientRect();
    return { x: (pt.x - r.left) / r.width, y: (pt.y - r.top) / r.height };
  }
  const inEllipse = (n: Pt, s = 1) => ((n.x - 0.5) / 0.43) ** 2 + ((n.y - 0.375) / 0.31) ** 2 <= s;
  function pourUpdate() {
    if (!held || held.kind !== "bottle" || !down || !state.rice) return;
    const n = bowlNorm(nozzle(-158));
    if (!stroke && inEllipse(n, 1.05)) stroke = { t: held.key as SauceKey, pts: [] };
    if (!stroke) return;
    setAngle(-158);
    if (n.x > -0.1 && n.x < 1.1 && n.y > -0.1 && n.y < 1.1) {
      const l = stroke.pts[stroke.pts.length - 1];
      if (!l || Math.hypot(n.x - l[0], n.y - l[1]) > 0.006) {
        stroke.pts.push([+n.x.toFixed(4), +n.y.toFixed(4)]);
        drawSauces();
      }
    }
  }
  function updateGlow() {
    if (!held || held.kind === "side") { bowlEl.classList.remove("glow"); return; }
    const on = held.kind === "bottle" ? inEllipse(bowlNorm(nozzle()), 1.4) : inRect(hc(), bowlEl.getBoundingClientRect(), 0.06);
    bowlEl.classList.toggle("glow", on);
  }
  function endPour() {
    if (stroke && stroke.pts.length >= 4) {
      const s = stroke;
      stroke = null;
      commit();
      state.sauces.push(s);
      renderAll(false);
      toast(SAUCE[s.t].name + " on top.");
    } else { stroke = null; drawSauces(); }
    returnBottle();
  }

  /* ---------- pointer ---------- */
  const onMove = (e: PointerEvent) => {
    lastX = e.clientX; lastY = e.clientY;
    touch = e.pointerType === "touch";
    glove.style.transform = `translate(${lastX - 24}px,${lastY - 4}px)`;
    if (down && Math.hypot(lastX - downX, lastY - downY) > 6) moved = true;
    if (held) { positionHeld(); pourUpdate(); updateGlow(); }
    gloveFor(e.target);
  };
  const onDown = (e: PointerEvent) => {
    lastX = e.clientX; lastY = e.clientY;
    touch = e.pointerType === "touch";
    const t = e.target instanceof Element ? e.target : null;
    if (e.button !== 0 || !isOpen() || opts.isBlocked()) return;
    if (!held && (!t || !scene.contains(t))) return;
    if (!held && t!.closest("button,a,input,select,label,.nb-how,.nb-receipt,.nb-bar")) return;
    if (held && t && t.closest(".site-header,.drawer,.nb-how")) return;
    down = true; downX = lastX; downY = lastY; moved = false; pickedThisPress = false;
    if (held) {
      e.preventDefault();
      if (held.kind === "bottle") { positionHeld(); pourUpdate(); return; }
      dropHeld();
      return;
    }
    const src = t!.closest<HTMLElement>("[data-pick]");
    if (src) {
      e.preventDefault();
      if (pick(src.dataset.kind as Held["kind"], src.dataset.key!)) pickedThisPress = true;
      return;
    }
    const pile = t!.closest<HTMLElement>(".pile");
    if (pile) { e.preventDefault(); removePile(Number(pile.dataset.id)); }
  };
  const onUp = () => {
    if (!down) return;
    down = false;
    if (!held) { pickedThisPress = false; return; }
    if (held.kind === "bottle") {
      if (stroke) endPour();
      else if (!(pickedThisPress && !moved)) returnBottle();
      else setAngle(-130);
    } else if (pickedThisPress && moved) dropHeld();
    pickedThisPress = false;
  };
  const onDragStart = (e: DragEvent) => { if (root.contains(e.target as Node)) e.preventDefault(); };
  const onLeave = () => { if (!held) glove.style.opacity = "0"; };

  /* ---------- undo / keys ---------- */
  function undo() {
    if (held) { stroke = null; dropBack(); }
    if (!hist.length) return;
    state = hist.pop()!;
    renderAll(false);
  }
  const onKey = (e: KeyboardEvent) => {
    if (!isOpen() || opts.isBlocked()) return;
    const t = e.target instanceof Element ? e.target : null;
    if (t && t.closest("input,select,textarea")) return;
    if (e.key === "Escape") {
      if (held) { stroke = null; down = false; dropBack(); }
      q(".nb-how").classList.remove("show");
    }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
  };

  /* ---------- buttons ---------- */
  const on = (sel: string, ev: string, fn: (e: Event) => void) => q(sel).addEventListener(ev, fn, { signal });
  function openBuilder() {
    if (isOpen()) return;
    root.classList.add("open");
    later(() => toast("Grab some sushi rice to start."), 450);
  }
  on(".nb-open", "click", openBuilder);
  on(".nb-cbox", "click", openBuilder);
  on(".nb-undo", "click", undo);
  on(".nb-how-btn", "click", (e) => { e.stopPropagation(); q(".nb-how").classList.toggle("show"); });
  const onDocClick = (e: MouseEvent) => {
    const t = e.target instanceof Element ? e.target : null;
    if (!t || !t.closest(".nb-how,.nb-how-btn")) q(".nb-how").classList.remove("show");
  };

  function genGarnish(): Garnish {
    const pcs: Garnish["pcs"] = [];
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2, r = 0.93 * Math.sqrt(Math.random()), t = Math.random();
      pcs.push({
        t: t < 0.45 ? "s" : t < 0.72 ? "n" : "c",
        x: +(r * Math.cos(a)).toFixed(3), y: +(r * Math.sin(a)).toFixed(3),
        r: Math.round(Math.random() * 360), d: Math.round(Math.random() * 700),
      });
    }
    return { id: ++uid, pcs };
  }
  on(".nb-top", "click", () => {
    if (topBtn.disabled) return;
    commit();
    state.topped = true;
    state.garnish = genGarnish();
    renderAll(true);
    toast("One very good bowl.");
    later(() => { if (state.topped && !state.receipt) { state.receipt = true; renderReceipt(true); } }, 650);
  });
  on(".nb-back", "click", () => {
    commit();
    state.topped = false; state.garnish = null; state.receipt = false;
    renderAll(false);
  });
  on(".nb-add", "click", () => {
    const parts = [
      ...(state.rice ? ["Sushi rice"] : []),
      ...state.piles.map((p) => ING_DEF[p.k].name),
      ...[...new Set(state.sauces.map((s) => s.t))].map((t) => SAUCE[t].name),
      ...(state.side ? [`side: ${SIDE_DEF[state.side].name}`] : []),
    ];
    opts.onAdd({ name: "Custom Nova Bowl", price: subtotal(), details: parts.join(" · ") });
    state = fresh();
    hist = [];
    renderAll(false);
    later(() => toast("Bowl added to your order."), 300);
  });

  /* ---------- init ---------- */
  window.addEventListener("pointermove", onMove, { passive: true, signal });
  window.addEventListener("pointerdown", onDown, { signal });
  window.addEventListener("pointerup", onUp, { signal });
  window.addEventListener("pointercancel", onUp, { signal });
  window.addEventListener("keydown", onKey, { signal });
  document.addEventListener("click", onDocClick, { signal });
  document.addEventListener("dragstart", onDragStart, { signal });
  document.documentElement.addEventListener("mouseleave", onLeave, { signal });
  const ro = new ResizeObserver(sizeCanvas);
  ro.observe(bowlEl);
  if (opts.initial) {
    state = structuredClone(opts.initial.state);
    hist = structuredClone(opts.initial.hist);
    uid = opts.initial.uid;
    if (opts.initial.open) root.classList.add("open");
  }
  sizeCanvas();
  renderAll(false);

  const snapshot = (): Snapshot => ({ state: structuredClone(state), hist: structuredClone(hist), uid, open: isOpen() });
  const destroy = () => {
    ac.abort();
    ro.disconnect();
    timers.forEach(clearTimeout);
    rcTimers.forEach(clearTimeout);
    created.forEach((e) => e.remove());
    glove.remove();
    heldBox.remove();
    document.querySelectorAll(".nb-fly").forEach((e) => e.remove());
    root.classList.remove("open");
    receipt.classList.remove("show");
    rcLines.innerHTML = "";
    toastEl.classList.remove("show");
  };
  return { destroy, snapshot };
}
