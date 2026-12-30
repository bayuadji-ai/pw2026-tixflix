"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPopuler({ reset }) {
  return (
    <main className="p-6 text-center">
      <h1 className="font-heading text-2xl font-bold">
        Data TMDB gagal dimuat, coba lagi
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Terjadi kendala saat mengambil data film populer dari server TMDB.
      </p>
      <Button onClick={() => reset()} className="mt-4">
        Coba lagi
      </Button>
    </main>
  );
}