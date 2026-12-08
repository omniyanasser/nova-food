"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { lineTotal, useCart } from "./CartProvider";
import { DELIVERY_FEE } from "@/lib/config";
import { egp, waNumber } from "@/lib/format";
import type { CartLine, Restaurant } from "@/lib/types";

type Step = "cart" | "checkout" | "done";
type Mode = "pickup" | "delivery";

function lineLabel(l: CartLine): string {
  const extras = l.addOns.length ? ` (+ ${l.addOns.map((a) => a.name).join(", ")})` : "";
  const details = l.details ? `: ${l.details}` : "";
  return `${l.qty}× ${l.name}${details}${extras} — ${egp(lineTotal(l))}`;
}

export default function CartDrawer({ restaurant }: { restaurant: Restaurant }) {
  const cart = useCart();
  const [step, setStep] = useState<Step>("cart");
  const [mode, setMode] = useState<Mode>("pickup");
  const [orderNo, setOrderNo] = useState("");
  const [waLink, setWaLink] = useState("");

  const fee = mode === "delivery" && cart.lines.length ? DELIVERY_FEE : 0;
  const total = cart.subtotal + fee;

  const { isOpen, close } = cart;
  const closeDrawer = useCallback(() => {
    close();
    setStep((s) => (s === "done" ? "cart" : s));
  }, [close]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    document.addEventListener("keydown", onKey);
    document.body.classList.add("no-scroll");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("no-scroll");
    };
  }, [isOpen, closeDrawer]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const no = `NS-${Math.floor(1000 + Math.random() * 9000)}`;
    const msg = [
      `New order — ${restaurant.name}`,
      `Order #${no}`,
      `Name: ${f.get("name")}`,
      `Phone: ${f.get("phone")}`,
      `Type: ${mode === "delivery" ? "Delivery" : "Pick up"}`,
      mode === "delivery" ? `Address: ${f.get("address")}` : `Pick up at: ${restaurant.address}`,
      "—————",
      ...cart.lines.map(lineLabel),
      "—————",
      `Subtotal: ${egp(cart.subtotal)}`,
      ...(fee ? [`Delivery: ${egp(fee)}`] : []),
      `Total: ${egp(total)}`,
      ...(f.get("notes") ? [`Notes: ${f.get("notes")}`] : []),
    ].join("\n");
    const link = `https://wa.me/${waNumber(restaurant.contact)}?text=${encodeURIComponent(msg)}`;
    window.open(link, "_blank", "noopener");
    setWaLink(link);
    setOrderNo(no);
    setStep("done");
    cart.clear();
  }

  return (
    <>
    {cart.notice && !cart.isOpen && (
      <div className="cart-notice" key={cart.notice.id} role="status">
        <span>✓ {cart.notice.text}</span>
        <button onClick={cart.open}>View order</button>
      </div>
    )}
    <div className={`drawer ${cart.isOpen ? "is-open" : ""}`} aria-hidden={!cart.isOpen}>
      <div className="drawer__scrim" onClick={closeDrawer} />
      <aside className="drawer__panel" role="dialog" aria-label="Your order">
        <header className="drawer__head">
          <h2>{step === "checkout" ? "Checkout" : step === "done" ? "Order sent" : "Your order"}</h2>
          <button className="icon-btn" onClick={closeDrawer} aria-label="Close">
            ✕
          </button>
        </header>

        {step === "done" ? (
          <div className="drawer__done">
            <svg viewBox="0 0 80 80" className="tick">
              <circle cx="40" cy="40" r="38" />
              <path d="M23 41 l11 11 l23 -25" />
            </svg>
            <h3>Order #{orderNo}</h3>
            <p>Good food. Coming your way.</p>
            <p className="muted">
              We opened WhatsApp with your order for {restaurant.name}. Press send there to confirm it. If it didn&apos;t open,{" "}
              <a href={waLink} target="_blank" rel="noopener noreferrer">
                tap here
              </a>{" "}
              or call <a href={`tel:${restaurant.contact}`}>{restaurant.contact}</a>.
            </p>
            <button className="btn btn--gold btn--block" onClick={closeDrawer}>
              Done
            </button>
          </div>
        ) : cart.lines.length === 0 ? (
          <div className="drawer__empty">
            <p>Your order is empty.</p>
            <p className="muted">Add something from the menu or build your own bowl.</p>
          </div>
        ) : step === "cart" ? (
          <>
            <ul className="drawer__lines">
              {cart.lines.map((l) => (
                <li key={l.key} className="cline">
                  <div className="cline__img">
                    {l.imageUrl ? <Image src={l.imageUrl} alt="" fill sizes="64px" /> : <span>{l.kind === "bowl" ? "🥣" : "🍱"}</span>}
                  </div>
                  <div className="cline__body">
                    <strong>{l.name}</strong>
                    {l.details && <small>{l.details}</small>}
                    {l.addOns.length > 0 && <small>+ {l.addOns.map((a) => a.name).join(", ")}</small>}
                    <div className="cline__row">
                      <div className="qty">
                        <button onClick={() => cart.setQty(l.key, l.qty - 1)} aria-label="Decrease">
                          -
                        </button>
                        <span>{l.qty}</span>
                        <button onClick={() => cart.setQty(l.key, l.qty + 1)} aria-label="Increase">
                          +
                        </button>
                      </div>
                      <b>{egp(lineTotal(l))}</b>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="drawer__foot">
              <div className="sumrow">
                <span>Subtotal</span>
                <b>{egp(cart.subtotal)}</b>
              </div>
              <button className="btn btn--gold btn--block" onClick={() => setStep("checkout")}>
                Checkout ↗
              </button>
            </footer>
          </>
        ) : (
          <form className="drawer__form" onSubmit={submit}>
            <div className="seg" role="radiogroup" aria-label="Order type">
              <button type="button" className={mode === "pickup" ? "on" : ""} onClick={() => setMode("pickup")} aria-pressed={mode === "pickup"}>
                Pick up
              </button>
              <button type="button" className={mode === "delivery" ? "on" : ""} onClick={() => setMode("delivery")} aria-pressed={mode === "delivery"}>
                Delivery +{egp(DELIVERY_FEE)}
              </button>
            </div>
            <label>
              Your name
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" required minLength={10} autoComplete="tel" placeholder="01x xxxx xxxx" />
            </label>
            {mode === "delivery" ? (
              <label>
                Delivery address
                <textarea name="address" required rows={2} placeholder="Street, building, apartment" />
              </label>
            ) : (
              <p className="pickup-note">
                Pick up at <b>{restaurant.address}</b>
              </p>
            )}
            <label>
              Notes <span className="muted">(optional)</span>
              <textarea name="notes" rows={2} />
            </label>
            <div className="sumrow">
              <span>Subtotal</span>
              <span>{egp(cart.subtotal)}</span>
            </div>
            {fee > 0 && (
              <div className="sumrow">
                <span>Delivery</span>
                <span>{egp(fee)}</span>
              </div>
            )}
            <div className="sumrow sumrow--total">
              <span>Total</span>
              <b>{egp(total)}</b>
            </div>
            <button className="btn btn--gold btn--block" type="submit">
              Place my order ↗
            </button>
            <button className="btn btn--ghost btn--block" type="button" onClick={() => setStep("cart")}>
              ← Back to order
            </button>
          </form>
        )}
      </aside>
    </div>
    </>
  );
}
