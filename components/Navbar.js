"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

const menu = [
  { href: "/", label: "Beranda" },
  { href: "/film", label: "Film" },
  { href: "/tentang", label: "Tentang" },
];

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  const { data: session, isPending } = authClient.useSession();
  const links =
    session?.user.role === "admin"
      ? [...menu, { href: "/dashboard", label: "Dashboard" }]
      : menu;

  const aktif = (href) => (href === "/" ? path === "/" : path.startsWith(href));
  const gaya = (href) =>
    `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
      aktif(href)
        ? "bg-primary text-primary-foreground"
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    }`;

  async function keluar() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-6 py-3">
        <Link
          href="/"
          onClick={() => setBuka(false)}
          className="mr-4 font-heading text-2xl font-extrabold tracking-tight"
        >
          Tix<span className="text-accent">Flix</span>
        </Link>
        <button
          type="button"
          className="ml-auto rounded-md p-2 hover:bg-muted md:hidden"
          onClick={() => setBuka(!buka)}
          aria-expanded={buka}
          aria-controls="menu-utama"
          aria-label={buka ? "Tutup menu" : "Buka menu"}
        >
          {buka ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
        <div
          id="menu-utama"
          onClick={() => setBuka(false)}
          className={`${buka ? "flex" : "hidden"} w-full flex-col gap-2 md:flex md:w-auto md:flex-1 md:flex-row md:items-center`}
        >
          {links.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className={gaya(m.href)}
              aria-current={aktif(m.href) ? "page" : undefined}
            >
              {m.label}
            </Link>
          ))}
          <div className="flex flex-col gap-2 border-t pt-2 md:ml-auto md:flex-row md:items-center md:border-0 md:pt-0">
            {isPending ? null : session ? (
              <>
                <span className="px-4 text-sm md:max-w-40 md:truncate md:px-0">
                  {session.user.name}
                </span>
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
        </div>
      </nav>
    </header>
  );
}
