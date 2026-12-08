import type { Metadata, Viewport } from "next";
import { Caveat_Brush, Cinzel, Courier_Prime, Jost } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import CartDrawer from "@/components/cart/CartDrawer";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { SITE_URL } from "@/lib/config";
import { getRestaurant } from "@/lib/menu";

const display = Cinzel({ variable: "--font-display", subsets: ["latin"] });
const body = Jost({ variable: "--font-body", subsets: ["latin"] });
const hand = Caveat_Brush({ variable: "--font-hand", subsets: ["latin"], weight: "400" });
const mono = Courier_Prime({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "700"] });

const restaurant = getRestaurant();
const description = `${restaurant.name} (${restaurant.japaneseName}) — ${restaurant.concept} in ${restaurant.address}. Order signature rolls, nigiri, sashimi and sharing platters online, or build your own poke bowl. Open daily ${restaurant.operatingHours}.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${restaurant.name} | Sushi Restaurant in New Cairo — Order Online`,
    template: `%s | ${restaurant.name}`,
  },
  description,
  applicationName: restaurant.name,
  keywords: ["sushi New Cairo", "sushi Tagamoa", "Japanese restaurant New Cairo", "sushi delivery Cairo", "poke bowl", "NOVA SUSHI"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: restaurant.name,
    title: `${restaurant.name} — ${restaurant.concept}`,
    description,
    locale: "en_EG",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#141414",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${hand.variable} ${mono.variable}`}>
      <body>
        <CartProvider>
          <SiteHeader phone={restaurant.contact} />
          <main id="main">{children}</main>
          <SiteFooter restaurant={restaurant} />
          <CartDrawer restaurant={restaurant} />
        </CartProvider>
      </body>
    </html>
  );
}
