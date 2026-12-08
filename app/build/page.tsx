import type { Metadata } from "next";
import BowlBuilder from "@/components/builder/BowlBuilder";
import { BOWL_PRICES } from "@/lib/config";
import { egp } from "@/lib/format";

export const metadata: Metadata = {
  title: "Build Your Own Poke Bowl",
  description: `Create your own poke bowl at NOVA SUSHI in New Cairo: sushi rice, salmon, tuna, avocado, mango and more, drizzled with shoyu, spicy mayo or ponzu. Bowls from ${egp(BOWL_PRICES.rice)}.`,
  alternates: { canonical: "/build" },
};

export default function BuildPage() {
  return (
    <>
      <BowlBuilder prices={BOWL_PRICES} />
      <section className="build-info">
        <div className="container">
          <div className="section-head">
            <h2>Your bowl, your rules</h2>
            <p>
              Every bowl starts with seasoned sushi rice ({egp(BOWL_PRICES.rice)}). Add proteins and toppings, drizzle as much sauce as you
              like (sauces are free), drop in a side, then add it to your order.
            </p>
          </div>
          <div className="build-info__grid">
            <article>
              <span>1</span>
              <h3>Grab rice, then toppings</h3>
              <p>Salmon or tuna (+{egp(BOWL_PRICES.salmon)}), avocado, mango, edamame, cucumber and seaweed salad.</p>
            </article>
            <article>
              <span>2</span>
              <h3>Pick up a bottle and drizzle</h3>
              <p>Shoyu, spicy mayo or ponzu. Draw it right where you want it.</p>
            </article>
            <article>
              <span>3</span>
              <h3>Add a side and top it off</h3>
              <p>
                Miso soup ({egp(BOWL_PRICES.sides.miso)}), gyoza ({egp(BOWL_PRICES.sides.gyoza)}) or prawn crackers (
                {egp(BOWL_PRICES.sides.prawn)}), then sesame, nori and scallions.
              </p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
