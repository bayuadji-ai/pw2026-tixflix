"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
    const { data: sesi } = await authClient.getSession();
    router.push(sesi?.user.role === "admin" ? "/dashboard" : "/");
    router.refresh();
  }

  return (
    <div className="mx-auto mt-16 w-full max-w-sm px-4">
      <form
        onSubmit={masuk}
        className="flex flex-col gap-4 rounded-xl border bg-card p-8 shadow-lg"
      >
        <div className="text-center">
          <h1 className="font-heading text-2xl font-extrabold">
            Selamat datang
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Masuk buat pesan tiket
          </p>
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
            autoComplete="current-password"
            required
          />
        </div>
        {pesan && (
          <p role="alert" className="text-sm text-destructive">
            {pesan}
          </p>
        )}
        <Button type="submit" disabled={loading}>
          {loading ? "Memproses..." : "Masuk"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Belum punya akun?{" "}
          <Link href="/register" className="text-accent hover:underline">
            Daftar
          </Link>
        </p>
      </form>
    </div>
  );
}
