"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menu = [
  ["/dashboard", "Ringkasan"],
  ["/dashboard/film", "Film"],
  ["/dashboard/genre", "Genre"],
  ["/dashboard/studio", "Studio"],
  ["/dashboard/jadwal", "Jadwal"],
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <nav
      aria-label="Menu admin"
      className="flex gap-1 overflow-x-auto md:w-48 md:shrink-0 md:flex-col"
    >
      {menu.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? "page" : undefined}
          className={`px-3 py-2 text-xs font-bold uppercase tracking-wider ${
            path === href
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
