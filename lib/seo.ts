import { SITE_URL } from "./config";
import type { MenuSection, Restaurant } from "./types";

/** "12:00 PM" -> "12:00", "12:00 AM" -> "00:00" */
function to24h(t: string): string {
  const m = t.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return t.trim();
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

export function openingHours(r: Restaurant) {
  const [open, close] = r.operatingHours.split("-").map(to24h);
  return { opens: open, closes: close === "00:00" ? "23:59" : close };
}

export function restaurantJsonLd(r: Restaurant, menu?: MenuSection[]) {
  const [street, locality, country] = r.address.split(",").map((s) => s.trim());
  const { opens, closes } = openingHours(r);
  const abs = (p: string) => new URL(p, SITE_URL).toString();

  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${SITE_URL}/#restaurant`,
    name: r.name,
    alternateName: r.japaneseName,
    description: r.concept,
    url: SITE_URL,
    logo: abs("/logo-512.webp"),
    image: [abs("/images/hero.jpg"), abs("/images/menu/nova-golden-salmon.jpg")],
    telephone: r.contact,
    servesCuisine: ["Japanese", "Sushi", "Fusion"],
    priceRange: "EGP 60 – 720",
    currenciesAccepted: r.currency,
    acceptsReservations: false,
    address: {
      "@type": "PostalAddress",
      streetAddress: street,
      addressLocality: locality,
      addressRegion: "Cairo Governorate",
      addressCountry: country === "Egypt" ? "EG" : country,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens,
        closes,
      },
    ],
    hasMenu: menu
      ? {
          "@type": "Menu",
          name: `${r.name} Menu`,
          url: `${SITE_URL}/menu`,
          hasMenuSection: menu.map((s) => ({
            "@type": "MenuSection",
            name: s.name,
            description: s.description,
            hasMenuItem: s.items.map((i) => ({
              "@type": "MenuItem",
              name: i.name,
              description: i.description,
              ...(i.hasImage ? { image: abs(i.imageUrl) } : {}),
              offers: { "@type": "Offer", price: i.price.toFixed(2), priceCurrency: r.currency },
            })),
          })),
        }
      : `${SITE_URL}/menu`,
  };
}
