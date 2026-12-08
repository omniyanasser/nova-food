import Image from "next/image";
import Link from "next/link";
import type { Restaurant } from "@/lib/types";
import { waNumber } from "@/lib/format";

export default function SiteFooter({ restaurant }: { restaurant: Restaurant }) {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <Image src="/logo-512.webp" alt="" width={72} height={72} />
          <div>
            <strong>{restaurant.name}</strong>
            <span lang="ja">{restaurant.japaneseName}</span>
            <p>{restaurant.concept}</p>
          </div>
        </div>
        <nav aria-label="Footer">
          <h3>Explore</h3>
          <Link href="/menu">Menu</Link>
          <Link href="/build">Build a Bowl</Link>
          <Link href="/#visit">Visit Us</Link>
        </nav>
        <div>
          <h3>Contact</h3>
          <p>{restaurant.address}</p>
          <p>Open daily Â· {restaurant.operatingHours}</p>
          <p>
            <a href={`tel:${restaurant.contact}`}>{restaurant.contact}</a> Â·{" "}
            <a href={`https://wa.me/${waNumber(restaurant.contact)}`} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </p>
        </div>
      </div>
      <p className="site-footer__copy">Â© {restaurant.name}. All rights reserved.</p>
    </footer>
  );
}
