"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { initBuilder, type BowlPrices, type LayoutName, type Snapshot } from "./engine";
import "./builder.css";

/** Portrait layout when the builder area is taller than it is (roughly) wide. */
const pickLayout = (w: number, h: number): LayoutName => (w / h < 1.15 ? "portrait" : "landscape");
/** Size of one scene unit in px for a layout (mirrors the --u formulas in builder.css). */
const unitPx = (l: LayoutName, w: number, h: number) => (l === "portrait" ? Math.min(w / 46, h / 92) : Math.min(w, h * 1.7778) / 100);

export default function BowlBuilder({ prices }: { prices: BowlPrices }) {
  const ref = useRef<HTMLElement>(null);
  const snap = useRef<Snapshot | undefined>(undefined);
  const [layout, setLayout] = useState<LayoutName | null>(null);
  const { add, notify } = useCart();

  // Watch the builder's size: choose the layout and toggle the compact (small-screen) styles.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      if (!w || !h) return;
      const l = pickLayout(w, h);
      el.classList.toggle("portrait", l === "portrait");
      el.classList.toggle("compact", l === "landscape" && unitPx(l, w, h) < 8);
      el.classList.add("ready");
      setLayout(l);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // (Re)build the scene for the current layout, carrying the bowl over between layouts.
  useEffect(() => {
    if (!ref.current || !layout) return;
    const api = initBuilder(ref.current, {
      prices,
      layout,
      initial: snap.current,
      onAdd: (o) => {
        add({ kind: "bowl", itemId: "custom-bowl", name: o.name, unitPrice: o.price, addOns: [], details: o.details });
        notify(`${o.name} added`);
      },
      // pause the builder while a drawer/modal is open
      isBlocked: () => document.body.classList.contains("no-scroll"),
    });
    return () => {
      snap.current = api.snapshot();
      api.destroy();
    };
  }, [layout, prices, add, notify]);

  return (
    <section ref={ref} className="nb" aria-label="Build your own poke bowl">
      <div className="nb-counter" />
      <div className="nb-scene">
        <div className="nb-logo">
          <Image src="/logo-512.webp" alt="" width={120} height={120} />
          <div className="tl">
            Build your
            <br />
            own bowl.
          </div>
        </div>

        <button className="nb-how-btn" type="button">
          How it works <span className="q">?</span>
        </button>
        <div className="nb-how">
          <h4>How it works</h4>
          <ol>
            <li>
              <span>1</span>Grab rice, then your toppings.
            </li>
            <li>
              <span>2</span>Pick up a bottle and drizzle.
            </li>
            <li>
              <span>3</span>Drop in a side, top it off, add to order.
            </li>
          </ol>
        </div>

        <div className="nb-intro">
          <h1>Good things come in bowls.</h1>
          <p>A little rice, a lot of fresh. Build your bowl, sauce it up and grab a side.</p>
        </div>
        <div className="nb-cbox">
          <Image className="nb-lid-mark" src="/logo-512.webp" alt="" width={160} height={160} />
        </div>
        <div className="nb-open-wrap">
          <button className="nb-open" type="button">
            Open for something fresh ↗
          </button>
        </div>

        <div className="nb-obox" />

        <div className="st-wrap">
          <div className="sticker st-together">Better together.</div>
        </div>
        <div className="st-wrap">
          <div className="sticker st-yours">Make it yours!</div>
        </div>
        <div className="st-wrap">
          <div className="sticker st-nova">Nova Sushi ★</div>
        </div>

        <div className="nb-receipt">
          <div className="paper">
            <div className="rc-title">NOVA SUSHI</div>
            <div className="rc-sub">ONE VERY GOOD BOWL</div>
            <hr className="dash" />
            <div className="nb-rc-lines" />
            <hr className="dash" />
            <div className="rc-total">
              <span>TOTAL</span>
              <b className="nb-rc-tot">EGP 0</b>
            </div>
            <button className="nb-add" type="button">
              Add to order ↗
            </button>
            <button className="nb-back link" type="button">
              ← Back to building
            </button>
          </div>
        </div>

        <div className="nb-bar-wrap">
          <div className="nb-bar">
            <ol className="nb-steps">
              <li>
                <span className="n">1</span><span className="lbl">Choose base</span>
              </li>
              <li>
                <span className="n">2</span><span className="lbl">Add proteins</span>
              </li>
              <li>
                <span className="n">3</span><span className="lbl">Pick toppings</span>
              </li>
              <li>
                <span className="n">4</span><span className="lbl">Select sauce</span>
              </li>
            </ol>
            <div className="total">
              <small>Total</small>
              <b className="nb-tot">EGP 0</b>
            </div>
            <button className="nb-top" type="button" disabled>
              Top it off ↗
            </button>
            <button className="nb-undo link" type="button">
              ↺ Undo
            </button>
          </div>
        </div>

        <div className="nb-toast-wrap">
          <div className="nb-toast" role="status" />
        </div>
      </div>
    </section>
  );
}
