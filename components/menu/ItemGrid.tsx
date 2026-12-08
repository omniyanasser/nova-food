"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { ADDON_CATEGORIES } from "@/lib/config";
import { egp } from "@/lib/format";
import type { AddOn, MenuItemView } from "@/lib/types";

const FALLBACK_ICON: Record<string, string> = {
  "item-edamame-sea-salt": "🫛",
  "item-miso-shiru": "🍜",
  "item-matcha-iced-tea": "🍵",
};

const SPICE: Record<string, number> = { Mild: 1, Medium: 2, High: 3 };

export function ItemPhoto({ item, sizes }: { item: MenuItemView; sizes: string }) {
  if (item.hasImage) {
    return <Image src={item.imageUrl} alt={item.name} fill sizes={sizes} className="photo" />;
  }
  return (
    <div className="photo photo--fallback" role="img" aria-label={item.name}>
      <span>{FALLBACK_ICON[item.id] ?? "🍣"}</span>
    </div>
  );
}

function Spice({ level }: { level: string }) {
  const n = SPICE[level] ?? 0;
  if (!n) return null;
  return (
    <span className="spice" title={`Spice: ${level}`}>
      {"🌶".repeat(n)} <span className="sr-only">{level} spice</span>
    </span>
  );
}

function ItemCard({ item, onOpen }: { item: MenuItemView; onOpen: (i: MenuItemView) => void }) {
  return (
    <article className="item-card">
      <button className="item-card__media" onClick={() => onOpen(item)} aria-label={`View ${item.name}`}>
        <ItemPhoto item={item} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" />
        {item.isFeatured && <span className="badge badge--gold">★ Featured</span>}
      </button>
      <div className="item-card__body">
        <p className="eyebrow">{item.subtitle}</p>
        <h3>{item.name}</h3>
        <p className="item-card__desc">{item.description}</p>
        <ul className="meta">
          {item.pieces > 1 && <li>{item.pieces} pcs</li>}
          <li>~{item.prepTimeMinutes} min</li>
          <li>
            <Spice level={item.spiceLevel} />
          </li>
        </ul>
        <div className="item-card__foot">
          <b className="price">{egp(item.price)}</b>
          <button className="btn btn--gold btn--sm" onClick={() => onOpen(item)}>
            Add +
          </button>
        </div>
      </div>
    </article>
  );
}

function ItemDialog({ item, addOns, onClose }: { item: MenuItemView; addOns: AddOn[]; onClose: () => void }) {
  const cart = useCart();
  const [qty, setQty] = useState(1);
  const [picked, setPicked] = useState<string[]>([]);
  const options = ADDON_CATEGORIES.includes(item.categoryId) ? addOns : [];
  const chosen = options.filter((a) => picked.includes(a.id));
  const total = (item.price + chosen.reduce((a, o) => a + o.price, 0)) * qty;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.classList.add("no-scroll");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("no-scroll");
    };
  }, [onClose]);

  function addToOrder() {
    cart.add(
      {
        kind: "menu",
        itemId: item.id,
        name: item.name,
        unitPrice: item.price,
        addOns: chosen.map(({ id, name, price }) => ({ id, name, price })),
        imageUrl: item.hasImage ? item.imageUrl : undefined,
      },
      qty,
    );
    cart.notify(`${qty}× ${item.name} added`);
    onClose();
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={item.name}>
      <div className="modal__scrim" onClick={onClose} />
      <div className="modal__card">
        <button className="icon-btn modal__close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <div className="modal__media">
          <ItemPhoto item={item} sizes="(max-width: 700px) 100vw, 480px" />
        </div>
        <div className="modal__body">
          <p className="eyebrow">{item.subtitle}</p>
          <h2>{item.name}</h2>
          <p>{item.description}</p>
          <ul className="meta">
            {item.pieces > 1 && <li>{item.pieces} pcs</li>}
            <li>~{item.prepTimeMinutes} min</li>
            <li>
              <Spice level={item.spiceLevel} />
            </li>
          </ul>
          <ul className="tags">
            {item.dietaryTags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>

          {options.length > 0 && (
            <fieldset className="addons">
              <legend>Add-ons</legend>
              {options.map((a) => (
                <label key={a.id} className="addon">
                  <input
                    type="checkbox"
                    checked={picked.includes(a.id)}
                    onChange={(e) => setPicked((p) => (e.target.checked ? [...p, a.id] : p.filter((x) => x !== a.id)))}
                  />
                  <span>{a.name}</span>
                  <b>+{egp(a.price)}</b>
                </label>
              ))}
            </fieldset>
          )}

          <div className="modal__actions">
            <div className="qty qty--lg">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">
                -
              </button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} aria-label="Increase">
                +
              </button>
            </div>
            <button className="btn btn--gold btn--grow" onClick={addToOrder}>
              Add to order · {egp(total)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ItemGrid({ items, addOns }: { items: MenuItemView[]; addOns: AddOn[] }) {
  const [active, setActive] = useState<MenuItemView | null>(null);
  return (
    <>
      <div className="item-grid">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} onOpen={setActive} />
        ))}
      </div>
      {active && <ItemDialog key={active.id} item={active} addOns={addOns} onClose={() => setActive(null)} />}
    </>
  );
}
