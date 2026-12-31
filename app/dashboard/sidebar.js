"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU_ITEMS = [
  { href: "/dashboard", label: "Ringkasan", exact: true },
  { href: "/dashboard/film", label: "Film" },
  { href: "/dashboard/genre", label: "Genre" },
  { href: "/dashboard/studio", label: "Studio" },
  { href: "/dashboard/jadwal", label: "Jadwal" },
];

function isMenuActive(pathname, item) {
  if (!pathname) return false;
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Menu admin"
      className="flex gap-1.5 overflow-x-auto pb-1 md:w-48 md:shrink-0 md:flex-col md:pb-0"
    >
      {MENU_ITEMS.map((item) => {
        const active = isMenuActive(pathname, item);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-md border px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              active
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-transparent text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}