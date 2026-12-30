"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function LoginForm() {
  const router = useRouter();
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);

  async function masuk(e) {
    e.preventDefault();
    setPesan("");
    setLoading(true);

    const data = Object.fromEntries(new FormData(e.target));
    const { error } = await authClient.signIn.email(data);

    if (error) {
      setPesan(
        error.status === 401
          ? "Email atau password salah"
          : error.message || "Gagal masuk",
      );
      setLoading(false);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <form
      onSubmit={masuk}
      className="mx-auto mt-16 flex w-full max-w-sm flex-col gap-3 p-4"
    >
      <h1 className="text-2xl font-bold">Masuk</h1>
      <label htmlFor="email">Email</label>
      <input
        id="email"
        name="email"
        type="email"
        required
        className="rounded border p-2"
      />
      <label htmlFor="password">Password</label>
      <input
        id="password"
        name="password"
        type="password"
        required
        className="rounded border p-2"
      />
      {pesan && (
        <p role="alert" className="text-red-600">
          {pesan}
        </p>
      )}
      <button
        disabled={loading}
        className="rounded bg-foreground p-2 text-background disabled:opacity-50"
      >
        {loading ? "Memproses..." : "Masuk"}
      </button>
      <Link href="/register" className="underline">
        Belum punya akun? Daftar
      </Link>
    </form>
  );
}
