"use client";

import { useEffect, useState } from "react";

type Cat = { id: string; name: string };

/** Sticky category chips that highlight the section currently on screen. */
export default function CategoryNav({ categories }: { categories: Cat[] }) {
  const [current, setCurrent] = useState(categories[0]?.id ?? "");

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setCurrent(visible[0].target.id);
      },
      { rootMargin: "-140px 0px -55% 0px" },
    );
    categories.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [categories]);

  return (
    <nav className="cat-nav" aria-label="Menu categories">
      <div className="cat-nav__inner">
        {categories.map((c) => (
          <a key={c.id} href={`#${c.id}`} className={current === c.id ? "on" : ""}>
            {c.name}
          </a>
        ))}
      </div>
    </nav>
  );
}
