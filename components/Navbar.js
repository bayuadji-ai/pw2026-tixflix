"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const menu = [
  { href: "/", label: "Beranda" },
  { href: "/film", label: "Film" },
  { href: "/populer", label: "Populer" },
  { href: "/tentang", label: "Tentang" },
  { href: "/riwayat", label: "Riwayat" },
];

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  const { data: session, isPending } = authClient.useSession();
  const links =
    session?.user?.role === "admin"
      ? [...menu, { href: "/dashboard", label: "Dashboard" }]
      : menu;

  const aktif = (href) => (href === "/" ? path === "/" : path.startsWith(href));
  const tutup = () => setBuka(false);

  async function keluar() {
    tutup();
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <nav className="mx-auto flex min-h-16 max-w-[1400px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-8 lg:px-12">
        <Link
          href="/"
          onClick={tutup}
          className="font-heading text-2xl font-black tracking-tight text-foreground"
        >
          Tix<span className="text-accent">Flix</span>
        </Link>

        <button
          type="button"
          className="cursor-pointer border border-white/15 p-2 text-foreground transition hover:border-primary hover:text-accent md:hidden"
          onClick={() => setBuka((prev) => !prev)}
          aria-expanded={buka}
          aria-controls="menu-utama"
          aria-label={buka ? "Tutup menu" : "Buka menu"}
        >
          {buka ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        <div
          id="menu-utama"
          className={`${
            buka ? "flex" : "hidden"
          } w-full flex-col gap-4 border-t border-border/70 pb-2 pt-3 md:flex md:w-auto md:flex-1 md:flex-row md:items-center md:border-0 md:p-0`}
        >
          <div className="flex flex-col gap-1 md:mx-auto md:flex-row md:items-center md:gap-4 lg:gap-7">
            {links.map((m) => {
              const isAktif = aktif(m.href);
              return (
                <Link
                  key={m.href}
                  href={m.href}
                  onClick={tutup}
                  aria-current={isAktif ? "page" : undefined}
                  className={`relative py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors md:py-1 lg:tracking-[0.16em] ${
                    isAktif
                      ? "border-l-2 border-primary pl-3 text-foreground md:border-l-0 md:pl-0"
                      : "pl-3 text-muted-foreground hover:text-foreground md:pl-0"
                  }`}
                >
                  {m.label}
                  {isAktif && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-1 hidden h-[2px] bg-primary md:block"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 border-t border-border/70 pt-3 md:flex-row md:items-center md:gap-4 md:border-0 md:pt-0 lg:gap-5">
            {isPending ? null : session ? (
              <>
                <span className="max-w-full truncate font-mono text-xs uppercase tracking-wider text-muted-foreground md:hidden lg:inline lg:max-w-40">
                  {session.user.name}
                </span>
                <button
                  type="button"
                  onClick={keluar}
                  className="inline-flex h-9 w-full cursor-pointer items-center justify-center border border-white/20 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-foreground transition hover:border-primary hover:text-accent md:w-auto"
                >
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={tutup}
                  aria-current={aktif("/login") ? "page" : undefined}
                  className={`py-1.5 text-center text-xs font-semibold uppercase tracking-[0.14em] transition-colors md:py-0 ${
                    aktif("/login")
                      ? "text-accent"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={tutup}
                  aria-current={aktif("/register") ? "page" : undefined}
                  className={`inline-flex h-9 w-full items-center justify-center border px-5 text-xs font-semibold uppercase tracking-[0.14em] transition md:w-auto ${
                    aktif("/register")
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-white/20 text-foreground hover:border-accent hover:text-accent"
                  }`}
                >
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