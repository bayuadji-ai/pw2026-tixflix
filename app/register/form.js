"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function RegisterForm() {
  const router = useRouter();
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);
  const [lihatPassword, setLihatPassword] = useState(false);

  async function daftar(e) {
    e.preventDefault();
    setPesan("");
    setLoading(true);

    const data = Object.fromEntries(new FormData(e.target));
    const { error } = await authClient.signUp.email(data);

    if (error) {
      setPesan(
        error.code?.startsWith("USER_ALREADY_EXISTS")
          ? "Email sudah terdaftar"
          : error.message || "Gagal daftar",
      );
      setLoading(false);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <section className="flex min-h-[calc(100svh-12rem)] w-full items-center justify-center px-4 py-16 sm:px-6">
      <form
        onSubmit={daftar}
        className="w-full max-w-[420px] border border-white/10 bg-card/70 p-8 backdrop-blur-sm sm:p-10"
      >
        <h1 className="font-heading mb-8 text-center text-3xl font-bold tracking-tight text-foreground">
          Daftar
        </h1>

        <div className="space-y-6">
          <div className="space-y-2">
            <label
              htmlFor="name"
              className="block text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground"
            >
              Nama
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Nama lengkap"
              required
              minLength={3}
              maxLength={50}
              className="h-11 w-full rounded-none border border-white/15 bg-background/60 px-3.5 text-sm text-foreground placeholder:text-muted-foreground/50 transition-colors focus:border-white/45 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="email"
              className="block text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              required
              className="h-11 w-full rounded-none border border-white/15 bg-background/60 px-3.5 text-sm text-foreground placeholder:text-muted-foreground/50 transition-colors focus:border-white/45 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground"
              >
                Password
              </label>
              <button
                type="button"
                aria-pressed={lihatPassword}
                onClick={() => setLihatPassword((prev) => !prev)}
                className="cursor-pointer text-[11px] text-muted-foreground transition-colors hover:text-foreground"
              >
                {lihatPassword ? "Sembunyikan" : "Tampilkan"}
              </button>
            </div>
            <input
              id="password"
              name="password"
              type={lihatPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              required
              minLength={8}
              className="h-11 w-full rounded-none border border-white/15 bg-background/60 px-3.5 text-sm text-foreground placeholder:text-muted-foreground/50 transition-colors focus:border-white/45 focus:outline-none"
            />
          </div>

          {pesan && (
            <p role="alert" className="text-sm text-destructive">
              {pesan}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 h-11 w-full cursor-pointer bg-primary text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Memproses..." : "Daftar"}
          </button>
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="text-foreground underline decoration-white/30 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            Masuk
          </Link>
        </p>
      </form>
    </section>
  );
}