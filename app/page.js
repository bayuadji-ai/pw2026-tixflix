import Link from "next/link";
import {
  ArrowRight,
  Clapperboard,
  Film,
  Flame,
  Play,
  Ticket,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import MovieCard from "@/components/MovieCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Beranda | TixFlix",
  description: "Temukan film pilihan dan cek jadwal tayang terbaru di TixFlix.",
};

export default async function Home() {
  const [films, genres, totalFilm, totalStudio] = await Promise.all([
    prisma.film.findMany({
      include: {
        genres: true,
      },
      orderBy: {
        id: "desc",
      },
      take: 8,
    }),
    prisma.genre.findMany({
      include: {
        _count: {
          select: { films: true },
        },
      },
      orderBy: {
        nama: "asc",
      },
    }),
    prisma.film.count(),
    prisma.studio.count(),
  ]);

  const featuredFilm = films[0];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-card via-card/90 to-background p-6 sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-10 h-64 w-64 rounded-full bg-accent/10 blur-3xl"
        />

        <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-[1fr_280px] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-accent">
              <Clapperboard className="size-3.5" />
              Bioskop &amp; Jadwal Tayang
            </span>

            <h1 className="font-heading mt-5 text-4xl font-black leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Pilih film favoritmu di{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                TixFlix
              </span>
              .
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Cek daftar film terbaru, saring sesuai genre, lalu pantau jam
              tayang dan sisa kursi studio tanpa ribet.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/film"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:scale-[1.02] hover:bg-primary/90"
              >
                <Ticket className="size-4" />
                Jelajahi Katalog
              </Link>
              <a
                href="#sedang-tayang"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-foreground backdrop-blur-sm transition hover:bg-white/10"
              >
                <Play className="size-4 fill-current" />
                Film Terbaru
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-white/10 pt-6 text-sm">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary/15 text-accent">
                  <Film className="size-4" />
                </span>
                <div>
                  <p className="font-heading text-lg font-extrabold leading-none text-foreground">
                    {totalFilm}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Film tersedia
                  </p>
                </div>
              </div>

              <div className="h-8 w-px bg-white/10" />

              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary/15 text-accent">
                  <Clapperboard className="size-4" />
                </span>
                <div>
                  <p className="font-heading text-lg font-extrabold leading-none text-foreground">
                    {totalStudio}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Studio aktif
                  </p>
                </div>
              </div>
            </div>
          </div>

          {featuredFilm && (
            <Link
              href={`/film/${featuredFilm.id}`}
              className="group relative hidden aspect-[2/3] overflow-hidden rounded-2xl border border-white/15 bg-muted shadow-2xl shadow-black/50 transition duration-300 hover:-translate-y-1 hover:border-primary/50 lg:block"
            >
              {featuredFilm.posterUrl && (
                <img
                  src={featuredFilm.posterUrl}
                  alt={`Poster ${featuredFilm.judul}`}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent" />
              <div className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary-foreground">
                Terbaru
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-xs font-medium text-accent">
                  {featuredFilm.genres[0]?.nama || "Sedang Tayang"} ·{" "}
                  {featuredFilm.durasiMenit} mnt
                </p>
                <h2 className="font-heading mt-1 line-clamp-2 text-lg font-bold leading-snug text-white">
                  {featuredFilm.judul}
                </h2>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 group-hover:text-accent">
                  Lihat Jadwal
                  <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          )}
        </div>
      </section>

      {genres.length > 0 && (
        <section className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-heading text-lg font-bold tracking-tight text-foreground">
            Jelajah Genre
          </h2>

          <div className="flex flex-wrap gap-2">
            {genres.map((genre) => (
              <Link
                key={genre.id}
                href={`/film?genre=${encodeURIComponent(genre.nama)}`}
                className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-card/70 px-4 py-2 text-sm font-medium text-foreground transition hover:border-primary/60 hover:bg-primary/10"
              >
                <span className="transition group-hover:text-accent">
                  {genre.nama}
                </span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground transition group-hover:bg-primary/20 group-hover:text-accent">
                  {genre._count.films}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="sedang-tayang" className="mt-12 scroll-mt-24">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-2xl font-black tracking-tight text-foreground">
              Film Terbaru
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pilihan hingga 8 film terbaru di katalog TixFlix.
            </p>
          </div>

          <Link
            href="/film"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition hover:gap-2.5"
          >
            Lihat Semua Film
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {films.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-card/50 p-12 text-center">
            <p className="text-base font-medium text-foreground">
              Belum ada film yang tersedia saat ini.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Silakan cek kembali nanti atau buka halaman katalog.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {films.map((film) => (
              <MovieCard key={film.id} film={film} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-card p-7 transition hover:border-white/25 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/5 blur-2xl"
          />
          <div className="relative">
            <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white/10 text-foreground">
              <Film className="size-5" />
            </span>
            <h2 className="font-heading mt-4 text-2xl font-bold tracking-tight text-foreground">
              Cari film sesuai selera
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Jelajahi seluruh koleksi TixFlix, saring judul atau genre, lalu
              cek jadwal dan sisa kursi studio.
            </p>
          </div>

          <div className="relative mt-6">
            <Link
              href="/film"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-foreground transition hover:bg-white/10"
            >
              Buka Katalog
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/20 via-card to-card p-7 transition hover:border-primary/50 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-12 h-48 w-48 rounded-full bg-primary/20 blur-3xl"
          />
          <div className="relative">
            <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-primary/20 text-accent">
              <Flame className="size-5" />
            </span>
            <h2 className="font-heading mt-4 text-2xl font-bold tracking-tight text-foreground">
              Film Populer Minggu Ini
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Intip deretan film populer terbaru dari TMDB buat referensi
              tontonan kamu berikutnya.
            </p>
          </div>

          <div className="relative mt-6">
            <Link
              href="/populer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary/90"
            >
              Lihat Film Populer
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}