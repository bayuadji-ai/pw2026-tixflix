import Link from "next/link";
import { Clapperboard, Film, RotateCcw, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import MovieCard from "@/components/MovieCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Katalog Film | TixFlix",
  description: "Jelajahi daftar film yang sedang tayang di TixFlix.",
};

function buatUrlFilter(qBaru, genreBaru) {
  const sp = new URLSearchParams();
  if (qBaru) sp.set("q", qBaru);
  if (genreBaru) sp.set("genre", genreBaru);
  const qs = sp.toString();
  return qs ? `/film?${qs}` : "/film";
}

export default async function KatalogFilmPage({ searchParams }) {
  const params = await searchParams;
  const q = typeof params?.q === "string" ? params.q.trim() : "";
  const genreAktif =
    typeof params?.genre === "string" ? params.genre.trim() : "";

  const where = {};

  if (q) {
    where.judul = {
      contains: q,
      mode: "insensitive",
    };
  }

  if (genreAktif) {
    where.genres = {
      some: {
        nama: {
          equals: genreAktif,
          mode: "insensitive",
        },
      },
    };
  }

  const [genres, films] = await Promise.all([
    prisma.genre.findMany({
      orderBy: {
        nama: "asc",
      },
    }),
    prisma.film.findMany({
      where,
      include: {
        genres: true,
      },
      orderBy: {
        id: "desc",
      },
    }),
  ]);

  const adaFilter = Boolean(q || genreAktif);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-accent">
          <Clapperboard className="size-3.5" />
          Daftar Film
        </span>
        <h1 className="font-heading mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
          Katalog Film<span className="text-accent">.</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Temukan film pilihan dan cek jadwal tayang yang tersedia di TixFlix.
        </p>
      </div>

      <section className="relative mb-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-card via-card/90 to-background p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/15 blur-3xl"
        />

        <div className="relative flex flex-col gap-5">
          <form
            key={`${q}-${genreAktif}`}
            action="/film"
            method="GET"
            className="flex flex-col gap-3 sm:flex-row"
          >
            {genreAktif && (
              <input type="hidden" name="genre" value={genreAktif} />
            )}

            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                name="q"
                defaultValue={q}
                placeholder="Cari judul film..."
                aria-label="Cari judul film"
                className="h-11 w-full rounded-full border border-white/15 bg-background/80 pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground transition focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary/90"
              >
                <Search className="size-4" />
                Cari
              </button>

              {adaFilter && (
                <Link
                  href="/film"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 text-sm font-semibold text-foreground transition hover:bg-white/10"
                >
                  <RotateCcw className="size-3.5" />
                  Reset
                </Link>
              )}
            </div>
          </form>

          {genres.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
              <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Genre
              </span>

              <Link
                href={buatUrlFilter(q, "")}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  !genreAktif
                    ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                    : "border-white/10 bg-background/60 text-muted-foreground hover:border-primary/50 hover:bg-primary/10 hover:text-accent"
                }`}
              >
                Semua
              </Link>

              {genres.map((genre) => {
                const aktif =
                  genre.nama.toLowerCase() === genreAktif.toLowerCase();

                return (
                  <Link
                    key={genre.id}
                    href={buatUrlFilter(q, genre.nama)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                      aktif
                        ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                        : "border-white/10 bg-background/60 text-muted-foreground hover:border-primary/50 hover:bg-primary/10 hover:text-accent"
                    }`}
                  >
                    {genre.nama}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {adaFilter && (
        <p className="mb-5 text-sm text-muted-foreground">
          Menampilkan{" "}
          <span className="font-semibold text-foreground">{films.length}</span>{" "}
          film
          {q && (
            <>
              {" "}
              untuk pencarian{" "}
              <span className="font-semibold text-foreground">
                &ldquo;{q}&rdquo;
              </span>
            </>
          )}
          {genreAktif && (
            <>
              {" "}
              di genre{" "}
              <span className="font-semibold text-accent">{genreAktif}</span>
            </>
          )}
          .
        </p>
      )}

      {films.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 bg-card/50 p-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/15 text-accent">
            <Film className="size-6" />
          </span>
          <p className="mt-4 text-base font-semibold text-foreground">
            {adaFilter
              ? "Film yang kamu cari tidak ditemukan."
              : "Belum ada film yang tersedia saat ini."}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {adaFilter
              ? "Coba ubah kata kunci pencarian atau pilih genre lain."
              : "Silakan cek kembali beberapa saat lagi."}
          </p>
          {adaFilter && (
            <Link
              href="/film"
              className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary/90"
            >
              Lihat Semua Film
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {films.map((film) => (
            <MovieCard key={film.id} film={film} />
          ))}
        </div>
      )}
    </main>
  );
}