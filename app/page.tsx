import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import ItemGrid from "@/components/menu/ItemGrid";
import { getAddOns, getFeatured, getRestaurant } from "@/lib/menu";
import { waNumber } from "@/lib/format";
import { restaurantJsonLd } from "@/lib/seo";

const GALLERY = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/images/gallery/gallery-${n}.jpg`);

export default function HomePage() {
  const r = getRestaurant();
  const featured = getFeatured();
  const addOns = getAddOns();
  const mapQuery = encodeURIComponent(`${r.name}, ${r.address}`);

  return (
    <>
      <JsonLd data={restaurantJsonLd(r)} />

      <section className="hero">
        <div className="container hero__grid">
          <div>
            <p className="hero__jp" lang="ja">
              {r.japaneseName}
            </p>
            <h1>
              Sushi among the stars
              <span>in New Cairo.</span>
            </h1>
            <p className="hero__lead">
              {r.name} brings {r.concept.toLowerCase()} to Tagamoa. Signature rolls, hand-pressed nigiri, premium sashimi and
              sharing platters, made fresh to order.
            </p>
            <div className="hero__ctas">
              <Link href="/menu" className="btn btn--gold">
                Order from the menu ↗
              </Link>
              <Link href="/build" className="btn btn--outline">
                Build your own bowl
              </Link>
            </div>
            <ul className="hero__facts">
              <li>Open daily {r.operatingHours}</li>
              <li>{r.address}</li>
              <li>Pick up or delivery</li>
            </ul>
          </div>
          <div className="hero__art">
            <div className="hero__photo hero__photo--main">
              <Image src="/images/hero.jpg" alt="Salmon sushi rolls served at NOVA SUSHI" fill priority sizes="(max-width: 860px) 90vw, 560px" />
            </div>
            <div className="hero__photo hero__photo--side">
              <Image src="/images/hero-2.jpg" alt="Signature maki rolls with sauce" fill sizes="(max-width: 860px) 45vw, 260px" />
            </div>
            <Image className="hero__badge" src="/logo-512.webp" alt="" width={128} height={128} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <p className="star-rule">✦</p>
            <h2>Two ways to order</h2>
            <p>Pick your favourites from our menu, or play chef and build a poke bowl exactly the way you like it.</p>
          </div>
          <div className="ways">
            <Link href="/menu" className="way">
              <Image src="/images/gallery/gallery-1.jpg" alt="" fill sizes="(max-width: 860px) 100vw, 580px" />
              <p className="eyebrow">Classic</p>
              <h3>Order from the menu</h3>
              <p>Signature rolls, classic maki, nigiri, sashimi, platters, starters and drinks, with add-ons for every craving.</p>
              <span className="btn btn--gold btn--sm">Browse the menu ↗</span>
            </Link>
            <Link href="/build" className="way">
              <Image src="/images/gallery/gallery-8.jpg" alt="" fill sizes="(max-width: 860px) 100vw, 580px" />
              <p className="eyebrow">Interactive</p>
              <h3>Build your own bowl</h3>
              <p>Grab rice and toppings with your glove, drizzle the sauces, drop in a side and top it off. Then add it to your order.</p>
              <span className="btn btn--outline btn--sm">Start building ↗</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <div className="section-head">
            <p className="star-rule">✦</p>
            <h2>Chef&apos;s featured</h2>
            <p>The plates our guests come back for.</p>
          </div>
          <ItemGrid items={featured} addOns={addOns} />
          <p style={{ textAlign: "center", marginTop: 36 }}>
            <Link href="/menu" className="btn btn--outline">
              See the full menu
            </Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <p className="star-rule">✦</p>
            <h2>From our kitchen</h2>
          </div>
          <div className="gallery">
            {GALLERY.map((src, i) => (
              <figure key={src}>
                <Image src={src} alt={`NOVA SUSHI dish ${i + 1}`} fill sizes="(max-width: 860px) 50vw, 290px" />
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt" id="visit">
        <div className="container">
          <div className="section-head">
            <p className="star-rule">✦</p>
            <h2>Visit us</h2>
            <p>Find us in Tagamoa, New Cairo. Dine in, pick up, or order delivery.</p>
          </div>
          <div className="visit">
            <div className="visit__info">
              <dl>
                <div>
                  <dt>Address</dt>
                  <dd>{r.address}</dd>
                </div>
                <div>
                  <dt>Opening hours</dt>
                  <dd>Every day · {r.operatingHours}</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a href={`tel:${r.contact}`}>{r.contact}</a>
                  </dd>
                </div>
              </dl>
              <div className="visit__actions">
                <a className="btn btn--gold" href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noopener noreferrer">
                  Get directions ↗
                </a>
                <a className="btn btn--outline" href={`https://wa.me/${waNumber(r.contact)}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp us
                </a>
              </div>
            </div>
            <div className="visit__map">
              <iframe
                title={`Map to ${r.name}`}
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
