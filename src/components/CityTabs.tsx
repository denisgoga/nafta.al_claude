"use client";

import { useState } from "react";

/** Chips that switch between pre-rendered panels. */
export function CityTabs({ tabs }: { tabs: { slug: string; name: string; panel: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.slug);
  return (
    <div>
      <div role="tablist" className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {tabs.map((t) => (
          <button
            key={t.slug}
            role="tab"
            aria-selected={t.slug === active}
            onClick={() => setActive(t.slug)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
              t.slug === active ? "bg-ink text-white" : "bg-white text-muted ring-1 ring-line hover:text-ink"
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.slug} role="tabpanel" hidden={t.slug !== active}>
          {t.panel}
        </div>
      ))}
    </div>
  );
}
