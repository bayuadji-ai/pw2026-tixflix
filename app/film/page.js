import Link from "next/link";
import { Search, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { perkayaDaftarFilmTMDB } from "@/lib/tmdb";
import MovieCard from "@/components/MovieCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Katalog Film | TixFlix",
  description: "Daftar lengkap film yang sedang tayang di bioskop TixFlix.",
};

export default async function FilmPage({ searchParams }) {
  const params = await searchParams;
  const q = typeof params?.q === "string" ? params.q.trim() : "";
  const genreAktif =
    typeof params?.genre === "string" ? params.genre.trim() : "";

  const where = genreAktif
    ? {
        genres: {
          some: {
            nama: {
              equals: genreAktif,
              mode: "insensitive",
            },
          },
        },
      }
    : {};

  const [filmsDb, genres] = await Promise.all([
    prisma.film.findMany({
      where,
      include: {
        genres: { orderBy: { nama: "asc" } },
      },
      orderBy: { id: "desc" },
    }),
    prisma.genre.findMany({
      orderBy: { nama: "asc" },
    }),
  ]);

  const filmsDiperkaya = await perkayaDaftarFilmTMDB(filmsDb);
  const films = q
    ? filmsDiperkaya.filter((f) =>
        f.judul.toLowerCase().includes(q.toLowerCase()),
      )
    : filmsDiperkaya;

  const buatUrlGenre = (namaGenre) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (namaGenre) sp.set("genre", namaGenre);
    const qs = sp.toString();
    return qs ? `/film?${qs}` : "/film";
  };

  const hrefHapusCari = genreAktif
    ? `/film?genre=${encodeURIComponent(genreAktif)}`
    : "/film";

  return (
    <main className="relative left-1/2 w-screen -translate-x-1/2">
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1400px] px-6 pb-10 pt-12 sm:px-10 lg:px-12 lg:pt-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                <span className="inline-block size-1.5 bg-primary" />
                Katalog Bioskop
              </p>
              <h1 className="font-heading mt-3 text-4xl font-black uppercase tracking-tight text-foreground sm:text-6xl">
                Semua Film
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Telusuri seluruh koleksi yang tayang di studio kami, saring
                berdasarkan genre, lalu pilih jam tayang dan kursimu.
              </p>
            </div>

            <form
              action="/film"
              method="GET"
              className="flex w-full max-w-md items-stretch border border-border bg-card focus-within:border-accent"
            >
              {genreAktif && (
                <input type="hidden" name="genre" value={genreAktif} />
              )}
              <div className="relative flex flex-1 items-center">
                <Search className="pointer-events-none ml-4 size-4 shrink-0 text-muted-foreground" />
                <input
                  type="text"
                  name="q"
                  defaultValue={q}
                  placeholder="Cari judul film..."
                  className="h-11 w-full bg-transparent px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                {q && (
                  <Link
                    href={hrefHapusCari}
                    aria-label="Hapus pencarian"
                    className="mr-2 p-1 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-4" />
                  </Link>
                )}
              </div>
              <button
                type="submit"
                className="cursor-pointer bg-primary px-5 font-mono text-xs font-bold uppercase tracking-widest text-primary-foreground transition hover:bg-primary/90"
              >
                Cari
              </button>
            </form>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link
                href={buatUrlGenre("")}
                className={`border-b-2 pb-1 text-xs font-semibold uppercase tracking-wider transition ${
                  genreAktif === ""
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Semua
              </Link>

              {genres.map((g) => {
                const aktif = g.nama.toLowerCase() === genreAktif.toLowerCase();
                return (
                  <Link
                    key={g.id}
                    href={buatUrlGenre(g.nama)}
                    className={`border-b-2 pb-1 text-xs font-semibold uppercase tracking-wider transition ${
                      aktif
                        ? "border-primary text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {g.nama}
                  </Link>
                );
              })}
            </div>

            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {String(films.length).padStart(2, "0")} FILM DITEMUKAN
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 py-12 sm:px-10 lg:px-12 lg:py-14">
        {films.length === 0 ? (
          <div className="border border-dashed border-border p-14 text-center">
            <p className="font-heading text-lg font-bold text-foreground">
              Tidak ada film yang cocok.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Coba ubah kata kunci atau pilih genre lain.
            </p>
            <Link
              href="/film"
              className="mt-5 inline-flex h-10 items-center border border-border px-5 font-mono text-xs uppercase tracking-widest text-foreground transition hover:border-accent hover:text-accent"
            >
              Reset Filter
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {films.map((film, i) => (
              <MovieCard key={film.id} film={film} index={i + 1} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}