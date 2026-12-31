"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterForm() {
  const router = useRouter();
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);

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
    <div className="mx-auto mt-16 w-full max-w-sm px-4">
      <form
        onSubmit={daftar}
        className="flex flex-col gap-4 rounded-xl border bg-card p-8 shadow-lg"
      >
        <div className="text-center">
          <h1 className="font-heading text-2xl font-extrabold">Buat akun</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gratis, cuma sebentar
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Nama</Label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            required
            minLength={3}
            maxLength={50}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
          />
          <p className="text-xs text-muted-foreground">Minimal 8 karakter</p>
        </div>
        {pesan && (
          <p role="alert" className="text-sm text-destructive">
            {pesan}
          </p>
        )}
        <Button type="submit" disabled={loading}>
          {loading ? "Memproses..." : "Daftar"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Sudah punya akun?{" "}
          <Link href="/login" className="text-accent hover:underline">
            Masuk
          </Link>
        </p>
      </form>
    </div>
  );
}
