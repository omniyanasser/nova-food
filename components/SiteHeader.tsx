"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCart } from "./cart/CartProvider";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/build", label: "Build a Bowl" },
  { href: "/#visit", label: "Visit Us" },
];

export default function SiteHeader({ phone }: { phone: string }) {
  const pathname = usePathname();
  const cart = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={`site-header ${menuOpen ? "menu-open" : ""}`}>
      <div className="site-header__inner">
        <Link href="/" className="brand" onClick={() => setMenuOpen(false)} aria-label="NOVA SUSHI home">
          <Image src="/logo-512.webp" alt="NOVA SUSHI logo" width={44} height={44} priority />
          <span className="brand__text">
            NOVA <em>SUSHI</em>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Main">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={pathname === l.href ? "active" : ""}
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="site-header__actions">
          <a className="call-link" href={`tel:${phone}`} aria-label={`Call ${phone}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" />
            </svg>
            <span>{phone}</span>
          </a>
          <button className="cart-btn" onClick={cart.open} aria-label={`Open order, ${cart.count} items`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5.2 4H2V2h4.6l.9 2H21a1 1 0 0 1 .9 1.4l-3.4 7A2 2 0 0 1 16.7 14H8.1l-1 2H19v2H5.4a1 1 0 0 1-.9-1.5L6.2 13 5.2 4z" />
            </svg>
            <span>Order</span>
            {cart.count > 0 && <b className="cart-btn__count">{cart.count}</b>}
          </button>
          <button className="burger" onClick={() => setMenuOpen((o) => !o)} aria-label="Menu" aria-expanded={menuOpen}>
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
