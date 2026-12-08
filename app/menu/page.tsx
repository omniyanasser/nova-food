import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import CategoryNav from "@/components/menu/CategoryNav";
import ItemGrid from "@/components/menu/ItemGrid";
import { egp } from "@/lib/format";
import { getAddOns, getMenu, getRestaurant } from "@/lib/menu";
import { restaurantJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Menu — Sushi Rolls, Nigiri, Sashimi & Platters",
  description:
    "Browse the NOVA SUSHI menu with prices in EGP: Nova signature rolls, classic maki, nigiri and sashimi, sharing platters, appetizers and drinks. Order online for pick up or delivery in New Cairo.",
  alternates: { canonical: "/menu" },
};

export default function MenuPage() {
  const r = getRestaurant();
  const menu = getMenu();
  const addOns = getAddOns();

  return (
    <>
      <JsonLd data={restaurantJsonLd(r, menu)} />
      <header className="page-hero">
        <div className="container">
          <p className="eyebrow">{r.name} · {r.japaneseName}</p>
          <h1>Our Menu</h1>
          <p>
            {r.concept}. Prices in {r.currency}. Tap any dish to add it to your order. Pick up from {r.address} or get it delivered.
          </p>
        </div>
      </header>

      <CategoryNav categories={menu.map(({ id, name }) => ({ id, name }))} />

      <div className="container">
        {menu.map((section) => (
          <section key={section.id} id={section.id} className="menu-section" aria-labelledby={`${section.id}-title`}>
            <div className="menu-section__head">
              <h2 id={`${section.id}-title`}>{section.name}</h2>
              <p>{section.description}</p>
            </div>
            <ItemGrid items={section.items} addOns={addOns} />
          </section>
        ))}

        <section className="menu-section" aria-labelledby="addons-title">
          <div className="menu-section__head">
            <h2 id="addons-title">Add-ons &amp; Extras</h2>
            <p>Add them to any roll, nigiri, sashimi or platter.</p>
          </div>
          <ul className="addon-list">
            {addOns.map((a) => (
              <li key={a.id}>
                <span>{a.name}</span>
                <b>+{egp(a.price)}</b>
              </li>
            ))}
          </ul>
        </section>

        <aside className="bowl-banner">
          <div>
            <h2>Feeling creative?</h2>
            <p>Build your own poke bowl: rice, toppings, sauces and a side, your way.</p>
          </div>
          <Link href="/build" className="btn btn--gold">
            Build your bowl ↗
          </Link>
        </aside>
      </div>
      <div style={{ height: 88 }} />
    </>
  );
}
