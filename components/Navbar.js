"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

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
    session?.user?.role === "admin"
      ? [...menu, { href: "/dashboard", label: "Dashboard" }]
      : menu;

  const aktif = (href) => (href === "/" ? path === "/" : path.startsWith(href));

  async function keluar() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <nav className="mx-auto flex min-h-16 max-w-[1400px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-3 sm:px-10 lg:px-12">
        <Link
          href="/"
          className="font-heading text-2xl font-black tracking-tight text-foreground"
        >
          Tix<span className="text-accent">Flix</span>
        </Link>

        <div className="order-3 flex w-full items-center gap-7 border-t border-border/70 pt-2.5 md:order-2 md:w-auto md:border-0 md:pt-0">
          {links.map((m) => {
            const isAktif = aktif(m.href);
            return (
              <Link
                key={m.href}
                href={m.href}
                aria-current={isAktif ? "page" : undefined}
                className={`relative py-1 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                  isAktif
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m.label}
                {isAktif && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-[2px] bg-primary"
                  />
                )}
              </Link>
            );
          })}
        </div>

        <div className="order-2 flex items-center gap-5 md:order-3">
          {isPending ? null : session ? (
            <>
              <span className="hidden font-mono text-xs uppercase tracking-wider text-muted-foreground sm:inline">
                {session.user.name}
              </span>
              <button
                type="button"
                onClick={keluar}
                className="inline-flex h-9 cursor-pointer items-center justify-center border border-white/20 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-foreground transition hover:border-primary hover:text-accent"
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                aria-current={aktif("/login") ? "page" : undefined}
                className={`text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  aktif("/login")
                    ? "text-accent"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Masuk
              </Link>
              <Link
                href="/register"
                aria-current={aktif("/register") ? "page" : undefined}
                className={`inline-flex h-9 items-center justify-center border px-5 text-xs font-semibold uppercase tracking-[0.14em] transition ${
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
      </nav>
    </header>
  );
}