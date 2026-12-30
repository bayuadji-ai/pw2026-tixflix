"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function RegisterForm() {
  const router = useRouter();
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);

  async function daftar(e) {
    e.preventDefault(); // biar halaman nggak reload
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
    <form
      onSubmit={daftar}
      className="mx-auto mt-16 flex w-full max-w-sm flex-col gap-3 p-4"
    >
      <h1 className="text-2xl font-bold">Daftar</h1>
      <label htmlFor="name">Nama</label>
      <input
        id="name"
        name="name"
        required
        minLength={3}
        maxLength={50}
        className="rounded border p-2"
      />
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
        minLength={8}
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
        {loading ? "Memproses..." : "Daftar"}
      </button>
    </form>
  );
}
