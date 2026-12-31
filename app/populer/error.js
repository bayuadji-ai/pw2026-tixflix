"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";

export default function ErrorPopuler({ reset }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-card via-card/90 to-background p-8 text-center sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
        />
        <div className="relative">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/15 text-accent">
            <TriangleAlert className="size-7" />
          </span>
          <h1 className="font-heading mt-5 text-2xl font-black tracking-tight text-foreground">
            Data TMDB gagal dimuat, coba lagi
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Terjadi kendala saat mengambil data film populer dari server TMDB.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary/90"
          >
            <RotateCcw className="size-4" />
            Coba lagi
          </button>
        </div>
      </div>
    </main>
  );
}