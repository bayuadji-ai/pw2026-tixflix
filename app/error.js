"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }) {
  return (
    <main className="p-6 text-center">
      <h1 className="font-heading text-2xl font-bold">Ada yang salah</h1>
      <p className="mt-2 text-muted-foreground">Coba muat ulang halaman ini.</p>
      <Button onClick={() => reset()} className="mt-4">
        Coba lagi
      </Button>
    </main>
  );
}
