"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import MovieCard from "@/components/MovieCard";

export default function NowShowingGallery({ films, genres }) {
  const [genreAktif, setGenreAktif] = useState("");

  const filmTampil = (
    genreAktif
      ? films.filter((f) =>
          f.genres.some(
            (g) => g.nama.toLowerCase() === genreAktif.toLowerCase(),
          ),
        )
      : films
  ).slice(0, 8);

  return (
    <section
      id="sedang-tayang"
      className="relative left-1/2 w-screen -translate-x-1/2 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1400px] px-6 py-16 sm:px-10 lg:px-12">
        <div className="flex flex-col gap-5 border-b border-border pb-4 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="font-heading text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Sedang Tayang
          </h2>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button
              type="button"
              onClick={() => setGenreAktif("")}
              className={`cursor-pointer border-b-2 pb-1 text-xs font-semibold uppercase tracking-wider transition ${
                genreAktif === ""
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Semua
            </button>

            {genres.map((genre) => {
              const aktif =
                genre.nama.toLowerCase() === genreAktif.toLowerCase();
              return (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => setGenreAktif(genre.nama)}
                  className={`cursor-pointer border-b-2 pb-1 text-xs font-semibold uppercase tracking-wider transition ${
                    aktif
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {genre.nama}
                </button>
              );
            })}
          </div>

          <Link
            href={
              genreAktif
                ? `/film?genre=${encodeURIComponent(genreAktif)}`
                : "/film"
            }
            className="group inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent transition hover:text-foreground"
          >
            Lihat Semua Film
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {filmTampil.length === 0 ? (
          <div className="mt-8 border border-dashed border-border p-12 text-center">
            <p className="text-sm font-medium text-foreground">
              Belum ada film pada genre {genreAktif || "ini"}.
            </p>
            <button
              type="button"
              onClick={() => setGenreAktif("")}
              className="mt-3 cursor-pointer font-mono text-xs uppercase tracking-wider text-accent underline underline-offset-4"
            >
              Tampilkan semua film
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {filmTampil.map((film, i) => (
              <MovieCard key={film.id} film={film} index={i + 1} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}