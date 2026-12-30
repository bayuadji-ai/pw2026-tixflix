"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

const menu = [
  { href: "/", label: "Beranda" },
  { href: "/film", label: "Film" },
  { href: "/populer", label: "Populer" },
  { href: "/tentang", label: "Tentang" },
];

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const links =
    session?.user.role === "admin"
      ? [...menu, { href: "/dashboard", label: "Dashboard" }]
      : menu;

  const gaya = (href) => {
    const aktif = href === "/" ? path === "/" : path.startsWith(href);
    return `px-3 py-1.5 text-xs font-bold uppercase tracking-wider ${
      aktif
        ? "bg-foreground text-background"
        : "text-muted-foreground hover:text-accent"
    }`;
  };

  async function keluar() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-10 border-b-2 border-foreground bg-background">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-6 py-4">
        <Link href="/" className="mr-4 font-heading text-2xl font-black">
          TixFlix<span className="text-accent">.</span>
        </Link>
        {links.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className={gaya(m.href)}
            aria-current={path === m.href ? "page" : undefined}
          >
            {m.label}
          </Link>
        ))}
        <div className="ml-auto flex items-center gap-2">
          {isPending ? null : session ? (
            <>
              <span className="text-sm">{session.user.name}</span>
              <Button variant="outline" onClick={keluar}>
                Keluar
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className={gaya("/login")}>
                Masuk
              </Link>
              <Link href="/register" className={gaya("/register")}>
                Daftar
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}