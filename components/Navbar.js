"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const menu = [
  { href: "/", label: "Beranda" },
  { href: "/film", label: "Film" },
  { href: "/tentang", label: "Tentang" },
];

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  async function keluar() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <nav className="flex flex-wrap items-center gap-4 border-b p-4">
      <span className="font-bold">TixFlix</span>
      {menu.map((m) => (
        <Link
          key={m.href}
          href={m.href}
          aria-current={path === m.href ? "page" : undefined}
          className={path === m.href ? "font-bold underline" : ""}
        >
          {m.label}
        </Link>
      ))}
      <div className="ml-auto flex gap-3">
        {isPending ? null : session ? (
          <>
            <span>{session.user.name}</span>
            <button onClick={keluar}>Keluar</button>
          </>
        ) : (
          <>
            <Link href="/login">Masuk</Link>
            <Link href="/register">Daftar</Link>
          </>
        )}
      </div>
    </nav>
  );
}
